import * as THREE from 'three';
import { T, porAtributo } from '../config/tuning';
import { CAMPO } from '../core/campo';
import { DT, RAIO_BOLA } from '../core/campo';
import { criarRebote } from '../core/cenarios';
import { ajudarFalta, caminhoDaFalta, type Puxao } from '../core/falta';
import { chao, forcas, novaBola } from '../core/fisica';
import { lerGesto, type Gesto, type Ponto } from '../core/gesto';
import { MAX_QUADROS, PASSO_QUADRO, avaliarContato, bolaEm, defensorEm, novaGravacao, simular } from '../core/lance';
import { Rng } from '../core/rng';
import { companheiroEm, impedido, lancarPasse, linhaImpedimento, mandarCorrer, simularPasse } from '../core/passe';
import { DRIBLES, baterDaFila, bolaNaFinta, decidirFinta, depoisDoDrible, janelaDaVez, lerPuxada, PREPARO, proximoMarcador, sabe, temMais, type Finta, type NomeDrible, type Puxada } from '../core/drible';
import type { Atributos, Comando, Evento, Resultado, Situacao } from '../core/tipos';
import { som, vibrar } from '../audio/som';
import { PELES, CORES_CABELO, type Aparencia } from '../data/aparencia';
import { Elenco, novaPose, poseChute, poseComemora, poseCorrida, poseGoleiro, poseLamento, poseMarcador, poseParado, misturar, type Visual } from './bonecos';
import { ElencoNovo, type Pacote } from './atleta';
import { corpoNaCarretilha, eCarretilha } from './carretilha';
import { Anel, Confete, LinhaFina, Setas, Previa, Rastro, criarBola } from './efeitos';
import { enquadrar, enquadrarGoleiro, enquadrarPasse, type Quadro } from './enquadrar';
import { Estadio, type Clima } from './estadio';
import { Festa, GENTE, type CenaFesta, type Titulo } from './festa';

/** Segundos da pedalada antes da saída, e do bote do marcador até o chão. */
const PEDALADA = 0.66, BOTE = 0.3;
/** Segundos e pixels entre os dois toques da carretilha. */
const DUPLO = { t: 0.36, px: 90 };

export type Fase = 'vazio' | 'entrada' | 'mira' | 'finta' | 'golpe' | 'voo' | 'festa' | 'replay' | 'fim';

export interface Escuta {
  /** O resultado já existe, antes de a bola sair do pé. Hora de salvar. */
  /** `parcial`: falta que acabou de sair do pé e ainda pode ganhar curva; vem de novo quando ela trava. */
  decidiu(r: Resultado, parcial: boolean): void;
  /** O resultado apareceu na tela. */
  mostrou(r: Resultado): void;
  /** Drible decidido. Se deu certo, a cena emenda no chute. */
  driblou(ok: boolean, qual?: NomeDrible): void;
  /** Cena encerrada; pode vir o próximo. */
  acabou(r: Resultado): void;
  fase(f: Fase): void;
  dica(texto: string): void;
  /** O dedo encostou na bola ou saiu dela. */
  arraste(ativo: boolean): void;
  contexto(perdido: boolean): void;
}

/** Pênalti online: quem bate entrega o comando e espera o goleiro; quem defende olha de trás do gol. */
export interface Online { defende: boolean; mirou(c: Comando): void }

export interface Uniforme { camisa: string; calcao: string; meiao: string; numero: string }
export interface Figurino { nos: Uniforme; eles: Uniforme; pele: number; numero: number; chuteira: string; sola?: string; clima?: Clima; aparencia?: Aparencia }

const UNIFORMES: { camisa: string; calcao: string; meiao: string; numero: string }[] = [
  { camisa: '#e8482a', calcao: '#ffffff', meiao: '#e8482a', numero: '#ffffff' },
  { camisa: '#f7f4ea', calcao: '#1c2a4a', meiao: '#f7f4ea', numero: '#1c2a4a' },
  { camisa: '#6a35b8', calcao: '#6a35b8', meiao: '#ffffff', numero: '#ffffff' },
];
const INSTANCIADO: Partial<Record<Aparencia['corte'], number>> = { baixo: 0 };
const doVisual = (a?: Aparencia): Partial<Visual> => (a ? { cabelo: CORES_CABELO[a.cor]![1], corte: INSTANCIADO[a.corte] ?? -1 } : {});
const CABELOS = ['#1b1512', '#3a2417', '#1b1512', '#8a5a2b', '#d8b25a'];
const ATLETA: Visual = { camisa: '#ffc91f', calcao: '#123c8c', meiao: '#ffffff', pele: '#8f5a38', cabelo: '#17110e', chuteira: '#ff5a36', corte: 1 };
const JUNTAS_POSE = ['pelve', 'peito', 'cabeca', 'maoE', 'maoD', 'peE', 'peD', 'frente'] as const;
const DPRS = [2, 1.5, 1.2, 1];
/** Segundos da gravação que cabem no tempo do golpe (`T.tempo.atrasoChute`) e quanto ela acelera depois do contato. */
const PASSADA_GRAVADA = 0.27, SEGUE_CHUTE = 1.6;
/** Câmera do chute quando a bola sairia da tela: até quantos metros recua e a que velocidade, em m/s. */
const RECUO = { max: 7, vel: 13 };
const MAX = 8; // atleta, goleiro e até seis defensores

export class Palco {
  private r: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(45, 0.46, 0.1, 160);
  private estadio: Estadio;
  /** Só entra em campo se o atleta não tiver baixado. */
  private reserva = new Elenco(MAX);
  /** O atleta, quando terminar de baixar: vale a partir do próximo lance. */
  pacote: Pacote | null = null;
  private novo: ElencoNovo | null = null;
  private elenco: Elenco | ElencoNovo = this.reserva;
  private bola = criarBola();
  private rastro = new Rastro();
  private confete = new Confete();
  private anel = new Anel();
  private previa = new Previa(26);
  /** Falta: uma linha só, fina, com o começo do voo. */
  private miraFina = new LinhaFina('#9af6ff');
  /** O caminho do dedo na tela, sem dizer para onde a bola vai. */
  private traco = new LinhaFina('#fff6e0', 0.0024);
  /** Falta no ar: a arrastadinha para o lado. `u` é a curva já escolhida. */
  private puxao: { dedo: number | null; pontos: Ponto[]; u: number; lista: Puxao[] } | null = null;
  private linhaDebug: THREE.Line;
  private grav = novaGravacao();
  private pose = novaPose();

  private marcos: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = [];
  /** Linha de impedimento no gramado. */
  private linha = new THREE.Mesh(new THREE.PlaneGeometry(68, 0.26), new THREE.MeshBasicMaterial({ color: '#8fe3ff', transparent: true, opacity: 0.95, depthWrite: false }));
  /** Quem está com a bola é o companheiro que recebeu o passe. */
  vezDoColega = false;
  /** O companheiro bate porque a bola sobrou, não por passe. */
  sobra = false;
  private corredor = -1;
  /** De onde você sai correndo para o rebote. */
  private origem: { x: number; z: number } | null = null;
  private uniNosso: Uniforme | null = null;
  private suave = false;
  private boteEm = -1;
  private fugiu: 1 | -1 = 1;
  private qual: NomeDrible = 'corte';
  /** Pedalada em andamento: segundos desde o começo, ou -1. */
  private pedal = -1;
  /** A puxada já decidida deste lance. */
  private finta: Finta | null = null;
  /** Segundos desde o começo do bote, no relógio da cena. */
  private tBote = 0;
  private ultimoMove = -9;
  private toqueAntes: Ponto | null = null;
  /** Para que lado caiu cada marcador da fila. */
  private caidos: (1 | -1)[] = [1, 1, 1];
  private setas = new Setas();
  private rastroPes = Array.from({ length: 6 }, () => ({ x: 0, z: 0, fase: 0, giro: 0, v: 0 }));
  /** Tela cheia por cima: não gasta bateria desenhando. */
  dormindo = false;

  /** Festa do título: ocupa a cena no lugar do lance. */
  private festa: Festa | null = null; private festejando: ((c: CenaFesta) => void) | null = null;

  private sit: Situacao | null = null;
  private atr!: Atributos;
  private res: Resultado | null = null;
  private fase: Fase = 'vazio';
  private tFase = 0;
  private relogio = 0;
  private escala = 1;
  private tempoJogo = 0;
  private tAnel = 0;
  private tVoo = 0;
  private tMarco = 0;
  private proxEvento = 0;
  private congelar = 0;
  private tremor = 0;
  private estica = 0;
  private mostrado = false;
  private squash = 0;
  private ladoReplay = 1;

  private pontos: Ponto[] = [];
  private dedo: number | null = null;
  private inicioArraste = 0;
  private sujo = false;
  private ptsPrevia = new Float32Array(600 * 3);

  private quadro: Quadro = { x: 0, y: 2, z: 24, ox: 0, oy: 1, oz: 0, fov: 45 };
  private olhar = new THREE.Vector3();
  private tFim = 0;
  private origemReplay = { x: 0, z: 20 };
  private recuos = new Float32Array(MAX_QUADROS);
  private alvoOlhar = new THREE.Vector3();

  private raf = 0;
  private antes = 0;
  private nivelQ = 0;
  private lentos = 0;
  private quadrosMedidos = 0;
  private obs: ResizeObserver;
  private pausado = false;
  readonly info = { fps: 60, chamadas: 0, triangulos: 0, dpr: 2, ms: 0 };

  reduzirMovimento = false;
  folgaTempo = 1;
  debug = false;
  qualidadeFixa = false;
  ultimoGesto: Gesto | null = null;
  ultimoTraco: Ponto[] = [];

  /** `leve`: para máquinas de teste sem placa de vídeo. */
  constructor(private canvas: HTMLCanvasElement, private escuta: Escuta, private leve = false) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !leve, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = !leve;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.estadio = new Estadio(this.cena, Math.min(8, this.r.capabilities.getMaxAnisotropy()));
    if (leve) this.estadio.esvaziar();
    this.linhaDebug = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ff2bd6', depthTest: false }));
    this.linhaDebug.frustumCulled = false; this.linhaDebug.visible = false; this.linhaDebug.renderOrder = 10;
    this.cena.add(this.elenco.grupo, this.bola, this.rastro.malha, this.confete.pontos, this.anel.grupo, this.setas.grupo, this.previa.malha, this.miraFina.malha, this.traco.malha, this.linhaDebug);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(i < 2 ? 0.62 : 0.3, i < 2 ? 0.8 : 0.5, 28), new THREE.MeshBasicMaterial({ color: i < 2 ? '#ffc91f' : '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2;
      this.marcos.push(m); this.cena.add(m);
    }

    this.linha.rotation.x = -Math.PI / 2; this.linha.visible = false; this.linha.renderOrder = 1; this.cena.add(this.linha);

    this.obs = new ResizeObserver(() => this.medir());
    this.obs.observe(canvas);
    this.medir();
    canvas.addEventListener('pointerdown', this.aoTocar);
    canvas.addEventListener('pointermove', this.aoMover);
    canvas.addEventListener('pointerup', this.aoSoltar);
    canvas.addEventListener('pointercancel', this.aoCancelar);
    canvas.addEventListener('webglcontextlost', this.aoPerder);
    canvas.addEventListener('webglcontextrestored', this.aoVoltar);
    document.addEventListener('visibilitychange', this.aoTrocarAba);
    this.antes = performance.now();
    this.raf = requestAnimationFrame(this.laco);
  }

  destruir(): void {
    cancelAnimationFrame(this.raf);
    this.obs.disconnect();
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.aoTocar);
    c.removeEventListener('pointermove', this.aoMover);
    c.removeEventListener('pointerup', this.aoSoltar);
    c.removeEventListener('pointercancel', this.aoCancelar);
    c.removeEventListener('webglcontextlost', this.aoPerder);
    c.removeEventListener('webglcontextrestored', this.aoVoltar);
    document.removeEventListener('visibilitychange', this.aoTrocarAba);
    this.r.dispose();
  }

  // ---------- Montagem ----------

  private get modelo(): ElencoNovo | null { return this.elenco === this.novo ? this.novo : null; }
  private trocarCorpo(p: Pacote | null): void {
    if (p) this.novo ??= new ElencoNovo(p, MAX);
    if (this.novo) { this.novo.economia = this.leve ? 2 : Math.min(2, this.nivelQ); this.novo.semTraco = this.leve; }
    const quer = p ? this.novo! : this.reserva;
    if (quer === this.elenco) return;
    this.cena.remove(this.elenco.grupo); this.elenco = quer; this.cena.add(quer.grupo);
  }

  montar(s: Situacao, a: Atributos, fig: Figurino | null = null, online: Online | null = null): void {
    this.pararFesta();
    this.online = online; this.mirou = false; this.estadio.olharDoGol(!!online?.defende);
    this.trocarCorpo(this.pacote);
    this.atr = a;
    this.vezDoColega = false;
    this.sobra = false;
    this.origem = null;
    const rng = new Rng(s.seed ^ 0xabc);
    const clima: Clima = fig?.clima ?? (s.tipo === 'falta' ? 'noite' : s.tipo === 'rolando' ? 'tarde' : 'dia');
    this.estadio.clima(clima);
    const uni = fig?.eles ?? rng.escolher(UNIFORMES);
    const nosso: Uniforme = fig?.nos ?? { camisa: ATLETA.camisa, calcao: ATLETA.calcao, meiao: ATLETA.meiao, numero: '#123c8c' };
    this.uniNosso = nosso;
    this.estadio.cores(nosso.camisa, uni.camisa, s.seed);
    this.elenco.vestir(0, { ...ATLETA, ...nosso, ...(fig ? { pele: PELES[fig.pele] ?? ATLETA.pele, chuteira: fig.chuteira, ...(fig.sola ? { sola: fig.sola } : {}), ...doVisual(fig.aparencia) } : {}) }, fig?.numero ?? 10, nosso.numero, fig?.aparencia ?? null);
    const colegas = s.companheiros?.length ?? 0;
    this.elenco.vestir(1, { camisa: '#12c2ae', calcao: '#0b3d4a', meiao: '#12c2ae', pele: rng.escolher(PELES), cabelo: rng.escolher(CABELOS), chuteira: '#ffffff', luva: '#ffffff', corte: rng.inteiro(0, 2) }, 1, '#0b3d4a');
    for (let i = 0; i < 6; i++) {
      const u = i < colegas ? nosso : uni;
      this.elenco.vestir(2 + i, { ...u, pele: rng.escolher(PELES), cabelo: rng.escolher(CABELOS), chuteira: '#1a1a22', corte: rng.inteiro(0, 2) }, i < colegas ? s.companheiros![i]!.numero : 2 + ((i * 3 + rng.inteiro(0, 1)) % 9), u.numero);
    }
    this.ladoReplay = rng.sinal();
    this.preparar(s, false);
  }

  /** Festa do título, com o seu jogador e sete companheiros. `mudou` avisa cada cena. */
  festejar(q: Titulo, fig: Figurino, seed: number, mudou: (c: CenaFesta) => void): void {
    this.trocarCorpo(this.pacote);
    if (!this.festa) { this.festa = new Festa(); this.cena.add(this.festa.grupo); }
    const rng = new Rng(seed ^ 0x7aca), n = fig.nos;
    this.sit = null; this.res = null; this.fase = 'vazio'; this.dedo = null; this.congelar = 0; this.tremor = 0;
    for (const o of [this.bola, this.rastro.malha, this.anel.grupo, this.setas.grupo, this.previa.malha, this.miraFina.malha, this.traco.malha, this.linhaDebug, this.linha, ...this.marcos]) o.visible = false;
    if (this.novo) this.novo.feliz = true;
    this.estadio.clima('noite'); this.estadio.cores(n.camisa, n.camisa, seed); this.estadio.animo = 0.45;
    this.elenco.vestir(0, { ...ATLETA, ...n, pele: PELES[fig.pele] ?? ATLETA.pele, chuteira: fig.chuteira, ...(fig.sola ? { sola: fig.sola } : {}), ...doVisual(fig.aparencia) }, fig.numero, n.numero, fig.aparencia ?? null);
    const numeros = [1, 5, 9, 7, 8, 3, 11].map((x) => (x === fig.numero ? 6 : x));
    for (let i = 1; i < GENTE; i++) { const g = i === 5; this.elenco.vestir(i, { ...(g ? { camisa: '#12c2ae', calcao: '#0b3d4a', meiao: '#12c2ae', luva: '#ffffff' } : n), pele: rng.escolher(PELES), cabelo: rng.escolher(CABELOS), chuteira: '#1a1a22', corte: rng.inteiro(0, 2) }, g ? 1 : numeros[i - 1] === 1 ? 4 : numeros[i - 1]!, g ? '#0b3d4a' : n.numero); }
    if (this.novo) this.novo.feliz = false;
    this.modelo?.cortar();
    this.festa.comecar(q, n.camisa, n.numero); this.festejando = mudou; mudou(0);
  }
  pularFesta(): void { this.festa?.pular(); }
  pararFesta(): void {
    if (!this.festejando) return;
    this.festejando = null; this.festa!.parar(); this.confete.pontos.visible = false; this.bola.visible = true; this.estadio.animo = 0.22;
  }
  private passoFesta(dt: number): void {
    const f = this.festa!; this.relogio += dt; this.modelo?.passo(dt);
    const c = f.passo(dt, { desenhar: (i, p, costas) => this.elenco.desenhar(i, p, costas), cortar: () => this.modelo?.cortar() }, this.cam, this.canvas.height, this.reduzirMovimento);
    if (c === 1) { this.tremor = 0.7; this.estadio.animo = 1; this.confete.soltar(f.foco.x, 0.4, f.foco.z + 0.4, this.canvas.height / (2 * Math.tan((this.cam.fov * Math.PI) / 360))); vibrar([60, 40, 60, 40, 160]); }
    if (this.tremor > 0 && !this.reduzirMovimento) { this.tremor = Math.max(0, this.tremor - dt * 1.6); this.cam.rotateX(Math.sin(this.relogio * 71) * this.tremor * 0.012); this.cam.updateMatrixWorld(); }
    this.confete.atualizar(dt); this.estadio.mirarSombra(f.foco.x / 0.6, f.foco.z / 0.52); this.estadio.atualizar(dt, 0, 1, -2, 0);
    if (c !== null) this.festejando?.(c);
  }

  private preparar(s: Situacao, emenda: boolean): void {
    // Na fila os marcadores seguem de onde estão, sem pular de lugar.
    const naFila = emenda && !!s.fila;
    this.sit = s;
    this.res = null;
    this.mostrado = false;
    this.suave = emenda;
    this.boteEm = -1; this.arranque = 0; this.pedal = -1; this.qual = 'corte'; this.finta = null; this.tBote = 0; this.ultimoMove = -9;
    this.corredor = -1;
    this.tempoJogo = s.tipo === 'drible' ? -0.5 : s.companheiros ? -0.8 : s.bola.vx || s.bola.vz ? -0.7 : -0.3;
    this.marcos.forEach((m) => { m.visible = false; });
    if (!naFila) this.gente(s).forEach((g, i) => { const r = this.rastroPes[i]!; r.x = g.x; r.z = g.z; r.v = 0; r.giro = 0; });
    this.tAnel = 0;
    this.escala = 1;
    this.estica = 0;
    this.congelar = 0;
    this.squash = 0;
    this.pontos.length = 0; this.dedo = null;
    this.rastro.limpar();
    this.esconderMira(); this.puxao = null; this.curvaNoAr = 0;
    this.anel.grupo.visible = false;
    this.linhaDebug.visible = false;
    this.estadio.animo = 0.22;
    som.perigo(0.25);
    for (let i = 0; i < 6; i++) if (i >= s.defensores.length + (s.companheiros?.length ?? 0)) this.elenco.esconder(2 + i);
    if (s.tipo === 'falta') som.apito();
    if (!emenda) this.cortarCamera();
    this.mudar(emenda ? 'mira' : 'entrada');
    if (emenda) this.tempoJogo = 0;
  }

  private gente(s: Situacao): { x: number; z: number }[] { return [...(s.companheiros ?? []), ...s.defensores]; }

  private mudar(f: Fase): void {
    this.fase = f; this.tFase = 0;
    this.escuta.fase(f);
  }

  get tipoAtual(): Situacao['tipo'] | null { return this.sit?.tipo ?? null; }
  get emBote(): boolean { return this.boteEm >= 0; }
  get tempoAtual(): number { return this.tempoJogo; }
  get faseAtual(): Fase { return this.fase; }
  get resultado(): Resultado | null { return this.res; }

  private duracaoAnel(): number { return this.sit!.tipo === 'rebote' ? T.anel.duracao * 0.75 : T.anel.duracao; }

  // ---------- Dedo ----------

  private local(e: PointerEvent): Ponto {
    const q = this.canvas.getBoundingClientRect();
    return { x: e.clientX - q.left, y: e.clientY - q.top, t: e.timeStamp / 1000 };
  }

  /** Posição da bola na tela, em pixels do canvas. */
  bolaNaTela(): { x: number; y: number } {
    V.copy(this.bola.position).project(this.cam);
    return { x: ((V.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - V.y) / 2) * this.canvas.clientHeight };
  }

  /** Onde um ponto do mundo aparece na tela, em pixels do canvas. */
  telaDe(x: number, y: number, z: number): { x: number; y: number } {
    V.set(x, y, z).project(this.cam);
    return { x: ((V.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - V.y) / 2) * this.canvas.clientHeight };
  }

  private aoTocar = (e: PointerEvent): void => {
    e.preventDefault();
    som.liberar();
    if (this.podePuxar) { const q = this.puxao!; if (q.dedo === null) { q.dedo = e.pointerId; q.pontos = [this.local(e)]; this.canvas.setPointerCapture(e.pointerId); } return; }
    // Quem ainda arrastava para dar a curva não pula a comemoração sem querer.
    if (this.fase === 'festa' && this.sit!.tipo === 'falta' && this.tFase < 0.5) return;
    if (this.fase === 'festa' || this.fase === 'replay') { this.encerrar(); return; }
    if ((this.fase !== 'mira' && this.fase !== 'entrada') || (this.dedo !== null && this.sit!.tipo !== 'drible')) return;
    const p = this.local(e), b = this.bolaNaTela();
    if (this.vezDoColega || this.online?.defende || this.mirou) return;
    if (this.sit!.capitao && this.sit!.companheiros && this.corredor < 0) {
      const i = this.colegaPerto(p);
      if (i >= 0 && Math.hypot(p.x - b.x, p.y - b.y) > T.gesto.raioToquePx) { this.chamar(i); return; }
    }
    if (this.sit!.tipo === 'drible') { this.dedo = e.pointerId; this.canvas.setPointerCapture(e.pointerId); this.pontos.length = 0; this.pontos.push(p); return; }
    if (Math.hypot(p.x - b.x, p.y - b.y) > T.gesto.raioToquePx) { this.escuta.dica('Comece com o dedo na bola'); return; }
    this.dedo = e.pointerId;
    this.canvas.setPointerCapture(e.pointerId);
    this.pontos.length = 0;
    this.pontos.push(p);
    this.inicioArraste = this.tAnel;
    this.sujo = true;
    this.escuta.arraste(true);
  };

  private colegaPerto(p: Ponto): number {
    let i = -1, menor = 62;
    this.sit!.companheiros!.forEach((m, k) => {
      const q = companheiroEm(m, Math.max(0, this.tempoJogo)), t = this.telaDe(q.x, 0.9, q.z), d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d < menor) { menor = d; i = k; }
    });
    return i;
  }

  /** Ordem do capitão: o companheiro `i` arranca. Uma vez por lance. */
  chamar(i: number): void {
    if (this.corredor >= 0 || !this.sit?.companheiros || (this.fase !== 'mira' && this.fase !== 'entrada')) return;
    this.corredor = i;
    this.sit = mandarCorrer(this.sit, i, Math.max(0, this.tempoJogo));
    vibrar(15); som.toque();
    this.escuta.dica('Ele arrancou! Lance na frente');
  }

  private aoMover = (e: PointerEvent): void => {
    if (this.puxao && e.pointerId === this.puxao.dedo) { this.arrastadinha(this.local(e)); return; }
    if (e.pointerId !== this.dedo) return;
    if (this.sit!.tipo === 'drible') {
      const q = this.local(e), u = this.pontos[this.pontos.length - 1]!;
      if (Math.hypot(q.x - u.x, q.y - u.y) >= 1) this.ultimoMove = this.tAnel;
      this.pontos.push(q); this.lerDedo(false);
      return;
    }
    const juntos = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    // O anel marca o começo do movimento, não o instante em que o dedo encosta.
    const antes = this.pontos.length;
    if (juntos.length) for (const c of juntos) this.pontos.push(this.local(c)); else this.pontos.push(this.local(e));
    if (antes > 0) {
      const a = this.pontos[0]!, z = this.pontos[this.pontos.length - 1]!;
      if (Math.hypot(z.x - a.x, z.y - a.y) < 6) {
        this.inicioArraste = this.tAnel;
        this.pontos.length = 0; this.pontos.push({ ...a, t: z.t });
      }
    }
    this.sujo = true;
  };

  private aoSoltar = (e: PointerEvent): void => {
    if (this.puxao && e.pointerId === this.puxao.dedo) { this.arrastadinha(this.local(e)); this.soltarPuxao(); return; }
    if (e.pointerId !== this.dedo) return;
    if (this.sit!.tipo === 'drible') {
      this.dedo = null;
      this.pontos.push(this.local(e));
      if (!this.finta && !this.lerDedo(true)) this.tocou(this.pontos[this.pontos.length - 1]!);
      return;
    }
    const f = this.local(e), u = this.pontos[this.pontos.length - 1];
    if (u && Math.hypot(f.x - u.x, f.y - u.y) >= 1.5) this.pontos.push(f);
    this.dedo = null;
    this.escuta.arraste(false);
    this.esconderMira();
    const g = lerGesto(this.pontos, this.canvas.clientHeight);
    this.ultimoTraco = this.pontos.slice();
    this.ultimoGesto = g;
    if (this.fase !== 'mira' && this.fase !== 'entrada') return;
    if (g.cancelado) { if (this.pontos.length > 1) this.escuta.dica(this.sit!.companheiros ? 'Arraste da bola até o companheiro' : 'Arraste da bola até o gol'); return; }
    if (this.online) { this.mirou = true; this.online.mirou(this.comando(g)); return; }
    this.chutar(this.comando(g));
  };

  private aoCancelar = (e: PointerEvent): void => {
    if (this.puxao && e.pointerId === this.puxao.dedo) { this.soltarPuxao(); return; }
    if (e.pointerId !== this.dedo) return;
    // O sistema tirou o dedo no meio do gesto: vale o que ele já desenhou.
    if (this.sit?.tipo === 'drible' && !this.finta) this.lerDedo(true);
    this.dedo = null; this.esconderMira();
    this.escuta.arraste(false);
  };

  private comando(g: Gesto): Comando {
    const s = this.sit!;
    if (s.companheiros) {
      this.noChao(g.fimX, g.fimY);
      return { alvoX: alvo.x, alvoY: alvo.y, forca: g.forca, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: Math.max(0, this.tempoJogo) };
    }
    const cavadinha = g.comprimento < T.gesto.cavadinhaCompMax && g.velocidade < T.gesto.cavadinhaVelMax && s.goleiro.z > T.gesto.cavadinhaGoleiroZ;
    this.projetar(g.fimX, g.fimY);
    const atraso = s.temAnel ? this.inicioArraste - this.duracaoAnel() : 0;
    return ajudarFalta(s, this.atr, {
      alvoX: cavadinha ? Math.max(-3.1, Math.min(3.1, alvo.x)) : alvo.x,
      alvoY: cavadinha ? 1.2 : alvo.y,
      forca: g.forca,
      efeito: cavadinha ? 0 : g.efeito,
      contato: s.temAnel ? avaliarContato(atraso, this.folgaTempo) : 'bom',
      atrasoContato: atraso,
      cavadinha,
      tempoJogo: Math.max(0, this.tempoJogo),
    });
  }

  /** Ponto da tela → gramado; `alvo` recebe x e z. */
  private noChao(px: number, py: number): void {
    V.set((px / this.canvas.clientWidth) * 2 - 1, 1 - (py / this.canvas.clientHeight) * 2, 0.5).unproject(this.cam).sub(this.cam.position);
    const o = this.cam.position, k = V.y < -1e-3 ? -o.y / V.y : 60;
    alvo.x = Math.max(-30, Math.min(30, o.x + V.x * k)); alvo.y = Math.max(1, Math.min(50, o.z + V.z * k));
  }

  // ---------- Drible ----------

  /** Uma puxada, uma resposta: o atleta sai do lugar na hora, dê certo ou não. */
  private puxar(q: Puxada): void {
    if (this.finta || !this.sit?.bote || (this.fase !== 'mira' && this.fase !== 'entrada')) return;
    const f = decidirFinta(this.sit, this.atr, q, this.boteEm >= 0);
    this.dedo = null; this.finta = f; this.fugiu = f.sai; this.qual = f.qual;
    this.sit = { ...this.sit, bote: { ...this.sit.bote, lado: f.bote } };
    if (this.fase === 'entrada') this.mudar('mira');
    if (this.boteEm < 0) this.boteEm = this.tAnel;
    this.escuta.driblou(f.ok, f.qual);
    vibrar(f.ok ? 18 : 10); som.quique(0.8);
    if (f.ok) { this.estadio.animo = f.qual === 'corte' ? 0.6 : 0.85; if (f.qual !== 'corte') this.escuta.dica(`${DRIBLES[f.qual].nome}!`); }
    // Na pedalada ele só cai quando o segundo pé passa por cima da bola.
    if (f.qual === 'pedalada') { this.pedal = 0; if (this.tBote < 0.05) this.tBote = 0.26 - PEDALADA; } else this.mudar('finta');
  }
  /** Quantos já ficaram para trás, na fila de marcadores. */
  get fila(): Situacao['fila'] | null { return this.sit?.fila ?? null; }
  /** Já passou por alguém e ainda não puxou o próximo: pode bater dali. */
  get podeBater(): boolean { const s = this.sit; return !!s?.fila && !s.meio && s.fila.vez > 0 && this.fase === 'mira' && !this.finta; }
  bater(): void {
    if (!this.podeBater) return;
    const s = this.sit!, b = bolaEm(s, this.tempoJogo);
    vibrar(12); this.escuta.dica('Bate daí!');
    this.preparar(baterDaFila(s, { x: b.x, z: b.z }, s.defensores.map((_, i) => ({ x: this.rastroPes[i]!.x, z: this.rastroPes[i]!.z }))), true);
  }
  /** Fim da finta: vem o próximo da fila, ou sobra o chute. */
  private seguirDrible(): void {
    const q = DRIBLES[this.qual], s0 = this.sit!, s: Situacao = { ...s0, bola: { ...s0.bola, x: this.bola.position.x - this.fugiu * q.sai, z: this.bola.position.z + q.anda } }, f = s.fila;
    if (temMais(s, this.fugiu, this.qual)) {
      this.caidos[f!.vez] = s.bote!.lado;
      const faltam = f!.total - f!.vez - 1;
      this.escuta.dica(faltam > 1 ? `Passou! Vêm mais ${faltam}` : 'Passou! Só falta um'); som.ponto(3 + f!.vez * 2);
      this.preparar(proximoMarcador(s, this.fugiu, this.qual), true); this.estadio.animo = 0.6 + f!.vez * 0.2;
      return;
    }
    if (f && f.vez > 0) {
      // Quem corre atrás é o último que ficou no chão.
      this.elenco.trocar(2, 2 + f.vez); this.escuta.dica('Passou por todos! Chuta!'); som.ponto(7);
    }
    // A corrida já deixou a bola onde o chute começa.
    this.preparar(depoisDoDrible(s, this.fugiu, this.qual), true);
    if (f && f.vez > 0) this.estadio.animo = 0.95;
  }
  /** Dedo que começou em cima do botão Chutar: se arrastou, era drible. */
  puxarDe(pontos: readonly Ponto[]): boolean {
    if (this.fase !== 'mira' || this.finta || !this.sit?.bote) return false;
    const q = lerPuxada(pontos, this.canvas.clientHeight, false, sabe(this.atr, 'chapeu'));
    if (q !== null) this.puxar(q);
    return q !== null;
  }
  /** Atalho dos testes. */
  fintar(lado: 1 | -1): void { this.puxar(lado); }
  private lerDedo(soltou: boolean): boolean {
    const q = lerPuxada(this.pontos, this.canvas.clientHeight, soltou, sabe(this.atr, 'chapeu'));
    if (q !== null) this.puxar(q);
    return q !== null;
  }
  /** Toque sem arrastar. Dois seguidos são a carretilha. */
  private tocou(p: Ponto): void {
    const a = this.toqueAntes, sei = sabe(this.atr, 'carretilha'), duplo = a !== null && p.t - a.t < DUPLO.t && Math.hypot(p.x - a.x, p.y - a.y) < DUPLO.px;
    this.toqueAntes = duplo ? null : p;
    if (duplo && sei) this.puxar('duplo');
    else if (duplo) this.escuta.dica(`Carretilha: precisa de Drible ${DRIBLES.carretilha.nivel}`);
    else if (!sei) this.escuta.dica('Arraste para o lado');
  }
  /** Só a saída é da finta: a pedalada já aconteceu antes. */
  private get duraFinta(): number { return this.qual === 'pedalada' ? DRIBLES.corte.tempo : DRIBLES[this.qual].tempo; }

  /** Ponto da tela → alvo no plano do gol. Abaixo da linha, prolonga a direção pelo chão. */
  private projetar(px: number, py: number): void {
    V.set((px / this.canvas.clientWidth) * 2 - 1, 1 - (py / this.canvas.clientHeight) * 2, 0.5).unproject(this.cam).sub(this.cam.position);
    const o = this.cam.position, b = this.bola.position;
    if (V.z < -1e-3) {
      const k = -o.z / V.z;
      alvo.x = o.x + V.x * k; alvo.y = o.y + V.y * k;
    } else { alvo.x = b.x; alvo.y = 6; }
    if (alvo.y < RAIO_BOLA + 0.05 && V.y < 0) {
      const k = (RAIO_BOLA - o.y) / V.y;
      const gx = o.x + V.x * k, gz = o.z + V.z * k;
      if (gz > 0 && gz < b.z - 0.05) alvo.x = b.x + (gx - b.x) * (b.z / (b.z - gz));
      alvo.y = RAIO_BOLA + 0.08;
    }
    alvo.x = Math.max(-9, Math.min(9, alvo.x));
    alvo.y = Math.max(RAIO_BOLA + 0.05, Math.min(7, alvo.y));
  }

  private desenharPrevia(): void {
    const g = lerGesto(this.pontos, this.canvas.clientHeight);
    if (g.cancelado) { this.esconderMira(); return; }
    const c = this.comando(g);
    if (this.sit!.tipo === 'falta') { this.mirarFalta(c); return; }
    if (this.sit!.companheiros) {
      const m = this.marcos[2]!;
      m.position.set(c.alvoX, 0.03, c.alvoY); m.visible = true;
      Object.assign(tmp, novaBola(this.bola.position.x, RAIO_BOLA, this.bola.position.z));
      lancarPasse(tmp, this.sit!.tipo as 'passe' | 'lancamento', c.alvoX, c.alvoY, c.forca);
      const x0 = tmp.x, z0 = tmp.z, d = Math.hypot(c.alvoX - x0, c.alvoY - z0);
      let k = 0;
      while (k < 500 && Math.hypot(tmp.x - x0, tmp.z - z0) < d) {
        this.ptsPrevia[k * 3] = tmp.x; this.ptsPrevia[k * 3 + 1] = tmp.y + 0.05; this.ptsPrevia[k * 3 + 2] = tmp.z; k++;
        forcas(tmp, DT); tmp.x += tmp.vx * DT; tmp.y += tmp.vy * DT; tmp.z += tmp.vz * DT; chao(tmp, DT);
      }
      this.previa.mostrar(this.ptsPrevia, k);
      return;
    }
    // No chute não há projeção: só o rastro do dedo.
    this.previa.malha.visible = false;
    this.riscar(this.pontos);
  }

  /** Desenha o caminho do dedo, do ponto mais novo ao mais velho, logo à frente da câmera. */
  private riscar(pts: readonly Ponto[]): void {
    const n = Math.min(pts.length, 600), o = this.cam.position;
    for (let i = 0; i < n; i++) {
      const p = pts[pts.length - 1 - i]!;
      V.set((p.x / this.canvas.clientWidth) * 2 - 1, 1 - (p.y / this.canvas.clientHeight) * 2, 0.5).unproject(this.cam).sub(o).setLength(2).add(o);
      this.ptsPrevia[i * 3] = V.x; this.ptsPrevia[i * 3 + 1] = V.y; this.ptsPrevia[i * 3 + 2] = V.z;
    }
    this.traco.mostrar(this.ptsPrevia, n, false, o);
  }

  private esconderMira(): void { this.previa.malha.visible = this.miraFina.malha.visible = this.traco.malha.visible = false; }

  /** Mira da falta: só o começo do voo, sem o vento. Traço curvo entorta a linha. */
  private mirarFalta(c: Comando): void {
    const s = { ...this.sit!, vento: 0 }, m = caminhoDaFalta(s, this.atr, c, this.ptsPrevia), olho = this.cam.position;
    const ate = Math.floor(m.n * porAtributo(T.falta.mira, this.atr.efeito));
    this.previa.malha.visible = false;
    this.miraFina.mostrar(this.ptsPrevia, ate, m.bate >= 0 && m.bate < ate, olho);
  }

  /** Falta no ar: ainda dá para escolher a curva. */
  get podePuxar(): boolean { return this.puxao !== null && (this.fase === 'golpe' || this.fase === 'voo'); }
  /** Curva escolhida nesta falta, de -1 a 1. Continua valendo depois de soltar o dedo. */
  curvaNoAr = 0;

  /** Uma arrastada curta já define o lado, e a curva fica. Arrastar mais, na mesma direção, aumenta. */
  private arrastadinha(q: Ponto): void {
    const p = this.puxao!; if (!this.podePuxar) return;
    p.pontos.push(q); this.riscar(p.pontos);
    const dx = q.x - p.pontos[0]!.x, larga = this.canvas.clientWidth * T.falta.dedo;
    if (Math.abs(dx) < T.falta.minimoPx) return;
    this.puxarNoAr(Math.sign(dx) * (T.falta.toque + (1 - T.falta.toque) * Math.min(1, (Math.abs(dx) - T.falta.minimoPx) / (larga - T.falta.minimoPx))));
  }
  private soltarPuxao(): void {
    this.traco.malha.visible = false;
    if (!this.puxao) return;
    this.puxao.dedo = null;
    if (this.puxao.u) this.travarPuxao();
  }

  /** Refaz o voo a partir daqui com a curva escolhida. O trecho já voado sai igual: mesma seed, mesmo comando. */
  puxarNoAr(u: number): void {
    const p = this.puxao; if (!p || !this.podePuxar || !u) return;
    // Só cresce, e para o lado escolhido: voltar o dedo não desfaz a curva.
    if (p.u && (u * p.u < 0 || Math.abs(u) - Math.abs(p.u) < 0.04)) return;
    if (!p.u) { vibrar(14); som.toque(); }
    p.u = this.curvaNoAr = Math.max(-1, Math.min(1, u));
    const t = this.fase === 'golpe' ? 0 : (Math.ceil(this.tVoo / DT) + 1) * DT, fim = p.lista[p.lista.length - 1];
    if (fim && fim.t >= t - 1e-9) fim.u = p.u; else p.lista.push({ t, u: p.u });
    this.res = simular(this.sit!, this.atr, { ...this.res!.comando, puxoes: p.lista.map((x) => ({ ...x })) }, this.grav);
    this.marcarTempos();
    if (this.fase === 'voo') this.medirRecuo();
    if (this.debug) this.desenharTrajetoria();
  }
  /** Perto do gol, ou quando a bola bate em alguém, não dá mais para escolher: só aí o resultado vale. */
  private seguirPuxao(): void {
    const g = this.grav, bate = g.eventos.find((e) => e.tipo !== 'quique')?.t ?? Infinity, i = Math.min(g.n - 1, Math.ceil(this.tVoo / DT));
    if (this.tVoo >= bate - 0.03 || g.quadros[i * PASSO_QUADRO + 2]! <= T.falta.ateZ || this.tVoo >= this.tMarco) this.travarPuxao();
  }
  private travarPuxao(): void {
    if (!this.puxao) return;
    this.puxao = null; this.esconderMira();
    this.escuta.decidiu(this.res!, false);
  }

  // ---------- Lance ----------

  private online: Online | null = null; private mirou = false;
  /** Online: os dois já escolheram. `s` traz o canto do goleiro. */
  executar(s: Situacao, c: Comando): void { this.sit = s; this.dedo = null; this.escuta.arraste(false); this.chutar(c); }

  /** Também usado pelos testes de navegador. */
  chutar(c: Comando): void {
    const s = this.sit!;
    this.res = s.companheiros ? simularPasse(s, this.atr, c, this.grav) : simular(s, this.atr, c, this.grav);
    // Na falta a curva ainda pode mudar: isto já fica salvo e é trocado quando ela trava.
    const puxa = s.tipo === 'falta' && !this.vezDoColega && !c.cavadinha;
    this.puxao = puxa ? { dedo: null, pontos: [], u: 0, lista: [] } : null; this.curvaNoAr = 0;
    if (!this.vezDoColega) this.escuta.decidiu(this.res, puxa);
    this.marcos.forEach((m) => { m.visible = false; });
    this.anel.grupo.visible = false;
    this.esconderMira();
    this.tVoo = 0; this.proxEvento = 0; this.escala = 1;
    this.marcarTempos();
    this.rastro.limpar(); this.rastro.forca(c.forca);
    if (this.debug) this.desenharTrajetoria();
    this.mudar('golpe');
  }

  private marcarTempos(): void {
    const s = this.sit!, r = this.res!;
    // Momento em que o desfecho fica claro para quem assiste.
    const ultimo = (...t: Evento['tipo'][]) => this.grav.eventos.findLast((e) => t.includes(e.tipo))?.t;
    this.tMarco = ultimo('gol', 'fora', 'encaixe') ?? Math.max(0, r.duracao - 0.45);
    // Bola que bateu em alguém e foi embora: não espera ela parar lá longe.
    this.tFim = r.duracao;
    const bateu = ultimo('bloqueio', 'corpo', 'espalmada', 'trave');
    if (!s.companheiros && !r.gol && !r.rebote && !r.continua && bateu !== undefined && bateu + 0.75 < this.tFim) { this.tFim = bateu + 0.75; this.tMarco = Math.min(this.tMarco, bateu + 0.4); }
  }

  private desenharTrajetoria(): void {
    const n = this.grav.n, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set(this.grav.quadros.subarray(i * PASSO_QUADRO, i * PASSO_QUADRO + 3), i * 3);
    this.linhaDebug.geometry.dispose();
    this.linhaDebug.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.linhaDebug.visible = true;
  }

  private desarme(causa = 'Demorou demais'): void {
    const c: Comando = { alvoX: 0, alvoY: 0, forca: 0, efeito: 0, contato: 'ruim', atrasoContato: 9, cavadinha: false, tempoJogo: this.tempoJogo };
    this.dedo = null; this.esconderMira(); this.anel.grupo.visible = false;
    this.res = { desfecho: 'desarme', gol: false, destaques: [], causa, chegada: null, velocidadeKmh: 0, comando: c, rebote: null, duracao: 0 };
    if (this.sit!.tipo !== 'drible') this.escuta.decidiu(this.res, false); else if (!this.finta) this.escuta.driblou(false);
    this.marcos.forEach((m) => { m.visible = false; });
    som.corpo(); som.uuh();
    this.grav.n = 0;
    this.mostrar();
    this.mudar('festa');
  }

  private mostrar(): void {
    if (this.mostrado || !this.res) return;
    this.mostrado = true;
    if (this.res.desfecho === 'impedido') som.apito();
    // Passe: a resposta vem na hora em que a bola chega.
    else if (this.res.desfecho === 'recebido') { som.ponto(4); vibrar(16); this.estadio.animo = Math.max(this.estadio.animo, 0.6); }
    this.escuta.mostrou(this.res);
  }

  /** Pula comemoração e replay. */
  encerrar(): void {
    if (this.fase === 'fim' || !this.res) return;
    this.travarPuxao();
    this.mostrar();
    this.mudar('fim');
    this.escuta.acabou(this.res);
  }

  private evento(e: Evento, replay: boolean): void {
    const f = Math.min(1, e.forca / 28);
    switch (e.tipo) {
      case 'trave': som.trave(f); this.tremor = 0.6; if (!replay) { vibrar(25); som.uuh(); } break;
      case 'rede': if (this.res!.gol) { som.rede(f); this.estadio.impactoRede(); } break;
      case 'encaixe': case 'espalmada': som.luva(f); if (!replay) { if (this.online?.defende) { som.gol(); vibrar([30, 30, 60]); this.estadio.animo = 1; } else som.uuh(); } break;
      case 'frango': som.corpo(); break;
      case 'corpo': case 'bloqueio': som.corpo(); if (!replay) som.uuh(); break;
      case 'quique': som.quique(f); break;
      case 'fora': if (!replay) som.uuh(); break;
      case 'gol':
        if (replay) break;
        if (this.online?.defende) { som.uuh(); vibrar(60); this.tremor = 0.5; break; }
        this.congelar = T.impacto.congelarGol; this.tremor = 1;
        som.gol(); som.perigo(1); vibrar([40, 40, 80]);
        this.estadio.animo = 1;
        this.confete.soltar(0, 0.4, 0.6, this.canvas.height / (2 * Math.tan((this.cam.fov * Math.PI) / 360)));
        break;
    }
  }

  // ---------- Laço ----------

  private laco = (agora: number): void => {
    this.raf = requestAnimationFrame(this.laco);
    const bruto = (agora - this.antes) / 1000;
    this.antes = agora;
    if (this.pausado || this.dormindo || (!this.sit && !this.festejando)) return;
    const ini = performance.now(), dt = Math.min(0.05, Math.max(0, bruto));
    if (this.festejando) this.passoFesta(dt); else this.passo(dt);
    this.r.render(this.cena, this.cam);
    this.medirDesempenho(bruto, performance.now() - ini);
  };

  private passo(dt: number): void {
    const s = this.sit!;
    this.relogio += dt;
    if (this.congelar > 0) { this.congelar -= dt; this.posicionarCamera(0); return; }
    this.tFase += dt;
    if (this.boteEm >= 0) this.tBote += dt;
    let dtMundo = dt;

    switch (this.fase) {
      case 'entrada':
        this.tempoJogo += dt;
        if (this.tempoJogo >= 0) this.mudar('mira');
        break;
      case 'mira': {
        if (s.tipo === 'drible') {
          this.tempoJogo += dt; this.tAnel += dt;
          if (this.pedal >= 0) { this.pedal += dt; if (this.pedal >= PEDALADA) this.mudar('finta'); break; }
          if (this.boteEm < 0) { if (this.tAnel >= s.bote!.quando) { this.boteEm = this.tAnel; som.quique(0.5); } }
          else {
            const passou = this.tAnel - this.boteEm - janelaDaVez(this.atr, s) * this.folgaTempo, arrasta = this.dedo !== null && this.tAnel - this.ultimoMove < 0.12;
            if (passou > (arrasta ? T.drible.tolerancia : 0)) this.desarme('O marcador chegou primeiro');
          }
          som.perigo(0.5);
          break;
        }
        if (this.vezDoColega) {
          this.tempoJogo += dt;
          const q = this.colega!.comando;
          if (this.tempoJogo >= q.tempoJogo) { this.tempoJogo = q.tempoJogo; this.chutar(q); }
          break;
        }
        const corre = s.temAnel || !!s.companheiros;
        const alvoEsc = corre ? T.tempo.camaraLenta : 0;
        const passo = dt / T.tempo.transicao;
        this.escala = Math.max(alvoEsc, this.escala - passo * (1 - alvoEsc));
        this.tempoJogo += corre ? dt * this.escala : 0;
        this.tAnel += dt;
        dtMundo = dt * Math.max(this.escala, 0.25);
        if (s.temAnel) {
          const limite = (s.tipo === 'rebote' ? T.anel.limite * 0.7 : T.anel.limite) * this.folgaTempo + (this.dedo !== null ? 0.5 : 0);
          if (this.tAnel > limite) { this.desarme(); break; }
        }
        if (s.companheiros && this.tAnel > T.passe.limite * this.folgaTempo + (this.dedo !== null ? 0.8 : 0)) { this.desarme(); break; }
        som.perigo(Math.min(0.7, 0.3 + this.tAnel * 0.18));
        break;
      }
      case 'finta':
        if (this.finta && !this.finta.ok) {
          if (this.tFase < 0.24) break;
          // Congela a bola e o marcador onde estão; dali ela escapa do pé.
          const v = bolaNaFinta(this.qual, this.tFase / this.duraFinta, this.fugiu);
          this.sit = { ...s, bola: { ...s.bola, x: s.bola.x + v.x, z: s.bola.z - v.z } };
          this.desarme(this.finta.causa);
          break;
        }
        if (s.meio && !temMais(s, this.fugiu, this.qual)) {
          // No meio-campo não vem chute: ele arranca com a bola e o time sobe.
          if (this.tFase < this.duraFinta) break;
          if (!this.res) { this.res = { desfecho: 'recebido', gol: false, destaques: [], causa: '', chegada: null, velocidadeKmh: 0, comando: { alvoX: 0, alvoY: 0, forca: 0, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: this.tempoJogo }, rebote: null, duracao: 0 }; this.grav.n = 0; this.mostrar(); }
          this.arranque += dt;
          if (this.arranque > 1.3) this.encerrar();
          break;
        }
        if (this.tFase >= this.duraFinta) this.seguirDrible();
        break;
      case 'golpe':
        if (this.tFase >= T.tempo.atrasoChute) {
          const f = this.res!.comando.forca;
          som.chute(f); vibrar(12 + 18 * f); this.squash = 1; this.tremor = Math.max(this.tremor, f * 0.35);
          som.perigo(0.8); this.estadio.animo = 0.5;
          this.mudar('voo');
          if (!s.companheiros) { const o = bolaEm(s, this.res!.comando.tempoJogo); enquadrar(o.x, o.z, this.cam.aspect, this.quadro); this.medirRecuo(); }
        }
        break;
      case 'voo': {
        // Até a curva ser escolhida o tempo corre mais devagar; a pancada sai na velocidade cheia.
        if (this.puxao && !this.puxao.u) dtMundo = dt * (1 - (1 - T.falta.lento) * Math.min(1, this.tVoo / 0.1));
        this.tVoo += dtMundo;
        if (this.puxao) this.seguirPuxao();
        this.dispararEventos(false);
        if (this.tVoo >= this.tMarco) this.mostrarSeFinal();
        if (this.tVoo >= this.tFim) this.depoisDoVoo();
        break;
      }
      case 'festa':
        this.tVoo += dt;
        if (this.tFase > (this.res!.gol ? 1.5 : 1.0)) {
          if (this.res!.gol) {
            const g = this.grav.eventos.find((e) => e.tipo === 'gol')!.t;
            this.tVoo = Math.max(0, g - 0.75); this.proxEvento = 0;
            while (this.proxEvento < this.grav.eventos.length && this.grav.eventos[this.proxEvento]!.t < this.tVoo) this.proxEvento++;
            this.rastro.limpar(); this.confete.pontos.visible = false;
            { const o = Math.min(this.grav.n - 1, Math.floor(this.tVoo / DT)) * PASSO_QUADRO; this.origemReplay = { x: this.grav.quadros[o]!, z: Math.max(4, this.grav.quadros[o + 2]!) }; }
            this.estadio.olharDoGol(false);
            this.mudar('replay'); this.posicionarCamera(0);
          } else this.encerrar();
        }
        break;
      case 'replay':
        dtMundo = dt * T.impacto.velReplay;
        this.tVoo += dtMundo;
        this.dispararEventos(true);
        if (this.tVoo > this.grav.eventos.find((e) => e.tipo === 'gol')!.t + 0.55) this.encerrar();
        break;
    }

    this.desenharMundo(dtMundo);
    if (this.sujo && this.dedo !== null) { this.sujo = false; this.desenharPrevia(); }
    this.posicionarCamera(dt);
    if (this.anel.grupo.visible) {
      this.anel.grupo.position.copy(this.bola.position);
      this.anel.atualizar(this.duracaoAnel() - this.tAnel, this.duracaoAnel(), T.anel.perfeito * this.folgaTempo, T.anel.bom * this.folgaTempo, this.cam);
    }
    this.confete.atualizar(dt);
    this.estadio.mirarSombra(this.bola.position.x, Math.max(4, bolaEm(s, 0).z));
    this.estadio.atualizar(dt, this.bola.position.x, this.bola.position.y, this.bola.position.z, this.estica);
  }

  private mostrarSeFinal(): void { const r = this.res!; if (this.vezDoColega || (!r.rebote && !r.continua && !r.devolve)) this.mostrar(); }

  private dispararEventos(replay: boolean): void {
    const ev = this.grav.eventos;
    while (this.proxEvento < ev.length && ev[this.proxEvento]!.t <= this.tVoo) this.evento(ev[this.proxEvento++]!, replay);
  }

  /** Transição entre poses do atleta. */
  private poseAntes = novaPose(); private poseTroca = novaPose(); private tTroca = 9; private faseDesenhada: Fase | null = null;
  /** Segundos correndo com a bola depois do drible no meio-campo. */
  private arranque = 0;
  private colega: { sit: Situacao; atr: Atributos; comando: Comando } | null = null;

  private depoisDoVoo(): void {
    const r = this.res!;
    if (r.devolve) {
      this.escuta.dica('Tabelou! Agora chuta!');
      // Saem os companheiros: o marcador da devolução veste a camisa do rival.
      const nc = this.sit!.companheiros?.length ?? 0;
      r.devolve.defensores.forEach((_, i) => this.elenco.trocar(2 + i, 2 + nc + i));
      this.preparar(r.devolve, true);
      this.cortarCamera();
      return;
    }
    if (r.continua && !this.vezDoColega) {
      this.sobra = !this.sit!.companheiros;
      this.colega = r.continua;
      this.atr = r.continua.atr;
      this.vezDoColega = true;
      this.escuta.dica(this.sobra ? 'Sobrou para o companheiro…' : 'Passe certo! Ele vai finalizar…');
      if (this.sobra) this.elenco.vestir(0, { ...ATLETA, ...this.uniNosso!, pele: PELES[(r.continua.sit.seed % 5 + 5) % 5]!, chuteira: '#1a1a22' }, 9, this.uniNosso!.numero);
      else this.elenco.trocar(0, 2);
      this.preparar(r.continua.sit, true);
      this.cortarCamera();
      return;
    }
    if (r.rebote && !this.vezDoColega) {
      this.escuta.dica('Sobrou perto! Bate de novo!');
      this.origem = bolaEm(this.sit!, r.comando.tempoJogo);
      this.preparar(criarRebote(this.sit!, r.rebote), true);
      return;
    }
    this.mostrar();
    this.mudar('festa');
  }

  // ---------- Desenho do mundo ----------

  private desenharMundo(dt: number): void {
    const s = this.sit!, f = this.fase, p = this.pose, e = this.elenco, b = this.bola.position;
    const voando = f === 'voo' || f === 'replay' || ((f === 'festa' || f === 'fim') && this.grav.n > 0);
    const t = this.tempoJogo;
    const antes = f === 'entrada' || f === 'mira', canhoto = this.atr.pe === 'esquerdo' && !this.vezDoColega, pe = canhoto ? -1 : 1;
    const nv = this.modelo; nv?.passo(dt);
    // Passada a ginga, ele corre de verdade: a pose do corte não pode ficar parada enquanto o corpo avança.
    const arranca = f === 'finta' && this.tFase >= this.duraFinta, foge = Math.min(1, this.arranque * 4);
    const finta = f === 'finta' || this.arranque > 0, fk = f === 'finta' ? Math.min(1, this.tFase / this.duraFinta) : finta ? 1 : 0;

    // Bola
    if (voando) this.lerQuadro(this.tVoo);
    else {
      const q = bolaEm(s, t);
      const anda = Math.hypot(q.x - b.x, q.z - b.z);
      if (antes && anda > 0 && anda < 1) { V.set(q.z - b.z, 0, -(q.x - b.x)).normalize(); this.bola.rotateOnWorldAxis(V, anda / RAIO_BOLA); }
      let alto = 0;
      if (finta) {
        const v = bolaNaFinta(this.qual, fk, this.fugiu), z0 = q.z;
        q.x = s.bola.x + v.x; q.z = z0 - v.z - this.arranque * 5.5; alto = v.y;
        if (f === 'finta' && dt > 0) { const dx = q.x - b.x, dz = q.z - b.z, a = Math.hypot(dx, dz); if (a > 1e-4 && a < 1) this.bola.rotateOnWorldAxis(V.set(dz / a, 0, -dx / a), a / RAIO_BOLA); }
      }
      // Condução: um toque por passada, a bola foge e o pé alcança.
      const toque = nv && s.tipo === 'drible' ? Math.sin(nv.passada(0) * Math.PI) * 0.34 * (arranca ? foge : f !== 'finta' ? 1 : eCarretilha(this.qual) ? Math.max(0, 1 - fk * 8) : 1 - fk) : 0;
      // Perdeu no drible: o marcador toca nela e a bola espirra para longe do pé.
      const espirra = s.tipo === 'drible' && this.res?.desfecho === 'desarme' ? 1 - Math.exp(-this.tFase * 2.4) : 0;
      b.set(q.x + espirra * 2.6 * (s.bote?.lado ?? 0), RAIO_BOLA + alto, q.z - toque + espirra * 1.6);
      this.estica = 0;
    }
    if (f === 'voo' || f === 'replay') {
      V.set(q6[3]!, q6[4]!, q6[5]!);
      const w = V.length();
      if (w > 0.1) this.bola.rotateOnWorldAxis(V.multiplyScalar(1 / w), w * dt);
      if (this.res!.duracao > this.tVoo) this.rastro.empurrar(b.x, b.y, b.z, this.cam.position);
    } else if (f !== 'festa') this.rastro.limpar();
    this.squash = Math.max(0, this.squash - dt * 9);
    this.bola.scale.set(1 + this.squash * 0.18, 1 + this.squash * 0.18, 1 - this.squash * 0.3);

    // Atleta
    const c = f === 'entrada' || f === 'mira' ? t : this.res ? this.res.comando.tempoJogo : t;
    const o = finta ? { x: b.x, z: b.z + (nv && f === 'finta' ? Math.sin(nv.passada(0) * Math.PI) * 0.34 * (arranca ? foge : eCarretilha(this.qual) ? Math.max(0, 1 - fk * 8) : 1 - fk) : 0) } : bolaEm(s, c);
    const giro = Math.atan2(o.x, o.z);
    const gol = this.res?.gol;
    const salta = f === 'finta' && !arranca && eCarretilha(this.qual) ? corpoNaCarretilha(this.qual, fk, this.fugiu, pe) : null;
    if (finta && f === 'fim') poseParado(p, o.x - pe * 0.42, o.z + 0.75, giro, this.relogio);
    else if (salta) { const v = bolaNaFinta(this.qual, fk, this.fugiu); poseCorrida(p, o.x - v.x + salta.x, o.z + v.z - salta.z, giro, this.relogio * 11, 0.9); }
    else if (finta || (antes && s.tipo === 'drible')) {
      // No atleta novo a bola sai primeiro e o corpo vem atrás dela, pelo outro lado: ela nunca some.
      const vem = nv && f === 'finta' ? Math.sin(fk * Math.PI) : 0, lado = (pe * 0.42 + this.fugiu * 0.25 * fk) * (1 - vem) + this.fugiu * 0.8 * vem;
      const especial = f === 'finta' && !arranca && this.qual !== 'corte' && this.qual !== 'pedalada', meio = Math.sin(fk * Math.PI), roda = this.qual === 'roleta' && f === 'finta' ? this.fugiu * Math.PI * 2 * Math.min(1, fk / 0.72) ** 1.3 : 0;
      // Caneta e chapéu: a bola vai por dentro e o corpo dá a volta por fora do marcador.
      const volta = especial && DRIBLES[this.qual].porDentro ? -this.fugiu * 1.75 * Math.sin(Math.min(1, fk / 0.85) * Math.PI) : 0;
      // Na roleta e no elástico o pé não sai de cima da bola.
      const cola = especial && !DRIBLES[this.qual].porDentro ? 0.38 * meio : 0, pisa = this.pedal >= 0 && f === 'mira' ? 0.36 * Math.sin(Math.min(1, this.pedal / PEDALADA) * Math.PI) : 0;
      const dl = especial ? pe * 0.42 * (1 - meio) - volta : lado * (1 - pisa * 2) + this.fugiu * pisa * 1.3;
      poseCorrida(p, o.x - dl, o.z + 0.75 - cola - pisa, especial ? giro - roda : giro - this.fugiu * meio * 0.7, this.relogio * (finta ? 13 : 8), finta ? 1 : 0.6);
    }
    else if (antes) {
      const cs = Math.cos(giro), sn = Math.sin(giro);
      // O atleta novo fica onde começa a passada do chute.
      const w = nv?.corpoNoChute(-PASSADA_GRAVADA);
      if (s.temAnel && s.tipo !== 'rebote') { const dl = w ? -w.x : 0.72, dz = w ? w.z : 1; poseCorrida(p, o.x - pe * dl * cs + dz * sn, o.z + pe * dl * sn + dz * cs, giro, c * 9, 0.9); }
      else {
        const dl = w ? -w.x : 0.78, dz = w ? w.z : 1.15;
        const px = o.x - pe * dl * cs + dz * sn, pz = o.z + pe * dl * sn + dz * cs;
        const k = this.origem && s.tipo === 'rebote' ? Math.min(1, this.tAnel / 0.75) : 1;
        // Chega correndo de onde chutou, em vez de aparecer na bola.
        if (k < 1) { const a = this.origem!; poseCorrida(p, a.x + (px - a.x) * k, a.z + (pz - a.z) * k, Math.atan2(a.x - px, a.z - pz), this.relogio * 13, 1); } else poseParado(p, px, pz, giro, this.relogio);
      }
    } else if (f === 'golpe') poseChute(p, o.x, o.z, giro, (this.tFase / T.tempo.atrasoChute) * 0.5, canhoto);
    else if (nv && f === 'voo' && s.companheiros && this.tFase > 0.42) poseParado(p, o.x - pe * 0.3 * Math.cos(giro), o.z + 0.35, giro, this.relogio);
    else if (f === 'voo') poseChute(p, o.x, o.z, giro, 0.5 + this.tFase * 1.6 > 1 ? 1 : 0.5 + this.tFase * 1.6, canhoto);
    else if (f === 'replay') poseChute(p, o.x, o.z, giro, Math.min(1, 0.5 + this.tVoo * 1.6), canhoto);
    else if (gol) {
      const k = f === 'festa' ? this.tFase : 1.5 + this.tFase;
      const a = Math.min(k, 3) * 0.85;
      poseComemora(p, o.x + Math.sin(giro) * a, o.z + Math.cos(giro) * a, giro + Math.PI, this.relogio);
    } else if (s.meio && this.res?.desfecho === 'recebido') poseParado(p, o.x - 0.3 * Math.cos(giro), o.z + 0.5, giro, this.relogio);
    // Desarmado no drible: lamenta onde estava, sem pular para a frente.
    else if (s.tipo === 'drible') poseLamento(p, o.x - (s.bote?.lado ?? pe) * 0.55, o.z + 0.75, giro + 0.25, this.relogio);
    else poseLamento(p, o.x - 0.2 * Math.cos(giro), o.z - 0.3, giro + 0.25, this.relogio);
    if (nv && p.gesto) {
      const g = p.gesto;
      if (g.tipo === 'chute') g.t = f === 'golpe' ? -PASSADA_GRAVADA * (1 - Math.min(1, this.tFase / T.tempo.atrasoChute) ** 1.2) : s.companheiros ? 0.24 * (1 - Math.exp(-(f === 'voo' ? this.tFase : this.tVoo) * 7)) : (f === 'voo' ? this.tFase : this.tVoo) * SEGUE_CHUTE;
      else if (f === 'mira' && this.pedal >= 0 && this.pedal < PEDALADA) { const k = this.pedal / PEDALADA; g.pedala = { k, lado: this.fugiu === 1 ? -1 : 1, bola: b }; g.inclina = this.fugiu * 0.15 * (k < 0.45 ? Math.sin((k / 0.45) * Math.PI) : -Math.sin(((k - 0.45) / 0.55) * Math.PI)); }
      else if (salta && eCarretilha(this.qual)) { g.dobra = salta.dobra; g.y = salta.salto; g.olha = b; g.carretilha = { k: fk, p: PREPARO[this.qual], dupla: this.qual === 'carretilha2', pe, bola: b }; }
      else if (f === 'finta' && !arranca && this.qual === 'elastico') { const vai = fk < 0.3 ? Math.sin((fk / 0.3) * Math.PI * 0.5) : 1 - Math.min(1, (fk - 0.3) / 0.2) * 2; g.inclina = -this.fugiu * 0.3 * vai * (1 - fk * 0.7); g.toca = { bola: b, k: Math.max(0, 1 - fk * 1.6) }; }
      else if (f === 'finta' && !arranca && this.qual === 'roleta') { g.inclina = this.fugiu * 0.12 * Math.sin(fk * Math.PI); g.toca = { bola: b, k: Math.sin(Math.min(1, fk / 0.7) * Math.PI) }; }
      else if (f === 'finta' && !arranca && this.qual === 'chapeu' && fk < 0.16) { g.tipo = 'chute'; g.t = -0.06 + fk * 1.1; g.canhoto = canhoto; }
      else if (f === 'finta' && !arranca && DRIBLES[this.qual].porDentro) g.toca = { bola: b, k: Math.max(0, 1 - fk * 7) };
      else if (f === 'finta' && !arranca) { g.tipo = 'corte'; g.lado = this.fugiu; g.t = 0.12 + fk * 0.62; g.inclina = this.fugiu * (fk < 0.22 ? -0.3 * Math.sin((fk / 0.22) * Math.PI) : 0.3 * Math.sin(((fk - 0.22) / 0.78) * Math.PI)); g.giro = giro - this.fugiu * Math.sin(fk * Math.PI) * 0.4; }
      if (antes || s.companheiros) g.olha = b;
    }
    // No replay a câmera fica por cima do ombro: só a bola e o gol interessam.
    if (f === 'replay' && !s.companheiros) e.esconder(0);
    else if (f === 'voo' && !s.companheiros && !this.online?.defende && !this.reduzirMovimento && (nv ? Math.hypot(this.cam.position.x - p.pelve.x, this.cam.position.z - p.pelve.z) < 1.9 || this.cam.position.z < p.pelve.z : this.tFase > 0.1)) e.esconder(0);
    else {
      if (f !== this.faseDesenhada) { this.faseDesenhada = f; this.tTroca = 0; for (const j of JUNTAS_POSE) this.poseTroca[j].copy(this.poseAntes[j]); }
      this.tTroca += dt;
      // O chute encaixa rápido, para o contato sair na hora; o resto muda com calma.
      const dura = f === 'golpe' ? 0.07 : 0.24;
      if (!nv && this.tTroca < dura && this.poseTroca.pelve.distanceToSquared(p.pelve) < 1.4) misturar(p, this.poseTroca, this.tTroca / dura);
      for (const j of JUNTAS_POSE) this.poseAntes[j].copy(p[j]);
      e.desenhar(0, p, !this.online?.defende);
    }

    // Goleiro
    if (voando) {
      PF.set(q6[6]!, q6[7]!, q6[8]!); PT.set(q6[9]!, q6[10]!, q6[11]!); PM.set(q6[12]!, q6[13]!, q6[14]!);
      const perto = Math.max(0, 1 - Math.max(0, Math.hypot(b.x - PM.x, b.y - PM.y, b.z - PM.z) - 0.5) / 3);
      const salto = Math.min(1, Math.abs(PM.x - PF.x) * 1.4);
      poseGoleiro(p, PF, PT, PM, gol && this.tVoo > this.tMarco ? salto : Math.max(perto, salto), 0);
    } else {
      const g = s.goleiro;
      PF.set(g.x, 0, g.z); PT.set(g.x, 1.42, g.z); PM.set(g.x, 1.08, g.z + 0.3);
      poseGoleiro(p, PF, PT, PM, 0, this.relogio);
    }
    e.desenhar(1, p, !!this.online?.defende && f !== 'replay');

    // Defensores
    if (s.companheiros || s.tipo === 'drible') this.desenharGente(s, voando, dt, o);
    else s.defensores.forEach((d, i) => {
      if (voando) {
        const k = 16 + i * 3;
        V.set(q6[k]!, q6[k + 1]!, q6[k + 2]!);
      } else { const q = defensorEm(s, d, t); V.set(q.x, 0, q.z); }
      const gx = o.x - V.x, gz = o.z - V.z;
      const g = Math.atan2(-gx, -gz);
      if (d.tipo === 'marcador' && !voando && Math.hypot(gx, gz) > 1) poseCorrida(p, V.x, V.z, g, (t + i) * 10, 1);
      else poseParado(p, V.x, V.z, g, this.relogio + i, d.tipo === 'barreira', V.y);
      if (p.gesto) p.gesto.olha = b;
      // Quem ficou colado na lente some durante o voo.
      if (voando && f !== 'replay' && V.distanceTo(this.cam.position) < 8) e.esconder(2 + i); else e.desenhar(2 + i, p, false);
    });

    this.anel.grupo.visible = f === 'mira' && s.temAnel && this.dedo === null;
    this.setas.atualizar(antes && s.tipo === 'drible' && !this.finta, b.x, b.z, this.boteEm < 0 ? 0 : s.bote!.lado === 1 ? -1 : 1, this.relogio);
  }

  /** Passe e drible: cada um corre para onde está indo, sem pose fixa. */
  private desenharGente(s: Situacao, voando: boolean, dt: number, o: { x: number; z: number }): void {
    const nc = s.companheiros?.length ?? 0, t = Math.max(0, this.tempoJogo);
    this.gente(s).forEach((g, i) => {
      let x = g.x, z = g.z;
      if (voando) { x = q6[16 + i * 3]!; z = q6[18 + i * 3]!; }
      else if (i < nc) { const q = companheiroEm(s.companheiros![i]!, t); x = q.x; z = q.z; }
      else if (s.tipo === 'drible') {
        const q = bolaEm(s, this.tempoJogo), k = this.boteEm < 0 ? 0 : Math.max(0, Math.min(1, this.tBote / BOTE)), r = this.rastroPes[i]!;
        const l = k * k * (3 - 2 * k), vez = s.fila?.vez ?? 0;
        if (i !== vez) {
          // Quem já caiu fica no chão; quem espera recua se a bola chega perto.
          const vai = i < vez ? 0 : 1 - Math.exp(-dt * 9), z1 = Math.min(g.z, this.bola.position.z - 3);
          x = r.x + (g.x + Math.sin(this.relogio * 4 + i) * 0.15 - r.x) * vai; z = r.z + (z1 - r.z) * vai;
        } else {
        x = q.x + (g.x - s.bola.x) + s.bote!.lado * 1.25 * l + (1 - l) * Math.sin(this.relogio * 5) * 0.12;
        z = q.z + (g.z - s.bola.z) + 1.5 * l;
        if (vez) { const vai = 1 - Math.exp(-dt * (this.boteEm < 0 ? 11 : 20)); x = r.x + (x - r.x) * vai; z = r.z + (z - r.z) * vai; }
        }
      }
      const r = this.rastroPes[i]!, dx = x - r.x, dz = z - r.z, v = dt > 0 ? Math.hypot(dx, dz) / dt : r.v;
      r.x = x; r.z = z; r.v += (Math.min(9, v) - r.v) * 0.25; r.fase += Math.min(0.3, Math.hypot(dx, dz)) * 1.9;
      const quer = r.v > 1.2 && s.tipo !== 'drible' ? Math.atan2(-dx, -dz) : Math.atan2(x - o.x, z - o.z);
      const dif = Math.atan2(Math.sin(quer - r.giro), Math.cos(quer - r.giro));
      r.giro += dif * Math.min(1, dt * 12);
      if (this.modelo && s.tipo === 'drible') { const vez = s.fila?.vez ?? 0, k = i < vez ? 1 : i > vez || this.boteEm < 0 ? 0 : Math.max(0, Math.min(1, this.tBote / BOTE)); poseMarcador(this.pose, x, z, r.giro, this.relogio, k, i < vez ? this.caidos[i]! : s.bote!.lado); }
      else if (r.v > 0.5) poseCorrida(this.pose, x, z, r.giro, r.fase, Math.min(1, 0.35 + r.v / 9)); else poseParado(this.pose, x, z, r.giro, this.relogio + i);
      if (this.pose.gesto) this.pose.gesto.olha = this.bola.position;
      this.elenco.desenhar(2 + i, this.pose, i < nc);
      if (i < 2) {
        const m = this.marcos[i]!;
        m.visible = i < nc && (this.fase === 'mira' || this.fase === 'entrada');
        if (i < nc && s.capitao) m.scale.setScalar(this.corredor === i ? 1.5 : this.corredor < 0 ? 1.15 + Math.sin(this.relogio * 6) * 0.15 : 0.8); else m.scale.setScalar(1);
        m.position.set(x, 0.025, z);
        m.material.color.set(i < nc && impedido(s, i, t) ? '#ff3b1f' : '#ffc91f');
      }
    });
    if (this.dedo === null) this.marcos[2]!.visible = false;
    const l = linhaImpedimento(s);
    // Fica durante o voo: ajuda a entender a marcação.
    this.linha.visible = l !== null && (this.res?.desfecho === 'impedido' || (this.fase !== 'festa' && this.fase !== 'fim'));
    if (l !== null) this.linha.position.set(0, 0.022, l);
  }

  /** Interpola a gravação em q6. */
  private lerQuadro(t: number): void {
    const g = this.grav, x = Math.max(0, Math.min(g.n - 1, t / DT));
    const i = Math.floor(x), j = Math.min(g.n - 1, i + 1), k = x - i;
    const a = i * PASSO_QUADRO, b = j * PASSO_QUADRO;
    for (let n = 0; n < PASSO_QUADRO; n++) q6[n] = g.quadros[a + n]! + (g.quadros[b + n]! - g.quadros[a + n]!) * k;
    this.bola.position.set(q6[0]!, q6[1]!, q6[2]!);
    this.estica = q6[15]!;
  }

  // ---------- Câmera ----------

  private cortarCamera(): void {
    const b = bolaEm(this.sit!, 0);
    this.modelo?.cortar();
    if (this.online?.defende) enquadrarGoleiro(this.cam.aspect, this.quadro); else if (this.sit!.companheiros) enquadrarPasse(this.sit!, this.cam.aspect, this.quadro); else enquadrar(b.x, b.z, this.cam.aspect, this.quadro);
    this.aplicarQuadro(1);
  }

  /**
   * Quanto a câmera recua, no próprio eixo, em cada quadro da gravação para a bola caber na tela.
   * Quase sempre é zero. No desvio que volta para o meio, ela sai antes e devagar, e não vai e vem.
   */
  private medirRecuo(): void {
    const g = this.grav, q = this.quadro, r = this.recuos, tv = Math.tan((q.fov * Math.PI) / 360) * 0.92, th = tv * this.cam.aspect, passo = RECUO.vel * DT;
    const f = new THREE.Vector3(q.ox - q.x, q.oy - q.y, q.oz - q.z).normalize(), d = new THREE.Vector3(0, 1, 0).cross(f).normalize(), c = new THREE.Vector3().crossVectors(f, d);
    for (let i = 0; i < g.n; i++) {
      const o = i * PASSO_QUADRO; V.set(g.quadros[o]! - q.x, g.quadros[o + 1]! - q.y, g.quadros[o + 2]! - q.z);
      r[i] = Math.min(RECUO.max, Math.max(0, Math.abs(V.dot(d)) / th - V.dot(f), Math.abs(V.dot(c)) / tv - V.dot(f)));
    }
    for (let i = g.n - 2; i >= 0; i--) r[i] = Math.max(r[i]!, r[i + 1]! - passo);
    // Antes de a bola bater em alguém a câmera não se mexe: entregaria o desfecho.
    const bate = g.eventos.find((e) => e.tipo === 'bloqueio' || e.tipo === 'corpo' || e.tipo === 'espalmada' || e.tipo === 'trave')?.t ?? 0;
    for (let i = 0; i < g.n && i * DT <= bate; i++) r[i] = 0;
    r[0] = 0;
    for (let i = 1; i < g.n; i++) r[i] = Math.max(r[i - 1]!, Math.min(r[i]!, r[i - 1]! + passo * 1.6));
  }

  private aplicarQuadro(k: number): void {
    const q = this.quadro;
    this.cam.position.lerp(V.set(q.x, q.y, q.z), k);
    this.olhar.lerp(V.set(q.ox, q.oy, q.oz), k);
    this.cam.fov += (q.fov - this.cam.fov) * k;
  }

  private posicionarCamera(dt: number): void {
    const f = this.fase, b = this.bola.position;
    if (this.online?.defende && f !== 'replay') { enquadrarGoleiro(this.cam.aspect, this.quadro); this.aplicarQuadro(1); }
    else if (this.sit!.companheiros) {
      // A visão aberta acompanha a bola de leve; nada de correr atrás dela.
      if (f === 'voo' && !this.sit!.escanteio) {
        const s = this.sit!.bola;
        this.alvoOlhar.set(this.quadro.ox + (b.x - s.x) * 0.25, 0, this.quadro.oz + (b.z - s.z) * 0.18);
        this.olhar.lerp(this.alvoOlhar, 1 - Math.exp(-dt * 3));
      }
    } else if (f === 'finta') {
      enquadrar(b.x, b.z, this.cam.aspect, this.quadro);
      this.aplicarQuadro(1 - Math.exp(-dt * 7));
    } else if (f === 'entrada' || f === 'mira' || f === 'golpe') {
      const t = f === 'entrada' ? 0 : f === 'mira' ? this.tempoJogo : this.res!.comando.tempoJogo;
      const o = bolaEm(this.sit!, t);
      enquadrar(o.x, o.z, this.cam.aspect, this.quadro);
      this.aplicarQuadro(this.suave ? 1 - Math.exp(-dt * 11) : 1);
    } else if (f === 'replay') {
      const l = this.ladoReplay;
      // Parada atrás de onde a bola vem, mais baixa e fechada no gol que a do chute.
      const o = this.origemReplay, d = Math.hypot(o.x, o.z), ux = o.x / d, uz = o.z / d, r = d + 8;
      this.cam.position.set(ux * r + uz * l * 1.6, 3, uz * r - ux * l * 1.6);
      this.olhar.set(0, 0.7, 0);
      this.cam.fov = (Math.atan((CAMPO.golLargura * uz) / 0.74 / 2 / r / this.cam.aspect) * 360) / Math.PI;
    } else if (f === 'festa' && this.res!.gol && this.tFase > 0.45 && !this.reduzirMovimento) {
      const o = bolaEm(this.sit!, this.res!.comando.tempoJogo);
      const g = Math.atan2(o.x, o.z), k = this.tFase;
      this.cam.position.set(o.x + Math.sin(g) * 6.2 + 0.7, 1.15, o.z + Math.cos(g) * 6.2);
      this.olhar.set(o.x + Math.sin(g) * k * 0.85, 1.62, o.z + Math.cos(g) * k * 0.85);
      this.cam.fov = 48;
    } else if ((f === 'voo' || f === 'festa') && this.res!.duracao > 0) {
      // Câmera parada: quem se mexe é a bola. O quadro só abre, devagar, se ela fosse sair dele.
      const q = this.quadro, x = Math.max(0, Math.min(this.grav.n - 1.001, this.tVoo / DT)), i = Math.floor(x), abre = this.recuos[i]! + ((this.recuos[i + 1] ?? this.recuos[i]!) - this.recuos[i]!) * (x - i), v = V.set(q.x - q.ox, q.y - q.oy, q.z - q.oz).normalize();
      this.cam.position.set(q.x + v.x * abre, q.y + v.y * abre, q.z + v.z * abre);
      this.olhar.set(q.ox, q.oy, q.oz); this.cam.fov = q.fov;
    }
    this.cam.lookAt(this.olhar);
    if (this.tremor > 0) {
      this.tremor = Math.max(0, this.tremor - dt * 3.2);
      if (!this.reduzirMovimento) {
        const a = this.tremor * this.tremor * T.impacto.tremor * 0.12;
        this.cam.rotateX(Math.sin(this.relogio * 71) * a); this.cam.rotateY(Math.sin(this.relogio * 57 + 1) * a);
      }
    }
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
  }

  // ---------- Aparelho ----------

  private medir(): void {
    const l = this.canvas.clientWidth, a = this.canvas.clientHeight;
    if (!l || !a) return;
    const dpr = Math.min(window.devicePixelRatio || 1, DPRS[this.nivelQ]!);
    this.info.dpr = dpr;
    this.r.setPixelRatio(this.leve ? 0.4 : dpr);
    this.r.setSize(l, a, false);
    this.cam.aspect = l / a;
    if (this.sit && (this.fase === 'entrada' || this.fase === 'mira')) this.cortarCamera();
  }

  private medirDesempenho(dt: number, ms: number): void {
    const i = this.info;
    if (dt > 0 && dt < 0.5) i.fps += (1 / dt - i.fps) * 0.05;
    i.ms += (ms - i.ms) * 0.05;
    i.chamadas = this.r.info.render.calls; i.triangulos = this.r.info.render.triangles;
    if (this.qualidadeFixa || dt > 0.25) return;
    // Só desce de qualidade, e por média: evita ficar oscilando.
    this.quadrosMedidos++;
    if (dt > 0.0195) this.lentos++;
    if (this.quadrosMedidos >= 120) {
      if (this.lentos > 45 && this.nivelQ < DPRS.length) {
        this.nivelQ++;
        if (this.nivelQ === DPRS.length) this.estadio.sol.castShadow = false;
        else this.medir();
      }
      this.quadrosMedidos = 0; this.lentos = 0;
    }
  }

  pausar(p: boolean): void {
    this.pausado = p;
    this.dedo = null; this.travarPuxao(); this.esconderMira();
    this.antes = performance.now();
    if (p) som.pausar(); else som.retomar();
  }
  private aoTrocarAba = (): void => this.pausar(document.hidden);
  private aoPerder = (e: Event): void => { e.preventDefault(); this.pausar(true); this.escuta.contexto(true); };
  private aoVoltar = (): void => { this.pausar(false); this.escuta.contexto(false); };
}

const V = new THREE.Vector3(), PF = new THREE.Vector3(), PT = new THREE.Vector3(), PM = new THREE.Vector3();
const alvo = { x: 0, y: 0 };
const tmp = novaBola();
const q6 = new Float32Array(PASSO_QUADRO);

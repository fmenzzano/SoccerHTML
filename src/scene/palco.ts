import * as THREE from 'three';
import { T, porAtributo } from '../config/tuning';
import { DT, RAIO_BOLA } from '../core/campo';
import { criarRebote } from '../core/cenarios';
import { chao, forcas, novaBola } from '../core/fisica';
import { lerGesto, type Gesto, type Ponto } from '../core/gesto';
import { PASSO_QUADRO, avaliarContato, bolaEm, defensorEm, lancar, novaGravacao, simular } from '../core/lance';
import { Rng } from '../core/rng';
import type { Atributos, Comando, Evento, Resultado, Situacao } from '../core/tipos';
import { som, vibrar } from '../audio/som';
import { Elenco, novaPose, poseChute, poseComemora, poseCorrida, poseGoleiro, poseLamento, poseParado, type Visual } from './bonecos';
import { Anel, Confete, Previa, Rastro, criarBola } from './efeitos';
import { enquadrar, type Quadro } from './enquadrar';
import { Estadio, type Clima } from './estadio';

export type Fase = 'vazio' | 'entrada' | 'mira' | 'golpe' | 'voo' | 'festa' | 'replay' | 'fim';

export interface Escuta {
  /** O resultado já existe, antes de a bola sair do pé. Hora de salvar. */
  decidiu(r: Resultado): void;
  /** O resultado apareceu na tela. */
  mostrou(r: Resultado): void;
  /** Cena encerrada; pode vir o próximo. */
  acabou(r: Resultado): void;
  fase(f: Fase): void;
  dica(texto: string): void;
  /** O dedo encostou na bola ou saiu dela. */
  arraste(ativo: boolean): void;
  contexto(perdido: boolean): void;
}

const UNIFORMES: { camisa: string; calcao: string; meiao: string; numero: string }[] = [
  { camisa: '#e8482a', calcao: '#ffffff', meiao: '#e8482a', numero: '#ffffff' },
  { camisa: '#f7f4ea', calcao: '#1c2a4a', meiao: '#f7f4ea', numero: '#1c2a4a' },
  { camisa: '#6a35b8', calcao: '#6a35b8', meiao: '#ffffff', numero: '#ffffff' },
];
const PELES = ['#f0c39c', '#d59a6c', '#a86b42', '#7a4a2c', '#52301d'];
const CABELOS = ['#1b1512', '#3a2417', '#1b1512', '#8a5a2b', '#d8b25a'];
const ATLETA: Visual = { camisa: '#ffc91f', calcao: '#123c8c', meiao: '#ffffff', pele: '#8f5a38', cabelo: '#17110e', chuteira: '#ff5a36', corte: 1 };
const DPRS = [2, 1.5, 1.2, 1];
const MAX = 8; // atleta, goleiro e até seis defensores

export class Palco {
  private r: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(45, 0.46, 0.1, 160);
  private estadio: Estadio;
  private elenco = new Elenco(MAX);
  private bola = criarBola();
  private rastro = new Rastro();
  private confete = new Confete();
  private anel = new Anel();
  private previa = new Previa();
  private linhaDebug: THREE.Line;
  private grav = novaGravacao();
  private pose = novaPose();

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
  private alvoCam = new THREE.Vector3();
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
    this.cena.add(this.elenco.grupo, this.bola, this.rastro.malha, this.confete.pontos, this.anel.grupo, this.previa.malha, this.linhaDebug);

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

  montar(s: Situacao, a: Atributos): void {
    this.atr = a;
    const rng = new Rng(s.seed ^ 0xabc);
    const clima: Clima = s.tipo === 'falta' ? 'noite' : s.tipo === 'rolando' ? 'tarde' : 'dia';
    this.estadio.clima(clima);
    const uni = rng.escolher(UNIFORMES);
    this.estadio.cores('#ffc91f', uni.camisa, s.seed);
    this.elenco.vestir(0, ATLETA, 10, '#123c8c');
    this.elenco.vestir(1, { camisa: '#12c2ae', calcao: '#0b3d4a', meiao: '#12c2ae', pele: rng.escolher(PELES), cabelo: rng.escolher(CABELOS), chuteira: '#ffffff', luva: '#ffffff', corte: rng.inteiro(0, 2) as 0 | 1 | 2 }, 1, '#0b3d4a');
    for (let i = 0; i < 6; i++) {
      this.elenco.vestir(2 + i, { ...uni, pele: rng.escolher(PELES), cabelo: rng.escolher(CABELOS), chuteira: '#1a1a22', corte: rng.inteiro(0, 2) as 0 | 1 | 2 }, 2 + ((i * 3 + rng.inteiro(0, 1)) % 9), uni.numero);
    }
    this.ladoReplay = rng.sinal();
    this.preparar(s, false);
  }

  private preparar(s: Situacao, emenda: boolean): void {
    this.sit = s;
    this.res = null;
    this.mostrado = false;
    this.tempoJogo = s.bola.vx || s.bola.vz ? -0.7 : -0.3;
    this.tAnel = 0;
    this.escala = 1;
    this.estica = 0;
    this.congelar = 0;
    this.squash = 0;
    this.pontos.length = 0; this.dedo = null;
    this.rastro.limpar();
    this.previa.malha.visible = false;
    this.anel.grupo.visible = false;
    this.linhaDebug.visible = false;
    this.estadio.animo = 0.22;
    som.perigo(0.25);
    for (let i = 0; i < 6; i++) if (!s.defensores[i]) this.elenco.esconder(2 + i);
    if (s.tipo === 'falta') som.apito();
    if (!emenda) this.cortarCamera();
    this.mudar(emenda ? 'mira' : 'entrada');
    if (emenda) this.tempoJogo = 0;
  }

  private mudar(f: Fase): void {
    this.fase = f; this.tFase = 0;
    this.escuta.fase(f);
  }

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
    if (this.fase === 'festa' || this.fase === 'replay') { this.encerrar(); return; }
    if ((this.fase !== 'mira' && this.fase !== 'entrada') || this.dedo !== null) return;
    const p = this.local(e), b = this.bolaNaTela();
    if (Math.hypot(p.x - b.x, p.y - b.y) > T.gesto.raioToquePx) { this.escuta.dica('Comece com o dedo na bola'); return; }
    this.dedo = e.pointerId;
    this.canvas.setPointerCapture(e.pointerId);
    this.pontos.length = 0;
    this.pontos.push(p);
    this.inicioArraste = this.tAnel;
    this.sujo = true;
    this.escuta.arraste(true);
  };

  private aoMover = (e: PointerEvent): void => {
    if (e.pointerId !== this.dedo) return;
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
    if (e.pointerId !== this.dedo) return;
    const f = this.local(e), u = this.pontos[this.pontos.length - 1];
    if (u && Math.hypot(f.x - u.x, f.y - u.y) >= 1.5) this.pontos.push(f);
    this.dedo = null;
    this.escuta.arraste(false);
    this.previa.malha.visible = false;
    const g = lerGesto(this.pontos, this.canvas.clientHeight);
    this.ultimoTraco = this.pontos.slice();
    this.ultimoGesto = g;
    if (this.fase !== 'mira' && this.fase !== 'entrada') return;
    if (g.cancelado) { if (this.pontos.length > 1) this.escuta.dica('Arraste da bola até o gol'); return; }
    this.chutar(this.comando(g));
  };

  private aoCancelar = (e: PointerEvent): void => {
    if (e.pointerId !== this.dedo) return;
    this.dedo = null; this.previa.malha.visible = false;
    this.escuta.arraste(false);
  };

  private comando(g: Gesto): Comando {
    const s = this.sit!;
    const cavadinha = g.comprimento < T.gesto.cavadinhaCompMax && g.velocidade < T.gesto.cavadinhaVelMax && s.goleiro.z > T.gesto.cavadinhaGoleiroZ;
    this.projetar(g.fimX, g.fimY);
    const atraso = s.temAnel ? this.inicioArraste - this.duracaoAnel() : 0;
    return {
      alvoX: cavadinha ? Math.max(-3.1, Math.min(3.1, alvo.x)) : alvo.x,
      alvoY: cavadinha ? 1.2 : alvo.y,
      forca: g.forca,
      efeito: cavadinha ? 0 : g.efeito,
      contato: s.temAnel ? avaliarContato(atraso, this.folgaTempo) : 'bom',
      atrasoContato: atraso,
      cavadinha,
      tempoJogo: Math.max(0, this.tempoJogo),
    };
  }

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
    if (g.cancelado) { this.previa.malha.visible = false; return; }
    const c = this.comando(g);
    tmp.x = this.bola.position.x; tmp.y = RAIO_BOLA; tmp.z = this.bola.position.z;
    lancar(tmp, this.atr, c, c.alvoX, c.alvoY);
    let n = 0;
    while (n < 500 && tmp.z > 0) {
      this.ptsPrevia[n * 3] = tmp.x; this.ptsPrevia[n * 3 + 1] = tmp.y; this.ptsPrevia[n * 3 + 2] = tmp.z;
      n++;
      forcas(tmp, DT); tmp.x += tmp.vx * DT; tmp.y += tmp.vy * DT; tmp.z += tmp.vz * DT; chao(tmp, DT);
      if (tmp.vz > -0.5) break;
    }
    this.previa.mostrar(this.ptsPrevia, Math.floor(n * porAtributo(T.chute.previa, this.atr.efeito)));
  }

  // ---------- Lance ----------

  /** Também usado pelos testes de navegador. */
  chutar(c: Comando): void {
    const s = this.sit!;
    this.res = simular(s, this.atr, c, this.grav);
    this.escuta.decidiu(this.res);
    this.anel.grupo.visible = false;
    this.previa.malha.visible = false;
    this.tVoo = 0; this.proxEvento = 0; this.escala = 1;
    // Momento em que o desfecho fica claro para quem assiste.
    const ultimo = (...t: Evento['tipo'][]) => this.grav.eventos.findLast((e) => t.includes(e.tipo))?.t;
    this.tMarco = ultimo('gol', 'fora', 'encaixe') ?? Math.max(0, this.res.duracao - 0.45);
    this.rastro.limpar(); this.rastro.forca(c.forca);
    if (this.debug) this.desenharTrajetoria();
    this.mudar('golpe');
  }

  private desenharTrajetoria(): void {
    const n = this.grav.n, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set(this.grav.quadros.subarray(i * PASSO_QUADRO, i * PASSO_QUADRO + 3), i * 3);
    this.linhaDebug.geometry.dispose();
    this.linhaDebug.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.linhaDebug.visible = true;
  }

  private desarme(): void {
    const c: Comando = { alvoX: 0, alvoY: 0, forca: 0, efeito: 0, contato: 'ruim', atrasoContato: 9, cavadinha: false, tempoJogo: this.tempoJogo };
    this.dedo = null; this.previa.malha.visible = false; this.anel.grupo.visible = false;
    this.res = { desfecho: 'desarme', gol: false, destaques: [], causa: 'Demorou demais', chegada: null, velocidadeKmh: 0, comando: c, rebote: null, duracao: 0 };
    this.escuta.decidiu(this.res);
    som.corpo(); som.uuh();
    this.grav.n = 0;
    this.mostrar();
    this.mudar('festa');
  }

  private mostrar(): void {
    if (this.mostrado || !this.res) return;
    this.mostrado = true;
    this.escuta.mostrou(this.res);
  }

  /** Pula comemoração e replay. */
  encerrar(): void {
    if (this.fase === 'fim' || !this.res) return;
    this.mostrar();
    this.mudar('fim');
    this.escuta.acabou(this.res);
  }

  private evento(e: Evento, replay: boolean): void {
    const f = Math.min(1, e.forca / 28);
    switch (e.tipo) {
      case 'trave': som.trave(f); this.tremor = 0.6; if (!replay) { vibrar(25); som.uuh(); } break;
      case 'rede': if (this.res!.gol) { som.rede(f); this.estadio.impactoRede(); } break;
      case 'encaixe': case 'espalmada': som.luva(f); if (!replay) som.uuh(); break;
      case 'frango': som.corpo(); break;
      case 'corpo': case 'bloqueio': som.corpo(); if (!replay) som.uuh(); break;
      case 'quique': som.quique(f); break;
      case 'fora': if (!replay) som.uuh(); break;
      case 'gol':
        if (replay) break;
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
    if (this.pausado || !this.sit) return;
    const ini = performance.now();
    this.passo(Math.min(0.05, Math.max(0, bruto)));
    this.r.render(this.cena, this.cam);
    this.medirDesempenho(bruto, performance.now() - ini);
  };

  private passo(dt: number): void {
    const s = this.sit!;
    this.relogio += dt;
    if (this.congelar > 0) { this.congelar -= dt; this.posicionarCamera(0); return; }
    this.tFase += dt;
    let dtMundo = dt;

    switch (this.fase) {
      case 'entrada':
        this.tempoJogo += dt;
        if (this.tempoJogo >= 0) this.mudar('mira');
        break;
      case 'mira': {
        const alvoEsc = s.temAnel ? T.tempo.camaraLenta : 0;
        const passo = dt / T.tempo.transicao;
        this.escala = Math.max(alvoEsc, this.escala - passo * (1 - alvoEsc));
        this.tempoJogo += s.temAnel ? dt * this.escala : 0;
        this.tAnel += dt;
        dtMundo = dt * Math.max(this.escala, 0.25);
        if (s.temAnel) {
          const limite = (s.tipo === 'rebote' ? T.anel.limite * 0.7 : T.anel.limite) * this.folgaTempo + (this.dedo !== null ? 0.5 : 0);
          if (this.tAnel > limite) { this.desarme(); break; }
        }
        som.perigo(Math.min(0.7, 0.3 + this.tAnel * 0.18));
        break;
      }
      case 'golpe':
        if (this.tFase >= T.tempo.atrasoChute) {
          const f = this.res!.comando.forca;
          som.chute(f); vibrar(12 + 18 * f); this.squash = 1; this.tremor = Math.max(this.tremor, f * 0.35);
          som.perigo(0.8); this.estadio.animo = 0.5;
          this.mudar('voo');
        }
        break;
      case 'voo': {
        this.tVoo += dt;
        this.dispararEventos(false);
        if (this.tVoo >= this.tMarco) this.mostrarSeFinal();
        if (this.tVoo >= this.res!.duracao) this.depoisDoVoo();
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

  private mostrarSeFinal(): void { if (!this.res!.rebote) this.mostrar(); }

  private dispararEventos(replay: boolean): void {
    const ev = this.grav.eventos;
    while (this.proxEvento < ev.length && ev[this.proxEvento]!.t <= this.tVoo) this.evento(ev[this.proxEvento++]!, replay);
  }

  private depoisDoVoo(): void {
    const r = this.res!;
    if (r.rebote) {
      this.escuta.dica('Sobrou! Bate de novo!');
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
    const antes = f === 'entrada' || f === 'mira';

    // Bola
    if (voando) this.lerQuadro(this.tVoo);
    else {
      const q = bolaEm(s, t);
      const anda = Math.hypot(q.x - b.x, q.z - b.z);
      if (antes && anda > 0 && anda < 1) { V.set(q.z - b.z, 0, -(q.x - b.x)).normalize(); this.bola.rotateOnWorldAxis(V, anda / RAIO_BOLA); }
      b.set(q.x, RAIO_BOLA, q.z);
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
    const o = bolaEm(s, c);
    const giro = Math.atan2(o.x, o.z);
    const gol = this.res?.gol;
    if (antes) {
      const cs = Math.cos(giro), sn = Math.sin(giro);
      if (s.temAnel && s.tipo !== 'rebote') poseCorrida(p, o.x - 0.72 * cs + 1.0 * sn, o.z + 0.72 * sn + 1.0 * cs, giro, c * 9, 0.9);
      else poseParado(p, o.x - 0.78 * cs + 1.15 * sn, o.z + 0.78 * sn + 1.15 * cs, giro, this.relogio);
    } else if (f === 'golpe') poseChute(p, o.x, o.z, giro, (this.tFase / T.tempo.atrasoChute) * 0.5);
    else if (f === 'voo') poseChute(p, o.x, o.z, giro, 0.5 + this.tFase * 1.6 > 1 ? 1 : 0.5 + this.tFase * 1.6);
    else if (f === 'replay') poseChute(p, o.x, o.z, giro, Math.min(1, 0.5 + this.tVoo * 1.6));
    else if (gol) {
      const k = f === 'festa' ? this.tFase : 1.5 + this.tFase;
      const a = Math.min(k, 3) * 0.85;
      poseComemora(p, o.x + Math.sin(giro) * a, o.z + Math.cos(giro) * a, giro + Math.PI, this.relogio);
    } else poseLamento(p, o.x - 0.2 * Math.cos(giro), o.z - 0.3, giro + 0.25, this.relogio);
    // Depois do contato o corpo sairia na frente da bola: a câmera "passa" por ele.
    if (f === 'voo' && this.tFase > 0.1 && !this.reduzirMovimento) e.esconder(0); else e.desenhar(0, p, true);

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
    e.desenhar(1, p, false);

    // Defensores
    s.defensores.forEach((d, i) => {
      if (voando) {
        const k = 16 + i * 3;
        V.set(q6[k]!, q6[k + 1]!, q6[k + 2]!);
      } else { const q = defensorEm(s, d, t); V.set(q.x, 0, q.z); }
      const gx = o.x - V.x, gz = o.z - V.z;
      const g = Math.atan2(-gx, -gz);
      if (d.tipo === 'marcador' && !voando && Math.hypot(gx, gz) > 1) poseCorrida(p, V.x, V.z, g, (t + i) * 10, 1);
      else poseParado(p, V.x, V.z, g, this.relogio + i, d.tipo === 'barreira', V.y);
      // Quem ficou colado na lente some durante o voo.
      if (voando && f !== 'replay' && V.distanceTo(this.cam.position) < 5.2) e.esconder(2 + i); else e.desenhar(2 + i, p, false);
    });

    this.anel.grupo.visible = f === 'mira' && s.temAnel && this.dedo === null;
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
    enquadrar(b.x, b.z, this.cam.aspect, this.quadro);
    this.aplicarQuadro(1);
  }

  private aplicarQuadro(k: number): void {
    const q = this.quadro;
    this.cam.position.lerp(V.set(q.x, q.y, q.z), k);
    this.olhar.lerp(V.set(q.ox, q.oy, q.oz), k);
    this.cam.fov += (q.fov - this.cam.fov) * k;
  }

  private posicionarCamera(dt: number): void {
    const f = this.fase, b = this.bola.position;
    if (f === 'entrada' || f === 'mira' || f === 'golpe') {
      const t = f === 'entrada' ? 0 : f === 'mira' ? this.tempoJogo : this.res!.comando.tempoJogo;
      const o = bolaEm(this.sit!, t);
      enquadrar(o.x, o.z, this.cam.aspect, this.quadro);
      this.aplicarQuadro(this.sit!.tipo === 'rebote' ? 1 - Math.exp(-dt * 11) : 1);
    } else if (f === 'replay') {
      const l = this.ladoReplay;
      this.cam.position.set(l * 7.6, 2.7, 9.2);
      this.olhar.set(b.x * 0.4, 1.0 + b.y * 0.25, Math.min(5, b.z) * 0.45 - 0.5);
      this.cam.fov = 56;
    } else if (f === 'festa' && this.res!.gol && this.tFase > 0.45 && !this.reduzirMovimento) {
      const o = bolaEm(this.sit!, this.res!.comando.tempoJogo);
      const g = Math.atan2(o.x, o.z), k = this.tFase;
      this.cam.position.set(o.x + Math.sin(g) * 6.2 + 0.7, 1.15, o.z + Math.cos(g) * 6.2);
      this.olhar.set(o.x + Math.sin(g) * k * 0.85, 1.62, o.z + Math.cos(g) * k * 0.85);
      this.cam.fov = 48;
    } else if (!this.reduzirMovimento && (f === 'voo' || (f === 'festa' && !this.res!.gol))) {
      const z = Math.max(12.5, Math.min(this.cam.position.z, b.z + 6.5));
      this.alvoCam.set(b.x * 0.55 * Math.min(1, z / 14), 2.1, z);
      this.alvoOlhar.set(Math.max(-3, Math.min(3, b.x)) * 0.35, Math.max(1.1, Math.min(b.y, 5) * 0.45 + 0.5), 0);
      const k = 1 - Math.exp(-dt * 5);
      this.cam.position.lerp(this.alvoCam, k);
      this.olhar.lerp(this.alvoOlhar, k);
      const tv = 4.0 / this.cam.position.z / this.cam.aspect;
      const fov = Math.min(68, (Math.atan(tv) * 360) / Math.PI);
      this.cam.fov += (fov - this.cam.fov) * k;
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
    this.dedo = null; this.previa.malha.visible = false;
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

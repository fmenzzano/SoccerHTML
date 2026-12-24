import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CORES_CABELO, type Aparencia } from '../data/aparencia';

/**
 * O que só o seu jogador usa: cortes especiais, barba, brinco, faixa e camisa para fora.
 * Fica fora das malhas instanciadas porque é um atleta só. Espaço da cabeça: frente é -z.
 */
export class Enfeites {
  readonly cabeca = new THREE.Group();
  readonly corpo = new THREE.Group();
  /** Braço de cima e antebraço de cada lado: manga comprida e munhequeira. */
  readonly bracos = [0, 1, 2, 3].map(() => new THREE.Group());
  private cabelo: THREE.MeshToonMaterial;
  /** Cabelo raspado: entre a cor da pele e a do cabelo. */
  private raspado: THREE.MeshToonMaterial;
  private barba: THREE.MeshToonMaterial;
  private camisa: THREE.MeshToonMaterial;
  private pecas: [string, THREE.Object3D][] = [];
  private vestido = false;

  constructor(degrade: THREE.Texture) {
    const mat = (cor: string) => new THREE.MeshToonMaterial({ color: cor, gradientMap: degrade, side: THREE.DoubleSide });
    this.cabelo = mat('#17110e'); this.raspado = mat('#17110e'); this.barba = mat('#17110e'); this.camisa = mat('#ffffff');
    const branco = mat('#ffffff'), ouro = mat('#ffc91f');
    const por = (nome: string, g: THREE.BufferGeometry, m: THREE.Material, onde: THREE.Object3D = this.cabeca) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.frustumCulled = false; onde.add(x); this.pecas.push([nome, x]); };
    const junto = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!;
    /** Calota deitada para trás: cobre o alto e a nuca, deixa a testa. */
    const calota = (raio: number, ate = 0.52, inclina = 0.38, y = 0.02) => { const g = new THREE.SphereGeometry(raio, 20, 10, 0, Math.PI * 2, 0, Math.PI * ate); g.rotateX(inclina); g.translate(0, y, 0.012); return g; };
    const bola = (x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1, gira = 0) => { const g = new THREE.SphereGeometry(r, 12, 9); g.scale(sx, sy, sz); if (gira) g.rotateX(gira); g.translate(x, y, z); return g; };
    /** Mecha que cai: `ang` 0 é a nuca, positivo é a direita. */
    const mecha = (ang: number, comp: number, grosso = 0.021, abre = 0.16, alto = 0.045) => { const g = new THREE.CapsuleGeometry(grosso, comp, 3, 7); g.rotateX(abre); g.translate(0, alto - comp / 2, 0.15 + abre * 0.03); g.rotateY(ang); return g; };
    /** Pontos espalhados por igual no alto da cabeça. */
    const alto = (n: number, ate: number) => Array.from({ length: n }, (_, k) => { const f = Math.acos(1 - (k + 0.5) / n * (1 - Math.cos(ate))), t = k * 2.39996; return [Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)] as const; });

    const curto = calota(0.158, 0.55, 0.36, 0.014), curtos = ['degrade', 'lado', 'topete', 'cascao', 'moicano', 'cacheado', 'presos', 'coque'];
    for (const c of curtos) por(c, curto, this.raspado);
    por('degrade', calota(0.17, 0.33, 0.1, 0.022), this.cabelo);
    por('lado', junto(calota(0.167, 0.34, 0.12, 0.022), bola(0.03, 0.135, -0.055, 0.1, 1.15, 0.5, 0.95, 0.35)), this.cabelo);
    por('topete', junto(calota(0.167, 0.34, 0.12, 0.022), bola(0, 0.165, -0.07, 0.1, 1.05, 0.72, 0.85, 0.5), bola(0, 0.15, 0.02, 0.1, 1.05, 0.55, 1)), this.cabelo);
    por('cascao', bola(0, 0.115, -0.085, 0.085, 1.15, 0.6, 0.8, 0.75), this.cabelo);
    por('moicano', junto(...Array.from({ length: 8 }, (_, k) => { const t = -0.95 + k * 0.38; return bola(0, 0.02 + Math.cos(t) * 0.17, Math.sin(t) * 0.165, 0.056, 0.62, 1.25, 1, t); })), this.cabelo);
    por('cacheado', junto(...alto(30, 1.28).map(([x, y, z], k) => bola(x * 0.155, 0.03 + y * 0.16, z * 0.155 + 0.012, k % 3 ? 0.044 : 0.052))), this.cabelo);
    por('black', junto(bola(0, 0.085, 0.045, 0.196, 1.02, 0.88, 0.98), ...alto(46, 2.25).filter(([, y, z]) => !(z < -0.45 && y < 0.25)).map(([x, y, z]) => bola(x * 0.182, 0.085 + y * 0.158, 0.045 + z * 0.175, 0.05))), this.cabelo);
    por('trancas', junto(calota(0.16), ...[-0.105, -0.063, -0.021, 0.021, 0.063, 0.105].map((x) => { const r = Math.sqrt(0.165 ** 2 - x * x), g = new THREE.TorusGeometry(r, 0.0125, 6, 20, 2.75); g.rotateY(-Math.PI / 2); g.rotateX(-0.72); g.translate(x, 0.018, 0.012); return g; }), ...[-0.6, -0.3, 0, 0.3, 0.6].map((a) => mecha(a, 0.13, 0.014, 0.1, -0.055))), this.cabelo);
    por('dreads', junto(calota(0.164), ...Array.from({ length: 13 }, (_, k) => mecha((k - 6) * 0.3, k % 2 ? 0.19 : 0.24)), ...Array.from({ length: 9 }, (_, k) => mecha((k - 4) * 0.34, 0.13, 0.02, 0.32, 0.12)), ...alto(9, 0.8).map(([x, y, z]) => bola(x * 0.155, 0.02 + y * 0.165, z * 0.155 + 0.02, 0.032))), this.cabelo);
    por('presos', junto(calota(0.166, 0.4, 0.2, 0.018), ...Array.from({ length: 9 }, (_, k) => { const g = new THREE.CapsuleGeometry(0.018, 0.13, 3, 7), a = k * 0.698; g.translate(0, 0.075, 0); g.rotateZ(Math.cos(a) * 0.62); g.rotateX(0.75 + Math.sin(a) * 0.55); g.translate(0, 0.165, 0.06); return g; })), this.cabelo);
    por('presos', (() => { const g = new THREE.TorusGeometry(0.036, 0.014, 6, 14); g.rotateX(-0.82); g.translate(0, 0.182, 0.078); return g; })(), ouro);
    por('coque', junto(calota(0.166, 0.42, 0.26, 0.018), bola(0, 0.175, 0.085, 0.062), bola(0, 0.15, 0.07, 0.045)), this.cabelo);
    por('rabo', junto(calota(0.164), bola(0, 0.085, 0.175, 0.04), bola(0, 0.05, 0.205, 0.044), bola(0, 0, 0.215, 0.043), bola(0, -0.055, 0.212, 0.039), bola(0, -0.105, 0.203, 0.032), bola(0, -0.145, 0.195, 0.022)), this.cabelo);
    por('rabo', (() => { const g = new THREE.TorusGeometry(0.03, 0.012, 6, 14); g.rotateX(0.6); g.translate(0, 0.078, 0.186); return g; })(), mat('#d92b2b'));
    const manto = (altura: number, abre: number, volta: number, onda: number) => { const g = new THREE.CylinderGeometry(0.16, abre, altura, 30, 5, true, -volta / 2, volta), p = g.attributes.position!; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), d = (0.5 - p.getY(k) / altura) * onda * Math.sin(Math.atan2(x, z) * 9), r = Math.hypot(x, z); p.setX(k, x * (1 + d / r)); p.setZ(k, z * (1 + d / r)); } g.computeVertexNormals(); g.translate(0, 0.045 - altura / 2, 0.008); return g; };
    por('mullet', junto(calota(0.166), manto(0.25, 0.172, 2.7, 0.014)), this.cabelo);
    por('longo', junto(calota(0.168), manto(0.36, 0.19, 3.8, 0.012)), this.cabelo);

    // Barbas: pedaços de uma casca um pouco maior que a cabeça.
    const casca = (meio: number, de: number, ate: number, raio = 0.16) => { const g = new THREE.SphereGeometry(raio, 18, 8, Math.PI * 1.5 - meio, meio * 2, Math.PI * de, Math.PI * (ate - de)); g.scale(0.95, 1.08, 1); return g; };
    por('rala', casca(1.35, 0.6, 0.93, 0.156), this.raspado); por('cheia', casca(1.35, 0.6, 0.93, 0.166), this.barba);
    por('cavanhaque', casca(0.42, 0.6, 0.92, 0.163), this.barba); por('queixo', casca(0.26, 0.74, 0.94, 0.166), this.barba); por('bigode', casca(0.5, 0.585, 0.64, 0.164), this.barba);
    por('fina', junto(casca(1.4, 0.78, 0.86, 0.158), casca(0.4, 0.59, 0.615, 0.159)), this.barba);
    por('longa', junto(casca(1.35, 0.6, 0.93, 0.168), bola(0, -0.17, -0.075, 0.1, 0.95, 0.95, 0.68), bola(0, -0.235, -0.085, 0.062, 1, 1, 0.7)), this.barba);
    const par = (f: (x: number) => THREE.BufferGeometry) => mergeGeometries([f(-1), f(1)])!;
    por('argola', par((s) => { const g = new THREE.TorusGeometry(0.023, 0.007, 6, 12); g.rotateY(Math.PI / 2); g.translate(s * 0.162, -0.052, 0.01); return g; }), ouro);
    por('brilhante', par((s) => { const g = new THREE.OctahedronGeometry(0.019); g.translate(s * 0.166, -0.032, 0.01); return g; }), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    por('cruz', par((s) => { const a = new THREE.BoxGeometry(0.009, 0.06, 0.012), b = new THREE.BoxGeometry(0.009, 0.012, 0.036); a.translate(s * 0.164, -0.066, 0.01); b.translate(s * 0.164, -0.057, 0.01); return mergeGeometries([a, b])!; }), ouro);
    // Faixa fechada em cima e embaixo: de costas não aparece o vão entre ela e a cabeça.
    const fita = (alt: number) => { const g = new THREE.LatheGeometry([[0.148, -alt], [0.174, -alt], [0.179, -alt * 0.6], [0.179, alt * 0.6], [0.174, alt], [0.148, alt]].map(([r, y]) => new THREE.Vector2(r, y)), 32); g.rotateX(0.14); g.translate(0, 0.066, 0.004); return g; };
    por('faixa', fita(0.03), branco); por('jesus', fita(0.036), branco); por('tiara', fita(0.013), mat('#16181f'));
    const letra = new THREE.CylinderGeometry(0.1815, 0.1815, 0.058, 40, 1, true); letra.rotateX(0.14); letra.translate(0, 0.066, 0.004);
    por('jesus', letra, new THREE.MeshBasicMaterial({ map: letreiro('100% JESUS') }));
    const pano = new THREE.SphereGeometry(0.18, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.46); pano.rotateX(0.22); pano.translate(0, 0.022, 0.006);
    const ponta = (s: number) => { const g = new THREE.ConeGeometry(0.03, 0.13, 6); g.scale(1, 1, 0.4); g.rotateZ(s * 0.5); g.translate(s * 0.035, -0.03, 0.182); return g; };
    por('bandana', mergeGeometries([pano, ponta(-1), ponta(1)])!, mat('#d92b2b'));

    const torno = (q: [number, number][], achata = 1, seg = 20) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(q.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(q.length * 3).map((v) => v.setX(Math.max(0, v.x))), seg); g.scale(1, 1, achata); g.computeVertexNormals(); return g; };
    // Camisa solta: cai reta por cima do calção, com a barra dobrada para dentro.
    por('fora', torno([[0.186, 0.2], [0.19, 0.1], [0.203, -0.02], [0.213, -0.12], [0.211, -0.135], [0.18, -0.13]], 0.78, 24), this.camisa, this.corpo);
    // Manga comprida: o cotovelo é uma bola só, sem o degrau da manga curta.
    const cima = torno([[0, -0.055], [0.062, -0.03], [0.074, 0.04], [0.068, 0.14], [0.056, 0.25], [0.05, 0.29], [0, 0.335]], 1, 14), baixo = torno([[0, -0.045], [0.049, 0], [0.05, 0.08], [0.043, 0.2], [0.041, 0.262], [0.046, 0.268], [0.046, 0.288], [0, 0.29]], 1, 14);
    const punho = torno([[0.03, 0.195], [0.049, 0.198], [0.052, 0.225], [0.049, 0.252], [0.03, 0.255]], 1, 14);
    this.bracos.forEach((g, k) => { por('comprida', k % 2 ? baixo : cima, this.camisa, g); if (k % 2) por('munhequeira', punho, branco, g); });
    for (const g of [this.cabeca, this.corpo, ...this.bracos]) { g.matrixAutoUpdate = false; g.visible = false; }
  }

  vestir(a: Aparencia | null, camisa = '#ffffff', pele = '#8f5a38', soVolume = false): void {
    this.vestido = !!a;
    if (!a) { this.esconder(); return; }
    const cor = CORES_CABELO[a.cor]![1];
    this.cabelo.color.set(cor); this.barba.color.set(cor); this.raspado.color.set(pele).lerp(COR.set(cor), 0.55); this.camisa.color.set(camisa);
    const usa = new Set<string>([a.corte, a.barba, a.cabeca, a.brinco, a.camisa, a.manga, a.pulso]);
    // A bandana amassa o cabelo alto: por baixo dela fica só o que sai pelos lados.
    const solto = a.cabeca !== 'bandana' || ['black', 'dreads', 'longo', 'mullet', 'rabo', 'trancas'].includes(a.corte);
    for (const [k, x] of this.pecas) x.visible = usa.has(k) && (solto || k !== a.corte) && !(soVolume && ((x as THREE.Mesh).material === this.raspado || ['degrade', 'lado', 'topete', 'cascao'].includes(k)));
    // Faixa por cima do black power precisa dar a volta nele.
    const black = a.corte === 'black', volume = black ? 1.25 : a.corte === 'cacheado' ? 1.13 : a.corte === 'dreads' ? 1.1 : a.corte === 'trancas' ? 1.03 : 1;
    for (const [k, x] of this.pecas) if (k === 'faixa' || k === 'jesus' || k === 'bandana' || k === 'tiara') { const b = black && k === 'bandana'; x.scale.set(b ? 1.38 : volume, b ? 1.53 : 1, b ? 1.38 : volume); x.position.z = black ? 0.03 : 0; }
    // A cabeça do atleta novo é mais estreita e funda que a bola do boneco simples: cada peça encosta nela.
    if (soVolume) for (const [k, x] of this.pecas) { const [l, f] = k === 'faixa' || k === 'jesus' || k === 'tiara' ? [0.865, 0.89] : k === 'argola' || k === 'cruz' || k === 'brilhante' ? [0.9, 1] : [0.89, 0.92], aba = CABECA.has(k); x.scale.set(aba ? x.scale.x * l : l, x.scale.y, aba ? x.scale.z * f : f); }
  }
  esconder(): void { for (const g of [this.cabeca, this.corpo, ...this.bracos]) g.visible = false; }
  posicionar(cabeca: THREE.Matrix4 | null, corpo?: THREE.Matrix4): void {
    if (!this.vestido) return;
    if (cabeca) { this.cabeca.matrix.copy(cabeca); this.cabeca.visible = true; }
    if (corpo) { this.corpo.matrix.copy(corpo); this.corpo.visible = true; }
  }
  /** `k`: lado x 2, mais 1 no antebraço. */
  braco(k: number, m: THREE.Matrix4): void { if (this.vestido) { this.bracos[k]!.matrix.copy(m); this.bracos[k]!.visible = true; } }
}
const COR = new THREE.Color(), CABECA = new Set(['faixa', 'jesus', 'tiara', 'bandana']);

/** Texto na testa e na nuca, porque a câmera do chute fica atrás. */
function letreiro(texto: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 52;
  const x = c.getContext('2d')!;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 52);
  x.fillStyle = '#101a2b'; x.font = "800 46px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const onde of [0, 512, 1024]) x.fillText(texto, onde, 28);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}

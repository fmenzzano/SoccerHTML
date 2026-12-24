import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CORES_CABELO, METAIS, type Aparencia } from '../data/aparencia';

/** Cortes que em campo usam o volume de outro; o que muda é a pintura. */
export const VOLUME_DE: Partial<Record<Aparencia['corte'], Aparencia['corte']>> = { listras: 'degrade', raio: 'degrade', frances: 'crop', ondas: 'baixo', cachodegrade: 'cacheado', undercut: 'topete', emo: 'lado', blackalto: 'blackbaixo', contas: 'trancas', trancamoicano: 'moicano' };
/** Cobrem a cabeça: o cabelo alto some por baixo. */
export const COBRE = new Set<Aparencia['cabeca']>(['bandana', 'touca', 'capacete']);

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
  /** Sem sombra: a cor do brinco fica viva de qualquer lado. */
  private metal = new THREE.MeshBasicMaterial({ color: METAIS.ouro });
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

    const curto = calota(0.158, 0.55, 0.36, 0.014), curtos = ['degrade', 'lado', 'topete', 'cascao', 'moicano', 'cacheado', 'presos', 'coque', 'risco', 'social', 'crop', 'espetado', 'samurai', 'flattop', 'twists', 'militar'];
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
    por('rabo', junto(calota(0.164), bola(0, -0.03, 0.175, 0.036), bola(0, -0.07, 0.192, 0.036), bola(0, -0.115, 0.196, 0.033), bola(0, -0.16, 0.192, 0.028), bola(0, -0.2, 0.186, 0.02)), this.cabelo);
    por('rabo', (() => { const g = new THREE.TorusGeometry(0.027, 0.011, 6, 14); g.rotateX(0.5); g.translate(0, -0.042, 0.18); return g; })(), mat('#16181f'));
    const manto = (altura: number, abre: number, volta: number, onda: number) => { const g = new THREE.CylinderGeometry(0.16, abre, altura, 30, 5, true, -volta / 2, volta), p = g.attributes.position!; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), d = (0.5 - p.getY(k) / altura) * onda * Math.sin(Math.atan2(x, z) * 9), r = Math.hypot(x, z); p.setX(k, x * (1 + d / r)); p.setZ(k, z * (1 + d / r)); } g.computeVertexNormals(); g.translate(0, 0.045 - altura / 2, 0.008); return g; };
    por('mullet', junto(calota(0.166), manto(0.25, 0.172, 2.7, 0.014)), this.cabelo);
    por('longo', junto(calota(0.168), manto(0.36, 0.19, 3.8, 0.012)), this.cabelo);

    // Curtos e médios.
    por('risco', calota(0.17, 0.33, 0.1, 0.022), this.cabelo);
    por('social', junto(calota(0.166, 0.36, 0.12, 0.02), bola(0.02, 0.125, -0.06, 0.098, 1.15, 0.42, 0.9, 0.35)), this.cabelo);
    por('crop', junto(calota(0.168, 0.36, 0.02, 0.018), ...[-0.075, -0.045, -0.015, 0.015, 0.045, 0.075].map((x) => bola(x, 0.082, -0.148 + Math.abs(x) * 0.35, 0.026, 0.8, 1.2, 0.6))), this.cabelo);
    const espinho = (x: number, y: number, z: number, r: number, alt: number) => { const g = new THREE.ConeGeometry(r, alt, 7); g.translate(0, 0.15 + alt / 2 - 0.02, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize())); g.translate(0, 0.012, 0.01); return g; };
    por('espetado', junto(calota(0.166, 0.36, 0.1, 0.02), ...alto(22, 1.05).map(([x, y, z]) => espinho(x, y + 0.25, z - 0.12, 0.034, 0.085))), this.cabelo);
    por('tras', junto(calota(0.17, 0.5, 0.42, 0.018), ...[-0.09, -0.045, 0, 0.045, 0.09].map((x) => { const g = new THREE.TorusGeometry(Math.sqrt(0.172 ** 2 - x * x), 0.017, 6, 18, 2.5); g.rotateY(-Math.PI / 2); g.rotateX(-0.62); g.translate(x, 0.024, 0.012); return g; })), this.cabelo);
    // Duas abas que caem da risca no meio.
    const aba = (s: number, comp: number, z = -0.1) => bola(s * 0.108, 0.06 - comp / 2, z, 0.05, 0.62, comp / 0.07, 0.95, 0.12);
    por('meio', junto(calota(0.168, 0.5, 0.34, 0.02), bola(-0.055, 0.14, -0.02, 0.085, 1, 0.42, 1, 0.3), bola(0.055, 0.14, -0.02, 0.085, 1, 0.42, 1, 0.3), aba(-1, 0.075), aba(1, 0.075)), this.cabelo);
    por('surfista', junto(calota(0.17), manto(0.2, 0.178, 3.5, 0.016), bola(0.025, 0.14, -0.02, 0.095, 1.1, 0.42, 1, 0.3), aba(-1, 0.09, -0.085), aba(1, 0.09, -0.085)), this.cabelo);
    // Longos.
    por('liso', junto(calota(0.168), manto(0.42, 0.18, 4, 0.006), aba(-1, 0.12, -0.075), aba(1, 0.12, -0.075)), this.cabelo);
    por('meiopreso', junto(calota(0.166), manto(0.38, 0.182, 3.6, 0.008), bola(0, 0.155, 0.115, 0.05), bola(0, 0.125, 0.11, 0.036)), this.cabelo);
    por('juba', junto(...alto(26, 1.3).map(([x, y, z], k) => bola(x * 0.156, 0.03 + y * 0.16, z * 0.156 + 0.012, k % 3 ? 0.045 : 0.053)), manto(0.24, 0.17, 3.9, 0.01), ...Array.from({ length: 33 }, (_, k) => { const f = Math.floor(k / 11), g = ((k % 11) - 5) * 0.37 + (f % 2) * 0.12, r = 0.168 + f * 0.012; return bola(Math.sin(g) * r, 0.02 - f * 0.085, Math.cos(g) * r + 0.01, 0.05); })), this.cabelo);
    por('samurai', junto(calota(0.166, 0.42, 0.2, 0.018), bola(0, 0.195, 0.05, 0.03, 1, 1.5, 1), bola(0, 0.235, 0.075, 0.034, 1, 1.1, 1.2), bola(0, 0.225, 0.115, 0.022, 1, 1, 1.4)), this.cabelo);
    por('samurai', (() => { const g = new THREE.TorusGeometry(0.03, 0.012, 6, 14); g.rotateX(Math.PI / 2 + 0.25); g.translate(0, 0.178, 0.045); return g; })(), mat('#d92b2b'));
    // Afros.
    por('blackbaixo', junto(calota(0.176, 0.56, 0.36, 0.022), ...alto(40, 1.45).filter(([, y, z]) => !(z < -0.55 && y < 0.45)).map(([x, y, z]) => bola(x * 0.16, 0.03 + y * 0.158, z * 0.16 + 0.014, 0.027))), this.cabelo);
    por('flattop', (() => { const g = new THREE.CylinderGeometry(0.152, 0.146, 0.16, 26, 3); g.scale(0.98, 1, 1); g.translate(0, 0.15, 0.012); return g; })(), this.cabelo);
    por('twists', junto(calota(0.166, 0.4, 0.12, 0.018), ...alto(30, 1.12).map(([x, y, z]) => { const g = new THREE.CapsuleGeometry(0.0165, 0.045, 3, 7); g.translate(0, 0.182, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y + 0.1, z).normalize())); g.translate(0, 0.012, 0.01); return g; })), this.cabelo);
    const trilho = (x: number, onda: number) => { const r = Math.sqrt(0.168 ** 2 - x * x), q = Array.from({ length: 15 }, (_, k) => { const t = -0.95 + k * 0.2; return new THREE.Vector3(x + (k % 2 ? onda : -onda), 0.018 + Math.cos(t) * r, 0.012 + Math.sin(t) * r); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 40, 0.0115, 6); };
    const TRILHOS = [-0.11, -0.066, -0.022, 0.022, 0.066, 0.11];
    por('nago', junto(calota(0.159), ...TRILHOS.map((x) => trilho(x, 0.009))), this.cabelo);
    por('trancao', junto(calota(0.16), ...TRILHOS.map((x) => trilho(x, 0)), ...Array.from({ length: 9 }, (_, k) => mecha((k - 4) * 0.36, 0.34, 0.0165, 0.1))), this.cabelo);
    // Contas coloridas na ponta de cada trança.
    ['#ffc91f', '#ff3b30', '#ffffff', '#2f8bff', '#ffc91f'].forEach((cor, i) => por('contas', junto(...[0, 1].map((n) => { const g = new THREE.SphereGeometry(0.021, 10, 8); g.translate(0, -0.165 + n * 0.036, 0.172); g.rotateY((i - 2) * 0.3); return g; })), mat(cor)));
    por('trancao', junto(...Array.from({ length: 9 }, (_, k) => { const g = new THREE.CylinderGeometry(0.021, 0.021, 0.022, 8); g.rotateX(0.1); g.translate(0, 0.045 - 0.32, 0.186); g.rotateY((k - 4) * 0.36); return g; })), ouro);
    por('rasta', junto(calota(0.166), ...Array.from({ length: 15 }, (_, k) => mecha((k - 7) * 0.27, k % 2 ? 0.36 : 0.43, 0.022, 0.12)), ...Array.from({ length: 10 }, (_, k) => mecha((k - 4.5) * 0.33, 0.2, 0.021, 0.3, 0.12))), this.cabelo);
    por('rasta', (() => { const g = new THREE.TorusGeometry(0.168, 0.016, 8, 34); g.rotateX(Math.PI / 2 + 0.16); g.translate(0, 0.076, 0.006); return g; })(), mat('#d92b2b'));

    // Barbas: pedaços de uma casca um pouco maior que a cabeça.
    const casca = (meio: number, de: number, ate: number, raio = 0.16) => { const g = new THREE.SphereGeometry(raio, 18, 8, Math.PI * 1.5 - meio, meio * 2, Math.PI * de, Math.PI * (ate - de)); g.scale(0.95, 1.08, 1); return g; };
    por('rala', casca(1.35, 0.6, 0.93, 0.156), this.raspado); por('cheia', casca(1.35, 0.6, 0.93, 0.166), this.barba);
    por('cavanhaque', casca(0.42, 0.6, 0.92, 0.163), this.barba); por('queixo', casca(0.26, 0.74, 0.94, 0.166), this.barba); por('bigode', casca(0.5, 0.585, 0.64, 0.164), this.barba);
    por('fina', junto(casca(1.4, 0.78, 0.86, 0.158), casca(0.4, 0.59, 0.615, 0.159)), this.barba);
    por('longa', junto(casca(1.35, 0.6, 0.93, 0.168), bola(0, -0.17, -0.075, 0.1, 0.95, 0.95, 0.68), bola(0, -0.235, -0.085, 0.062, 1, 1, 0.7)), this.barba);
    por('curta', casca(1.35, 0.6, 0.93, 0.159), this.barba); por('costeleta', junto(...[-1, 1].map((x) => { const g = casca(0.24, 0.52, 0.74, 0.163); g.rotateY(x * 1.2); return g; })), this.barba);
    por('cavafino', casca(0.36, 0.6, 0.9, 0.158), this.barba); por('ancora', junto(casca(0.42, 0.585, 0.625, 0.161), casca(0.75, 0.82, 0.92, 0.161)), this.barba);
    const base = casca(1.35, 0.6, 0.93, 0.168);
    por('media', junto(base, bola(0, -0.155, -0.075, 0.098, 1, 0.72, 0.7)), this.barba);
    por('quadrada', junto(base, (() => { const g = new THREE.CylinderGeometry(0.105, 0.1, 0.12, 18, 2); g.scale(1, 1, 0.66); g.translate(0, -0.185, -0.075); return g; })()), this.barba);
    por('cavalongo', junto(bola(0, -0.15, -0.108, 0.05, 1, 1, 0.75), bola(0, -0.195, -0.112, 0.04, 1, 1.1, 0.75), bola(0, -0.24, -0.112, 0.026, 1, 1.4, 0.8)), this.barba);
    por('bigodao', junto(...[-1, 1].flatMap((x) => [bola(x * 0.024, -0.062, -0.152, 0.021, 1.3, 0.75, 0.7), bola(x * 0.054, -0.068, -0.141, 0.018, 1.3, 0.75, 0.8), bola(x * 0.08, -0.058, -0.122, 0.0135, 1.1, 1, 0.9)])), this.barba);
    por('viking', junto(base, bola(0, -0.16, -0.078, 0.085, 1, 0.85, 0.7), bola(0, -0.215, -0.088, 0.045), bola(0, -0.258, -0.092, 0.036), bola(0, -0.298, -0.094, 0.026, 1, 1.4, 1)), this.barba);
    por('viking', junto(...[-0.232, -0.276].map((y) => { const g = new THREE.TorusGeometry(0.036, 0.01, 6, 14); g.rotateX(Math.PI / 2); g.translate(0, y, -0.09); return g; })), ouro);
    const par = (f: (x: number) => THREE.BufferGeometry) => mergeGeometries([f(-1), f(1)])!;
    // Maiores que na vida real: precisam aparecer com a câmera longe.
    const anel = (r: number, l: number) => par((s) => { const g = new THREE.TorusGeometry(r, l, 8, 18); g.rotateY(Math.PI / 2 - s * 0.5); g.translate(s * 0.168, -0.03 - r, 0.004); return g; });
    por('ponto', par((s) => { const g = new THREE.SphereGeometry(0.0175, 10, 8); g.translate(s * 0.166, -0.034, 0.004); return g; }), this.metal);
    por('argola', anel(0.026, 0.0095), this.metal); por('argolao', anel(0.042, 0.011), this.metal);
    por('brilhante', par((s) => { const g = new THREE.OctahedronGeometry(0.023); g.translate(s * 0.168, -0.034, 0.004); return g; }), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    por('brilhante', par((s) => { const g = new THREE.TorusGeometry(0.0215, 0.006, 6, 14); g.rotateY(Math.PI / 2); g.translate(s * 0.166, -0.034, 0.004); return g; }), this.metal);
    por('duplo', par((s) => { const g = new THREE.SphereGeometry(0.0165, 10, 8), h = new THREE.SphereGeometry(0.0145, 10, 8); g.translate(s * 0.166, -0.036, 0.004); h.translate(s * 0.168, 0.004, 0.02); return mergeGeometries([g, h])!; }), this.metal);
    por('pena', par((s) => { const g = new THREE.SphereGeometry(0.02, 10, 10); g.scale(0.45, 2.1, 1); g.translate(s * 0.168, -0.078, 0.004); return g; }), this.metal);
    por('cruz', par((s) => { const a = new THREE.BoxGeometry(0.014, 0.078, 0.017), b = new THREE.BoxGeometry(0.014, 0.017, 0.05); a.translate(s * 0.167, -0.074, 0.004); b.translate(s * 0.167, -0.062, 0.004); return mergeGeometries([a, b])!; }), this.metal);
    // Faixa fechada em cima e embaixo: de costas não aparece o vão entre ela e a cabeça.
    const fita = (alt: number) => { const g = new THREE.LatheGeometry([[0.148, -alt], [0.174, -alt], [0.179, -alt * 0.6], [0.179, alt * 0.6], [0.174, alt], [0.148, alt]].map(([r, y]) => new THREE.Vector2(r, y)), 32); g.rotateX(0.14); g.translate(0, 0.066, 0.004); return g; };
    por('faixa', fita(0.03), branco); por('jesus', fita(0.036), branco); por('preta', fita(0.03), mat('#23262f')); por('neon', fita(0.03), mat('#c6ff2e')); por('tiara', fita(0.013), mat('#16181f'));
    const letra = new THREE.CylinderGeometry(0.1815, 0.1815, 0.058, 40, 1, true); letra.rotateX(0.14); letra.translate(0, 0.066, 0.004);
    por('jesus', letra, new THREE.MeshBasicMaterial({ map: letreiro('100% JESUS') }));
    const pano = new THREE.SphereGeometry(0.18, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.46); pano.rotateX(0.22); pano.translate(0, 0.022, 0.006);
    const ponta = (s: number) => { const g = new THREE.ConeGeometry(0.03, 0.13, 6); g.scale(1, 1, 0.4); g.rotateZ(s * 0.5); g.translate(s * 0.035, -0.03, 0.182); return g; };
    por('bandana', mergeGeometries([pano, ponta(-1), ponta(1)])!, mat('#d92b2b'));
    // Gorro com barra e pompom; capacete com a tira do queixo.
    por('touca', pano.clone(), mat('#1f4fb5')); por('touca', fita(0.032), mat('#ffc91f'));
    const pompom = new THREE.SphereGeometry(0.04, 12, 10); pompom.translate(0, 0.215, 0.05); por('touca', pompom, mat('#ffc91f'));
    por('capacete', pano.clone(), mat('#23262f')); por('capacete', (() => { const g = new THREE.TorusGeometry(0.172, 0.009, 6, 30, Math.PI); g.rotateZ(Math.PI); g.rotateX(0.16); g.translate(0, 0.02, -0.012); return g; })(), mat('#101a2b'));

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
    this.cabelo.color.set(cor); this.barba.color.set(cor); this.raspado.color.set(pele).lerp(COR.set(cor), 0.55); this.camisa.color.set(camisa); this.metal.color.set(METAIS[a.metal]);
    const alto = a.corte === 'blackalto', contas = a.corte === 'contas';
    a = { ...a, corte: VOLUME_DE[a.corte] ?? a.corte, pulso: a.pulso === 'escura' || a.pulso === 'fitas' ? 'munhequeira' : a.pulso };
    const usa = new Set<string>([a.corte, a.barba, a.cabeca, a.brinco, a.camisa, a.manga, a.pulso]);
    // A bandana amassa o cabelo alto: por baixo dela fica só o que sai pelos lados.
    const solto = !COBRE.has(a.cabeca) || ['black', 'dreads', 'longo', 'mullet', 'rabo', 'trancas', 'liso', 'juba', 'surfista', 'meiopreso', 'trancao', 'rasta', 'nago'].includes(a.corte);
    for (const [k, x] of this.pecas) x.visible = usa.has(k) && (solto || k !== a.corte) && !(soVolume && ((x as THREE.Mesh).material === this.raspado || ['degrade', 'lado', 'topete', 'cascao', 'risco', 'social'].includes(k)));
    // Faixa por cima do black power precisa dar a volta nele.
    const black = a.corte === 'black', volume = black ? 1.25 : a.corte === 'cacheado' || a.corte === 'juba' ? 1.13 : a.corte === 'dreads' || a.corte === 'rasta' || a.corte === 'twists' ? 1.1 : a.corte === 'blackbaixo' || a.corte === 'espetado' ? 1.08 : a.corte === 'trancas' ? 1.03 : 1;
    for (const [k, x] of this.pecas) if (CABECA.has(k)) { const b = black && COBRE.has(k as Aparencia['cabeca']); x.scale.set(b ? 1.38 : volume, b ? 1.53 : 1, b ? 1.38 : volume); x.position.z = black ? 0.03 : 0; }
    // A cabeça do atleta novo é mais estreita e funda que a bola do boneco simples: cada peça encosta nela.
    for (const [k, x] of this.pecas) { if (k === 'blackbaixo') x.scale.y = alto ? 1.5 : 1; if (k === 'contas') x.visible = contas; }
    if (soVolume) for (const [k, x] of this.pecas) { const [l, f] = CABECA.has(k) && !COBRE.has(k as Aparencia['cabeca']) ? [0.865, 0.89] : k === 'argola' || k === 'argolao' || k === 'ponto' || k === 'cruz' || k === 'brilhante' || k === 'duplo' || k === 'pena' ? [0.9, 1] : [0.89, 0.92], aba = CABECA.has(k); x.scale.set(aba ? x.scale.x * l : l, x.scale.y, aba ? x.scale.z * f : f); }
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
const COR = new THREE.Color(), CABECA = new Set(['faixa', 'jesus', 'tiara', 'bandana', 'preta', 'neon', 'touca', 'capacete']);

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

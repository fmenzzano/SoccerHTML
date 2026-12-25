import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Aparencia } from '../data/aparencia';
import { Enfeites } from './enfeites';

/**
 * Atletas articulados por código. Cada parte do corpo é uma malha instanciada:
 * o elenco inteiro custa o mesmo número de draw calls que um atleta só.
 */
export interface Pose {
  pelve: THREE.Vector3; peito: THREE.Vector3; cabeca: THREE.Vector3;
  maoE: THREE.Vector3; maoD: THREE.Vector3;
  peE: THREE.Vector3; peD: THREE.Vector3;
  /** Para onde o corpo olha, no mundo. */
  frente: THREE.Vector3;
  /** O que o corpo está fazendo. O atleta novo toca o movimento gravado em vez de ligar os pontos. */
  gesto: Gesto | null;
}
/** `t`: segundos; no chute, 0 é o contato com a bola. `y`: altura do salto. */
export interface Gesto { tipo: 'parado' | 'corrida' | 'chute' | 'corte' | 'comemora' | 'lamento'; x: number; z: number; giro: number; t: number; y?: number; canhoto?: boolean; lado?: number; /** As duas mãos seguram algo neste ponto do campo. */ ergue?: { x: number; y: number; z: number; giro: number }; inclina?: number; /** Barreira: mãos na frente do corpo. */ maos?: boolean; olha?: { x: number; y: number; z: number };
  /** Pé por cima da bola: `k` de 0 a 1 passa um pé e depois o outro, fechando para `lado`. */ pedala?: { k: number; lado: number; bola: { x: number; y: number; z: number } }; /** Quanto o tronco dobra para a frente (negativo) ou para trás. */ dobra?: number; /** Pés da carretilha: `k` da finta inteira, `p` até quando a bola fica no pé, `pe` 1 destro. */ carretilha?: { k: number; p: number; dupla: boolean; pe: number; bola: { x: number; y: number; z: number } }; /** Pé de apoio da finta encostado na bola. */ toca?: { k: number; bola: { x: number; y: number; z: number } } }
export interface Visual {
  camisa: string; calcao: string; meiao: string; pele: string; cabelo: string; chuteira: string; sola?: string; luva?: string;
  /** 0 baixo, 1 black, 2 moicano, -1 sem cabelo ou com corte especial. */
  corte: number;
}

export function novaPose(): Pose {
  const v = () => new THREE.Vector3();
  return { pelve: v(), peito: v(), cabeca: v(), maoE: v(), maoD: v(), peE: v(), peD: v(), frente: new THREE.Vector3(0, 0, -1), gesto: null };
}

const COXA = 0.46, CANELA = 0.45, BRACO = 0.29, ANTE = 0.28;
const OMBRO = 0.215, QUADRIL = 0.105;

export function gradienteToon(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array([120, 176, 226, 255]), 4, 1, THREE.RedFormat);
  t.needsUpdate = true;
  return t;
}

function torno(pontos: [number, number][], achata: number, seg = 18): THREE.BufferGeometry {
  const curva = new THREE.SplineCurve(pontos.map(([r, y]) => new THREE.Vector2(r, y)));
  const g = new THREE.LatheGeometry(curva.getPoints(pontos.length * 2).map((q) => q.setX(Math.max(0, q.x))), seg);
  g.scale(1, 1, achata);
  g.computeVertexNormals();
  return g;
}

type Parte = 'tronco' | 'quadril' | 'perna' | 'coxa' | 'canela' | 'pe' | 'manga' | 'braco' | 'ante' | 'mao' | 'cabeca' | 'cabelo0' | 'cabelo1' | 'cabelo2' | 'olhos';

function geometrias(): Record<Parte, THREE.BufferGeometry> {
  const cab0 = new THREE.SphereGeometry(0.163, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
  cab0.rotateX(0.38); cab0.translate(0, 0.02, 0.012);
  const cab1 = new THREE.IcosahedronGeometry(0.2, 2); cab1.scale(1.02, 0.82, 0.98); cab1.translate(0, 0.085, 0.045);
  const cab2 = new THREE.SphereGeometry(0.1, 10, 8); cab2.scale(0.55, 1, 1.75); cab2.translate(0, 0.12, 0.03);
  const olho = (x: number) => { const o = new THREE.SphereGeometry(0.019, 8, 6); o.scale(0.8, 1.25, 0.5); o.translate(x, 0.0, -0.146); return o; };
  // Sorriso e sobrancelhas: de frente, na comemoração, o rosto precisa de expressão.
  const boca = new THREE.TorusGeometry(0.038, 0.0065, 5, 10, Math.PI * 0.72); boca.rotateZ(Math.PI * 1.14); boca.translate(0, -0.038, -0.148);
  const sobra = (x: number) => { const o = new THREE.SphereGeometry(0.02, 8, 5); o.scale(1.35, 0.32, 0.5); o.rotateZ(x * 3); o.translate(x, 0.042, -0.141); return o; };
  const pe = new THREE.SphereGeometry(0.075, 12, 8); pe.scale(0.82, 0.72, 1.95); pe.translate(0, -0.015, -0.065);
  const cabeca = new THREE.SphereGeometry(0.153, 18, 14); cabeca.scale(0.95, 1.08, 1);
  const pescoco = new THREE.CylinderGeometry(0.058, 0.066, 0.16, 10); pescoco.translate(0, -0.18, 0.015);
  const orelha = (x: number) => { const o = new THREE.SphereGeometry(0.032, 8, 6); o.scale(0.5, 1, 0.8); o.translate(x, 0, 0.01); return o; };
  return {
    tronco: torno([[0, -0.05], [0.135, -0.045], [0.158, 0.03], [0.181, 0.13], [0.2, 0.32], [0.212, 0.42], [0.2, 0.495], [0.155, 0.545], [0.082, 0.58], [0, 0.585]], 0.66, 22),
    quadril: torno([[0, -0.1], [0.12, -0.1], [0.174, -0.05], [0.183, 0.05], [0.16, 0.09], [0, 0.09]], 0.72),
    perna: torno([[0, 0], [0.096, 0], [0.108, 0.1], [0.115, 0.2], [0.12, 0.275], [0.112, 0.28], [0.09, 0.268], [0, 0.262]], 1, 16),
    coxa: torno([[0, 0], [0.085, 0.02], [0.086, 0.18], [0.07, 0.36], [0.062, COXA], [0, COXA + 0.05]], 1, 12),
    canela: torno([[0, -0.03], [0.062, 0], [0.074, 0.12], [0.064, 0.26], [0.047, CANELA], [0, CANELA + 0.02]], 1, 12),
    pe,
    manga: torno([[0, -0.05], [0.066, -0.02], [0.076, 0.05], [0.077, 0.17], [0.074, 0.182], [0.05, 0.18], [0, 0.178]], 1, 14),
    braco: torno([[0, 0.12], [0.05, 0.14], [0.051, 0.2], [0.045, BRACO], [0, BRACO + 0.045]], 1, 12),
    ante: torno([[0, -0.02], [0.046, 0], [0.047, 0.09], [0.034, ANTE], [0, ANTE + 0.01]], 1, 8),
    mao: new THREE.SphereGeometry(0.056, 10, 8),
    cabeca: mergeGeometries([cabeca, pescoco, orelha(-0.146), orelha(0.146)])!,
    cabelo0: cab0, cabelo1: cab1, cabelo2: cab2,
    olhos: mergeGeometries([olho(-0.055), olho(0.055), sobra(-0.055), sobra(0.055), boca])!,
  };
}

const DUPLAS: ReadonlySet<Parte> = new Set(['perna', 'coxa', 'canela', 'pe', 'manga', 'braco', 'ante', 'mao']);
const NULA = new THREE.Matrix4().makeScale(0, 0, 0);
const COR = new THREE.Color();

export class Elenco {
  readonly grupo = new THREE.Group();
  private malhas = {} as Record<Parte, THREE.InstancedMesh>;
  private cortes: number[];
  private luva: boolean[];
  /** O seu jogador de manga comprida usa as peças dos enfeites. */
  private comprida = false;
  private numeros: THREE.Mesh[] = [];
  private texturas: THREE.CanvasTexture[] = [];
  private mat: THREE.MeshToonMaterial;
  private enfeites: Enfeites;

  constructor(readonly max: number) {
    const degrade = gradienteToon();
    this.mat = new THREE.MeshToonMaterial({ gradientMap: degrade });
    this.enfeites = new Enfeites(degrade); this.grupo.add(this.enfeites.cabeca, this.enfeites.corpo, ...this.enfeites.bracos);
    const geo = geometrias();
    for (const nome of Object.keys(geo) as Parte[]) {
      const m = new THREE.InstancedMesh(geo[nome], this.mat, DUPLAS.has(nome) ? max * 2 : max);
      m.frustumCulled = false;
      m.castShadow = nome !== 'olhos';
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < m.count; i++) { m.setMatrixAt(i, NULA); m.setColorAt(i, COR.set('#fff')); }
      this.malhas[nome] = m;
      this.grupo.add(m);
    }
    this.cortes = new Array<number>(max).fill(0);
    this.luva = new Array<boolean>(max).fill(false);
    // Número curvo, acompanhando o tronco.
    const g = new THREE.CylinderGeometry(0.216, 0.2, 0.25, 12, 1, true, -0.62, 1.24);
    g.scale(1, 1, 0.68);
    for (let i = 0; i < max; i++) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3 }));
      m.matrixAutoUpdate = false;
      m.frustumCulled = false;
      m.visible = false;
      this.numeros.push(m); this.texturas.push(t);
      this.grupo.add(m);
    }
  }

  vestir(i: number, v: Visual, numero: number, corNumero: string, enfeite: Aparencia | null = null): void {
    if (i === 0) { this.enfeites.vestir(enfeite, v.camisa, v.pele); this.comprida = enfeite?.manga === 'comprida'; }
    const pinta = (p: Parte, cor: string) => {
      const m = this.malhas[p];
      COR.set(cor);
      if (DUPLAS.has(p)) { m.setColorAt(i * 2, COR); m.setColorAt(i * 2 + 1, COR); } else m.setColorAt(i, COR);
      m.instanceColor!.needsUpdate = true;
    };
    pinta('tronco', v.camisa); pinta('manga', v.camisa);
    pinta('quadril', v.calcao); pinta('perna', v.calcao);
    pinta('coxa', v.pele); pinta('canela', v.meiao); pinta('pe', v.chuteira);
    pinta('braco', v.luva ? v.camisa : v.pele); pinta('ante', v.luva ? v.camisa : v.pele); pinta('mao', v.luva ?? (enfeite?.pulso === 'luvas' ? '#23262f' : v.pele));
    pinta('cabeca', v.pele); pinta('olhos', '#15171c');
    pinta('cabelo0', v.cabelo); pinta('cabelo1', v.cabelo); pinta('cabelo2', v.cabelo);
    this.cortes[i] = v.corte;
    this.luva[i] = !!v.luva;
    const t = this.texturas[i]!;
    const x = (t.image as HTMLCanvasElement).getContext('2d')!;
    x.clearRect(0, 0, 128, 128);
    x.fillStyle = corNumero;
    x.font = "800 118px 'Barlow Condensed', 'Arial Narrow', sans-serif";
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(numero), 64, 70);
    t.needsUpdate = true;
  }

  /** Copia a aparência de `de` para `para` (o companheiro vira quem chuta). */
  trocar(para: number, de: number): void {
    if (para === 0) { this.enfeites.vestir(null); this.comprida = false; }
    for (const nome of Object.keys(this.malhas) as Parte[]) {
      const m = this.malhas[nome], n = DUPLAS.has(nome) ? 2 : 1;
      for (let l = 0; l < n; l++) { m.getColorAt(de * n + l, COR); m.setColorAt(para * n + l, COR); }
      m.instanceColor!.needsUpdate = true;
    }
    this.cortes[para] = this.cortes[de]!;
    const a = this.texturas[para]!, b = this.texturas[de]!;
    const x = (a.image as HTMLCanvasElement).getContext('2d')!;
    x.clearRect(0, 0, 128, 128); x.drawImage(b.image as HTMLCanvasElement, 0, 0);
    a.needsUpdate = true;
  }

  esconder(i: number): void {
    if (i === 0) this.enfeites.esconder();
    for (const p of Object.keys(this.malhas) as Parte[]) {
      const m = this.malhas[p];
      if (DUPLAS.has(p)) { m.setMatrixAt(i * 2, NULA); m.setMatrixAt(i * 2 + 1, NULA); } else m.setMatrixAt(i, NULA);
      m.instanceMatrix.needsUpdate = true;
    }
    this.numeros[i]!.visible = false;
  }

  /** `numeroNasCostas` falso põe o número no peito. */
  desenhar(i: number, p: Pose, numeroNasCostas = true): void {
    const M = this.malhas;
    A.subVectors(p.peito, p.pelve).normalize();
    // Base do corpo: cima, frente e direita.
    F.copy(p.frente).addScaledVector(A, -p.frente.dot(A));
    if (F.lengthSq() < 1e-4) F.set(0, 0, -1);
    F.normalize();
    D.crossVectors(F, A).normalize();

    base(m1, p.pelve, A, F, 1); M.tronco.setMatrixAt(i, m1); M.quadril.setMatrixAt(i, m1);
    if (i === 0) this.enfeites.posicionar(null, m1);
    const n = this.numeros[i]!;
    n.visible = true;
    const s = numeroNasCostas ? -1 : 1;
    FN.copy(F).multiplyScalar(-s);
    base(n.matrix, P.copy(p.pelve).addScaledVector(A, 0.33).addScaledVector(F, s * 0.006), A, FN, 1);

    // Cabeça olha para a frente mesmo com o corpo inclinado.
    U.set(0, 1, 0).lerp(A, 0.65).normalize();
    G.copy(p.frente).addScaledVector(U, -p.frente.dot(U)).normalize();
    base(m1, p.cabeca, U, G, 1);
    M.cabeca.setMatrixAt(i, m1); M.olhos.setMatrixAt(i, m1);
    if (i === 0) this.enfeites.posicionar(m1);
    const c = this.cortes[i];
    M.cabelo0.setMatrixAt(i, c === 0 ? m1 : NULA);
    M.cabelo1.setMatrixAt(i, c === 1 ? m1 : NULA);
    M.cabelo2.setMatrixAt(i, c === 2 ? m1 : NULA);

    for (let l = 0; l < 2; l++) {
      const sinal = l ? 1 : -1, k = i * 2 + l;
      // Perna
      P.copy(p.pelve).addScaledVector(D, sinal * QUADRIL).addScaledVector(A, -0.04);
      Q.copy(l ? p.peD : p.peE);
      polo.copy(F).addScaledVector(D, sinal * 0.18);
      junta(P, Q, COXA, CANELA, polo, J);
      seg(m1, P, J, COXA); M.coxa.setMatrixAt(k, m1); M.perna.setMatrixAt(k, m1);
      seg(m1, J, Q, CANELA); M.canela.setMatrixAt(k, m1);
      U.subVectors(J, Q).normalize().lerp(CIMA, Q.y < 0.16 ? 0.9 : 0.2).normalize();
      G.copy(F).addScaledVector(U, -F.dot(U));
      if (G.lengthSq() < 1e-4) G.copy(CIMA);
      base(m1, Q, U, G.normalize(), 1); M.pe.setMatrixAt(k, m1);
      // Braço
      P.copy(p.peito).addScaledVector(D, sinal * OMBRO).addScaledVector(A, 0.02);
      Q.copy(l ? p.maoD : p.maoE);
      polo.copy(F).multiplyScalar(-0.7).addScaledVector(D, sinal * 0.8).addScaledVector(A, -0.6);
      junta(P, Q, BRACO, ANTE, polo, J);
      const solta = i === 0 && this.comprida;
      seg(m1, P, J, BRACO); M.manga.setMatrixAt(k, solta ? NULA : m1); M.braco.setMatrixAt(k, solta ? NULA : m1); if (i === 0) this.enfeites.braco(l * 2, m1);
      seg(m1, J, Q, ANTE); M.ante.setMatrixAt(k, solta ? NULA : m1); if (i === 0) this.enfeites.braco(l * 2 + 1, m1);
      base(m1, Q, A, F, this.luva[i] ? 1.75 : 1.05); M.mao.setMatrixAt(k, m1);
    }
    for (const nome of PARTES) M[nome].instanceMatrix.needsUpdate = true;
  }
}

const PARTES: Parte[] = ['tronco', 'quadril', 'perna', 'coxa', 'canela', 'pe', 'manga', 'braco', 'ante', 'mao', 'cabeca', 'cabelo0', 'cabelo1', 'cabelo2', 'olhos'];
const CIMA = new THREE.Vector3(0, 1, 0);
const A = new THREE.Vector3(), F = new THREE.Vector3(), D = new THREE.Vector3(), U = new THREE.Vector3(), G = new THREE.Vector3(), FN = new THREE.Vector3();
const P = new THREE.Vector3(), Q = new THREE.Vector3(), J = new THREE.Vector3(), polo = new THREE.Vector3();
const X = new THREE.Vector3(), Z = new THREE.Vector3(), Y = new THREE.Vector3(), L = new THREE.Vector3();
const m1 = new THREE.Matrix4();

/** Matriz com y = cima e -z = frente. */
function base(m: THREE.Matrix4, pos: THREE.Vector3, cima: THREE.Vector3, frente: THREE.Vector3, esc: number): void {
  Z.copy(frente).multiplyScalar(-1);
  X.crossVectors(cima, Z).normalize();
  Z.crossVectors(X, cima);
  m.makeBasis(X, cima, Z);
  if (esc !== 1) m.scale(L.setScalar(esc));
  m.setPosition(pos);
}

/** Osso de a até b; estica de leve se o alvo passa do comprimento. */
function seg(m: THREE.Matrix4, a: THREE.Vector3, b: THREE.Vector3, comp: number): void {
  Y.subVectors(b, a);
  const d = Y.length() || 1e-4;
  Y.multiplyScalar(1 / d);
  Z.copy(F).addScaledVector(Y, -F.dot(Y));
  if (Z.lengthSq() < 1e-4) Z.copy(D);
  Z.normalize();
  X.crossVectors(Y, Z).normalize();
  Z.crossVectors(X, Y);
  m.makeBasis(X, Y, Z);
  m.scale(L.set(1, d / comp, 1));
  m.setPosition(a);
}

/** Cinemática inversa de dois ossos. Se o alvo está longe demais, traz o alvo. */
function junta(a: THREE.Vector3, b: THREE.Vector3, l1: number, l2: number, dir: THREE.Vector3, out: THREE.Vector3): void {
  Y.subVectors(b, a);
  let d = Y.length() || 1e-4;
  Y.multiplyScalar(1 / d);
  const max = (l1 + l2) * 1.06;
  if (d > max) { d = max; b.copy(a).addScaledVector(Y, d); }
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const h = Math.sqrt(1 - c * c) * l1;
  Z.copy(dir).addScaledVector(Y, -dir.dot(Y)).normalize();
  out.copy(a).addScaledVector(Y, c * l1).addScaledVector(Z, h);
}

// ---------- Poses. Espaço local: frente -z, direita +x, chão y = 0. ----------

const liso = (k: number) => { const c = k < 0 ? 0 : k > 1 ? 1 : k; return c * c * (3 - 2 * c); };

/** Leva a pose do espaço do corpo para o campo. */
export function mundo(p: Pose, x: number, y: number, z: number, giro: number): void {
  const s = Math.sin(giro), c = Math.cos(giro);
  for (const v of [p.pelve, p.peito, p.cabeca, p.maoE, p.maoD, p.peE, p.peD]) {
    const vx = v.x, vz = v.z;
    v.set(x + vx * c + vz * s, y + v.y, z - vx * s + vz * c);
  }
  p.frente.set(-s, 0, -c);
}

export function poseParado(p: Pose, x: number, z: number, giro: number, t: number, mãosNaFrente = false, y = 0): void {
  const r = Math.sin(t * 2.2) * 0.012;
  p.pelve.set(0, 0.93, 0); p.peito.set(0, 1.42 + r, -0.02); p.cabeca.set(0, 1.76 + r, -0.05);
  if (mãosNaFrente) { p.maoE.set(-0.05, 0.86, -0.2); p.maoD.set(0.05, 0.84, -0.21); }
  else {
    // Pronto para sair: joelho solto, peso indo de um pé para o outro.
    const b = Math.sin(t * 1.7) * 0.025;
    p.pelve.set(b, 0.9 + r, 0.02); p.peito.set(b * 1.3, 1.385 + r * 1.6, -0.06); p.cabeca.set(b * 1.2, 1.715 + r * 1.6, -0.11);
    p.maoE.set(-0.3 + b, 0.98 + r * 2, -0.17); p.maoD.set(0.3 + b, 0.96 + r * 2, -0.14);
  }
  p.peE.set(-0.15, 0.07, -0.05); p.peD.set(0.15, 0.07, 0.09);
  if (y > 0) {
    p.peE.set(-0.13, 0.12, 0.16); p.peD.set(0.13, 0.1, 0.2);
    p.pelve.y = 0.95; p.cabeca.z = -0.1;
  }
  mundo(p, x, y, z, giro);
  p.gesto = { tipo: 'parado', x, z, giro, t, y, maos: mãosNaFrente };
}

export function poseCorrida(p: Pose, x: number, z: number, giro: number, fase: number, vigor: number): void {
  const s = Math.sin(fase), c = Math.cos(fase), v = vigor;
  const quica = Math.abs(c) * 0.06 * v, gira = s * 0.13 * v;
  p.pelve.set(0, 0.88 + quica, 0);
  p.peito.set(0.025 * s, 1.355 + quica, -0.16 * v);
  p.cabeca.set(0.012 * s, 1.69 + quica, -0.24 * v);
  // Joelho sobe na frente, calcanhar sobe atrás; os braços vão ao contrário, dobrados.
  const pe = (f: number, g: number): [number, number] => [0.08 + (Math.max(0, g) * 0.34 + Math.max(0, -f) * Math.max(0, g) * 0.26) * v, -f * 0.54 * v + 0.05];
  const [ye, ze] = pe(s, -c), [yd, zd] = pe(-s, c);
  p.peE.set(-0.085, ye, ze); p.peD.set(0.085, yd, zd);
  p.maoE.set(-0.25 + Math.max(0, -s) * 0.1, 1.08 + Math.max(0, -s) * 0.2 * v, s * 0.36 * v - 0.13);
  p.maoD.set(0.25 - Math.max(0, s) * 0.1, 1.08 + Math.max(0, s) * 0.2 * v, -s * 0.36 * v - 0.13);
  mundo(p, x, 0, z, giro);
  // O tronco torce contra as pernas.
  p.frente.set(-Math.sin(giro + gira), 0, -Math.cos(giro + gira));
  p.gesto = { tipo: 'corrida', x, z, giro, t: fase };
}

/** Passa de uma pose para outra sem salto: `k` de 0 (a de antes) a 1 (a de agora). */
export function misturar(p: Pose, de: Pose, k: number): void {
  const e = liso(k);
  for (const j of [...JUNTAS, 'frente'] as const) p[j].lerpVectors(de[j], p[j], e);
  if (p.frente.lengthSq() < 1e-4) p.frente.copy(de.frente);
  p.frente.normalize();
}

/** Quadros do chute de pé direito, relativos à bola. Contato em k = 0,5. */
type Q7 = readonly [number, number, number];
interface Chave { k: number; pelve: Q7; peito: Q7; cabeca: Q7; maoE: Q7; maoD: Q7; peE: Q7; peD: Q7 }
const CHUTE: readonly Chave[] = [
  { k: 0, pelve: [-0.72, 0.9, 1.0], peito: [-0.7, 1.4, 0.9], cabeca: [-0.7, 1.73, 0.84], maoE: [-1.05, 1.05, 0.7], maoD: [-0.38, 1.0, 1.15], peE: [-0.84, 0.07, 1.15], peD: [-0.6, 0.07, 0.75] },
  { k: 0.3, pelve: [-0.36, 0.86, 0.36], peito: [-0.44, 1.34, 0.36], cabeca: [-0.42, 1.68, 0.26], maoE: [-1.02, 1.42, 0.12], maoD: [-0.1, 1.18, 0.85], peE: [-0.26, 0.07, 0.04], peD: [-0.08, 0.62, 0.98] },
  { k: 0.5, pelve: [-0.27, 0.87, 0.16], peito: [-0.4, 1.35, 0.2], cabeca: [-0.38, 1.69, 0.06], maoE: [-0.98, 1.5, 0.05], maoD: [0.02, 1.12, 0.6], peE: [-0.27, 0.07, 0.04], peD: [0.0, 0.13, 0.16] },
  { k: 0.72, pelve: [-0.22, 0.92, -0.08], peito: [-0.34, 1.38, 0.08], cabeca: [-0.33, 1.72, -0.04], maoE: [-0.7, 1.3, -0.4], maoD: [0.16, 1.12, 0.45], peE: [-0.27, 0.1, 0.06], peD: [-0.12, 0.92, -0.72] },
  { k: 1, pelve: [-0.2, 0.9, -0.3], peito: [-0.24, 1.38, -0.34], cabeca: [-0.24, 1.71, -0.4], maoE: [-0.58, 1.02, -0.3], maoD: [0.12, 1.0, -0.4], peE: [-0.3, 0.09, 0.0], peD: [-0.08, 0.09, -0.62] },
];
const JUNTAS = ['pelve', 'peito', 'cabeca', 'maoE', 'maoD', 'peE', 'peD'] as const;

const ESPELHO = { pelve: 'pelve', peito: 'peito', cabeca: 'cabeca', maoE: 'maoD', maoD: 'maoE', peE: 'peD', peD: 'peE' } as const;

export function poseChute(p: Pose, bx: number, bz: number, giro: number, k: number, canhoto = false): void {
  let i = 0;
  while (i < CHUTE.length - 2 && CHUTE[i + 1]!.k < k) i++;
  const a = CHUTE[i]!, b = CHUTE[i + 1]!;
  const bruto = (k - a.k) / (b.k - a.k);
  const f = i === 1 ? Math.min(1, bruto * bruto) : liso(bruto);
  for (const j of JUNTAS) {
    const u = a[j], v = b[j], s = canhoto ? -1 : 1;
    p[canhoto ? ESPELHO[j] : j].set(s * (u[0] + (v[0] - u[0]) * f), u[1] + (v[1] - u[1]) * f, u[2] + (v[2] - u[2]) * f);
  }
  mundo(p, bx, 0, bz, giro);
  p.gesto = { tipo: 'chute', x: bx, z: bz, giro, t: (k - 0.5) * 0.7, canhoto };
}

export function poseComemora(p: Pose, x: number, z: number, giro: number, t: number): void {
  poseCorrida(p, 0, 0, 0, t * 9, 0.85);
  const b = Math.sin(t * 7) * 0.05;
  p.maoE.set(-0.62, 1.82 + b, -0.1); p.maoD.set(0.62, 1.82 - b, -0.1);
  p.peito.z = 0.0; p.cabeca.set(0, 1.74, 0.02);
  mundo(p, x, 0, z, giro);
  p.gesto = { tipo: 'comemora', x, z, giro, t };
}

export function poseLamento(p: Pose, x: number, z: number, giro: number, t: number): void {
  poseParado(p, 0, 0, 0, t);
  p.peito.set(0, 1.38, -0.08); p.cabeca.set(0, 1.68, -0.18);
  p.maoE.set(-0.17, 1.78, -0.16); p.maoD.set(0.17, 1.78, -0.16);
  mundo(p, x, 0, z, giro);
  p.gesto = { tipo: 'lamento', x, z, giro, t };
}

/** Marcador à espera: baixo, braços abertos, pés trocando. `k` de 0 a 1 é o bote para o lado `l` (do mundo). */
export function poseMarcador(p: Pose, x: number, z: number, giro: number, t: number, k: number, l: number): void {
  const e = liso(k), s = Math.sin(t * 9) * (1 - e), q = Math.abs(Math.cos(t * 9)) * 0.03 * (1 - e), g = l * Math.sign(Math.cos(giro) || 1);
  const m = (a: number, b: number) => a + (b - a) * e;
  p.pelve.set(g * m(0, 0.12), m(0.76, 0.56) + q, m(0.06, 0.1)); p.peito.set(g * m(0, 0.3), m(1.2, 0.98) + q, m(-0.14, -0.1)); p.cabeca.set(g * m(0, 0.38), m(1.52, 1.3) + q, m(-0.24, -0.22));
  const pe = (d: number): [number, number, number] => [d * 0.27 + g * (d === g ? 0.62 : -0.3) * e, 0.09 + Math.max(0, d * s) * 0.07 + (d === g ? 0.05 * e : 0), m(d * 0.05, d === g ? -0.34 : 0.3)];
  p.peE.set(...pe(-1)); p.peD.set(...pe(1));
  p.maoE.set(-0.52 - 0.1 * e, m(1.02, 0.9) + s * 0.03, m(-0.26, 0.02)); p.maoD.set(0.52 + 0.1 * e, m(1.02, 0.9) - s * 0.03, m(-0.26, 0.02));
  mundo(p, x, 0, z, giro); p.gesto = null;
}

/** Pés, peito e mãos vêm da física; aqui só se veste o corpo em volta deles. */
export function poseGoleiro(p: Pose, f: THREE.Vector3, t: THREE.Vector3, m: THREE.Vector3, juntaMaos: number, relogio: number): void {
  const ux = (t.x - f.x) / 1.42, uy = Math.max(0.05, (t.y - f.y) / 1.42);
  const deitado = Math.min(1, Math.abs(ux) * 1.3);
  const agacha = (1 - deitado) * 0.12;
  const pulo = (1 - deitado) * Math.max(0, Math.sin(relogio * 5)) * 0.02;
  p.frente.set(0, 0, 1); p.gesto = null;
  p.pelve.set(f.x + ux * 0.93, f.y + uy * (0.93 - agacha) + pulo, f.z - (1 - deitado) * 0.12);
  p.peito.set(t.x, t.y - agacha + pulo, t.z + (1 - deitado) * 0.06);
  p.cabeca.set(t.x + ux * 0.34, p.peito.y + uy * 0.34, t.z + (1 - deitado) * 0.14);
  // Pernas: a de baixo estica, a de cima dobra no salto.
  const ab = 0.24 * (1 - deitado) + 0.06;
  p.peD.set(f.x - ab, Math.max(0.07, f.y + 0.07 + deitado * 0.1), f.z);
  p.peE.set(f.x + ab + ux * deitado * 0.32, Math.max(0.07, f.y + 0.07 + deitado * 0.3), f.z + deitado * 0.12);
  const aberto = 0.36 * (1 - juntaMaos) + 0.085;
  const lx = uy, ly = -ux; // perpendicular ao corpo
  // No goleiro (de frente para nós) a mão esquerda fica do lado direito da tela.
  p.maoE.set(m.x + lx * aberto, m.y + ly * aberto + (1 - juntaMaos) * 0.04, m.z);
  p.maoD.set(m.x - lx * aberto, m.y - ly * aberto + (1 - juntaMaos) * 0.04, m.z);
}

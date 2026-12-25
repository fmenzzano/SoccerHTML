import * as THREE from 'three';
import { APARENCIA, OLHOS, CORES_CABELO, type Aparencia } from '../data/aparencia';
import ARQUIVO from '../assets/atleta.bin?url';
import type { Gesto, Pose, Visual } from './bonecos';
import { COBRE, VOLUME_DE, Enfeites } from './enfeites';
import { CENTRO_CABECA, DESCANSO, ESCALA_CABECA, ESPELHO, OSSOS, PAI, PARTES, type Cabecalho, type Clipe, type ParteCorpo } from './ossos';

/**
 * Atleta novo: uma malha contínua que dobra (`src/assets/atleta.bin`, gerado por `scripts/atleta.ts`)
 * e movimentos captados de gente real. Aceita as mesmas chamadas do `Elenco` antigo: onde a pose
 * diz qual é o gesto, toca o movimento gravado; no resto (goleiro), dobra o corpo até os pontos da pose.
 */
const alvoPe = new THREE.Vector3(), LADO = new THREE.Vector3(1, 0, 0);
const N = OSSOS.length;
interface Movimento extends Clipe { d: Int16Array }
export interface Pacote { niveis: { geo: THREE.BufferGeometry; i: Uint16Array; partes: Cabecalho['niveis'][number]['partes'] }[]; clipes: Map<string, Movimento> }

let pacote: Promise<Pacote> | null = null;
export function carregarAtleta(): Promise<Pacote> {
  return (pacote ??= fetch(ARQUIVO).then((r) => { if (!r.ok) throw new Error(`atleta.bin: ${r.status}`); return r.arrayBuffer(); }).then(abrir).catch((e: unknown) => { pacote = null; throw e; }));
}
function abrir(b: ArrayBuffer): Pacote {
  const n = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Cabecalho;
  let o = 4 + n + ((4 - (n % 4)) % 4);
  const le = <T>(C: new (b: ArrayBuffer, o: number, n: number) => T, qtd: number, bytes: number): T => { const r = new C(b, o, qtd); o += qtd * bytes; o += (4 - (o % 4)) % 4; return r; };
  const niveis = cab.niveis.map((q) => {
    const geo = new THREE.BufferGeometry(), p = le(Int16Array, q.v * 3, 2), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i]! / 16000;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(le(Int8Array, q.v * 4, 1), 4, true));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(le(Uint8Array, q.v * 4, 1), 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(le(Uint8Array, q.v * 4, 1), 4, true));
    geo.setAttribute('extra', new THREE.BufferAttribute(le(Uint8Array, q.v * 4, 1), 4));
    return { geo, i: le(Uint16Array, q.i, 2), partes: q.partes };
  });
  return { niveis, clipes: new Map(cab.clipes.map((c) => [c.nome, { ...c, d: le(Int16Array, c.quadros * (3 + N * 4), 2) }])) };
}

const v3 = () => new THREE.Vector3(), quat = () => new THREE.Quaternion();
class Corpo { raiz = v3(); rot = Array.from({ length: N }, quat); copiar(o: Corpo): void { this.raiz.copy(o.raiz); this.rot.forEach((q, i) => q.copy(o.rot[i]!)); } }
const DES = DESCANSO.map((p) => new THREE.Vector3(...p));
const LOCAL = DES.map((p, i) => (PAI[i]! < 0 ? p.clone() : p.clone().sub(DES[PAI[i]!]!)));

/** Lê o clipe em `q` (quadros, com fração). As rotações são relativas ao osso de cima. */
function ler(c: Movimento, q: number, fecha: boolean, espelha: boolean, out: Corpo): void {
  const n = c.quadros, x = fecha ? ((q % n) + n) % n : Math.max(0, Math.min(n - 1, q)), a = Math.floor(x), b = fecha ? (a + 1) % n : Math.min(n - 1, a + 1), k = x - a, L = 3 + N * 4, A = a * L, B = b * L, d = c.d, s = espelha ? -1 : 1;
  const m = (i: number) => (d[A + i]! + (d[B + i]! - d[A + i]!) * k);
  out.raiz.set((m(0) / 4000) * s, m(1) / 4000, m(2) / 4000);
  for (let i = 0; i < N; i++) { const j = 3 + i * 4, r = out.rot[espelha ? ESPELHO[i]! : i]!; Qa.set(d[A + j]!, d[A + j + 1]!, d[A + j + 2]!, d[A + j + 3]!); Qb.set(d[B + j]!, d[B + j + 1]!, d[B + j + 2]!, d[B + j + 3]!); Qa.normalize(); Qb.normalize(); r.slerpQuaternions(Qa, Qb, k); if (espelha) { r.y = -r.y; r.z = -r.z; } }
}
function mesclar(a: Corpo, b: Corpo, k: number): void { a.raiz.lerp(b.raiz, k); a.rot.forEach((q, i) => q.slerp(b.rot[i]!, k)); }

const COR = new THREE.Color();
const LADO_NPC: Aparencia['corte'][] = ['degrade', 'black', 'baixo', 'cacheado', 'topete', 'lado', 'baixo', 'degrade', 'careca'];

/** Cortes que crescem da própria cabeça: altura geral, topete e quanto pende para o lado (metros). */
const PENTEADO: Partial<Record<Aparencia['corte'], readonly [number, number, number]>> = { degrade: [0.017, 0.006, 0], baixo: [0.006, 0, 0], topete: [0.014, 0.042, 0], lado: [0.019, 0.017, 0.5], cascao: [0.004, 0.026, 0], moicano: [0.004, 0, 0], tigela: [0.024, 0.004, 0], undercut: [0.02, 0.05, 0.45], emo: [0.024, 0.014, 0.95], militar: [0.003, 0, 0], risco: [0.017, 0.006, 0], social: [0.015, 0.012, 0.35], crop: [0.008, 0, 0], espetado: [0.006, 0, 0], samurai: [0.004, 0, 0], flattop: [0.004, 0, 0], twists: [0.004, 0, 0] };
/** Barbas que saem do rosto. As outras são pintadas na pele. */
const COM_VOLUME = new Set<Aparencia['barba']>(['longa', 'media', 'quadrada', 'cavalongo', 'bigodao', 'viking']), RENTE = new Set<Aparencia['corte']>(['degrade', 'moicano', 'topete', 'lado', 'cascao', 'risco', 'social', 'crop', 'espetado', 'samurai', 'flattop', 'twists', 'militar', 'meio']);
/** Nos outros jogadores o cabelo cheio também sai da cabeça: mil vezes mais leve que mecha por mecha. */
const VOLUME_NPC: typeof PENTEADO = { black: [0.055, 0, 0], cacheado: [0.032, 0.006, 0] };

interface Rosto { t: THREE.CanvasTexture; usos: number }
const ROSTOS = new Map<string, Rosto>();
/** Triângulos de cada nível com a camisa dentro ou fora: uma lista só para todos os corpos. */
const INDICES = new WeakMap<object, THREE.BufferAttribute[]>();
function indices(nv: Pacote['niveis'][number], dentro: boolean): THREE.BufferAttribute {
  const l = INDICES.get(nv) ?? []; INDICES.set(nv, l);
  if (l[+dentro]) return l[+dentro]!;
  // O calção que a camisa solta esconde sai da malha: dois panos colados piscam.
  const idx: number[] = [], y = nv.geo.attributes.position!, some = dentro ? 0.99 : 0.9;
  for (const p of nv.partes) { if (p.nome === (dentro ? 'camisa' : 'camisaDentro')) continue; for (let k = p.i0; k < p.i0 + p.i; k += 3) { const [a, b, c] = [nv.i[k]!, nv.i[k + 1]!, nv.i[k + 2]!]; if (p.nome !== 'calcao' || Math.min(y.getY(a), y.getY(b), y.getY(c)) < some) idx.push(a, b, c); } }
  return (l[+dentro] = new THREE.BufferAttribute(Uint16Array.from(idx), 1));
}

class Ator {
  readonly grupo = new THREE.Group();
  private ossos = Array.from({ length: N }, () => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
  private esq = new THREE.Skeleton(this.ossos, DES.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
  private malha: THREE.SkinnedMesh; private borda: THREE.SkinnedMesh; private geo = new THREE.BufferGeometry();
  /** Cabelo com volume, faixa e brinco: só o seu jogador tem. */
  private enf: Enfeites | null = null;
  readonly uni = { uCor: { value: PARTES.map(() => new THREE.Color('#fff')) }, uFriso: { value: new THREE.Color('#fff') }, uFaixa: { value: new THREE.Color('#fff') }, uCabelo: { value: new THREE.Color('#111') }, uNumero: { value: null as THREE.Texture | null }, uRosto: { value: null as THREE.Texture | null }, uLuva: { value: 0 }, uPunho: { value: 0 }, uFrente: { value: 0 }, uPulseira: { value: new THREE.Color('#f3f3f3') }, uTatu: { value: new THREE.Vector3() }, uPenteado: { value: new THREE.Vector3() } };
  private numero = document.createElement('canvas'); private escrito = ''; private rosto: Rosto | null = null;
  /** O que está na tela, em rotações do mundo. */
  private mostra = new Corpo(); private velho = new Corpo(); private tipo = ''; private t = 9; private dura = 0.2;
  private fase = 0; private xz: [number, number] | null = null; private vel = 0; private posse = v3();
  private pos = Array.from({ length: N }, v3);
  visual: { v: Visual; numero: number; corNumero: string; a: Aparencia | null } | null = null;

  constructor(private pac: Pacote, private degrade: THREE.Texture, mat: (u: Ator['uni']) => THREE.Material, contorno: (u: Ator['uni']) => THREE.Material, private contornoCabelo: THREE.Material) {
    this.numero.width = this.numero.height = 256;
    const t = new THREE.CanvasTexture(this.numero); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.uni.uNumero.value = t;
    this.malha = new THREE.SkinnedMesh(this.geo, mat(this.uni)); this.borda = new THREE.SkinnedMesh(this.geo, contorno(this.uni));
    for (const m of [this.malha, this.borda]) { m.frustumCulled = false; m.bindMode = THREE.DetachedBindMode; m.bind(this.esq, new THREE.Matrix4()); this.grupo.add(m); }
    this.malha.castShadow = true; this.malha.receiveShadow = true;
    this.grupo.visible = false;
  }
  traco(sim: boolean): void { this.borda.visible = sim; }
  private enfeitar(): Enfeites {
    const enf = new Enfeites(this.degrade), contornoCabelo = this.contornoCabelo; this.grupo.add(enf.cabeca);
    enf.cabeca.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.borda && m.material instanceof THREE.MeshToonMaterial) { const b = new THREE.Mesh(m.geometry, contornoCabelo); b.userData.borda = true; b.frustumCulled = false; queueMicrotask(() => m.add(b)); } });
    return enf;
  }

  vestir(v: Visual, numero: number, corNumero: string, a: Aparencia | null, nivel: number, feliz = false): void {
    this.visual = { v, numero, corNumero, a };
    const h = (numero * 7 + v.pele.charCodeAt(2) + v.cabelo.charCodeAt(3)) >>> 0;
    const ap: Aparencia = a ? { ...a, corte: VOLUME_DE[a.corte] ?? a.corte } : { ...APARENCIA, corte: v.luva ? 'degrade' : LADO_NPC[h % LADO_NPC.length]!, cor: Math.max(0, CORES_CABELO.findIndex((c) => c[1] === (v.cabelo === '#1b1512' ? '#17110e' : v.cabelo))), barba: (['sem', 'rala', 'cheia', 'cavanhaque', 'sem'] as const)[h % 5]!, cabeca: 'nada', brinco: 'sem', metal: 'ouro', camisa: 'fora', manga: v.luva ? 'comprida' : 'curta', companhia: 'ninguem', pulso: 'livre' };
    const nv = this.pac.niveis[nivel]!;
    for (const [k, at] of Object.entries(nv.geo.attributes)) this.geo.setAttribute(k, at);
    this.geo.setIndex(indices(nv, ap.camisa === 'dentro'));
    const cor = CORES_CABELO[ap.cor]![1], c = this.uni.uCor.value, por = (p: ParteCorpo, x: string) => c[PARTES.indexOf(p)]!.set(x);
    por('pele', ap.manga === 'comprida' ? v.camisa : v.pele); por('cabeca', v.pele); por('mao', v.luva ?? (ap.pulso === 'luvas' ? '#23262f' : v.pele)); por('camisa', v.camisa); por('camisaDentro', v.camisa); por('gola', corNumero); por('calcao', v.calcao); por('meia', v.meiao); por('chuteira', v.chuteira);
    por('sola', v.sola ?? (new THREE.Color(v.chuteira).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6 ? '#2a2f3c' : '#f3f0e4'));
    this.uni.uFriso.value.set(corNumero); this.uni.uFaixa.value.set(v.pele); this.uni.uCabelo.value.set(cor); this.uni.uLuva.value = v.luva ? 0.011 : ap.pulso === 'luvas' ? 0.003 : 0; this.uni.uPunho.value = (ap.manga === 'comprida' ? -1 : 1) * (ap.pulso === 'fitas' ? 3 : ap.pulso === 'munhequeira' || ap.pulso === 'escura' ? 2 : 1) * (ap.manga === 'comprida' || ['munhequeira', 'escura', 'fitas'].includes(ap.pulso) ? 1 : 0);
    this.uni.uPulseira.value.set(ap.pulso === 'escura' ? '#23262f' : '#f3f3f3');
    const t = ap.tatuagem, bracos = ap.manga === 'curta'; this.uni.uTatu.value.set(Number(bracos && (t === 'braco' || t === 'bracos' || t === 'fechado')), Number(bracos && (t === 'bracos' || t === 'fechado')), Number(t === 'perna' || t === 'fechado'));
    if (a) (this.enf ??= this.enfeitar()).vestir({ ...ap, corte: a.corte, barba: COM_VOLUME.has(ap.barba) ? ap.barba : 'sem', camisa: 'dentro', manga: 'curta', pulso: 'livre' }, v.camisa, v.pele, true); else this.enf?.vestir(null);
    this.uni.uPenteado.value.set(...(COBRE.has(ap.cabeca) ? ([0, 0, 0] as const) : (a ? PENTEADO : VOLUME_NPC)[a?.corte ?? ap.corte] ?? (a ? PENTEADO : VOLUME_NPC)[ap.corte] ?? PENTEADO[ap.corte] ?? ([0, 0, 0] as const)));
    this.pintarNumero(numero, corNumero, v.camisa); this.porRosto({ ...ap, corte: a?.corte ?? ap.corte }, v.pele, cor, nivel ? 0.5 : 1, feliz);
  }
  private pintarNumero(n: number, cor: string, fundo: string): void {
    const chave = n + cor + fundo; if (chave === this.escrito) return; this.escrito = chave;
    const x = this.numero.getContext('2d', { willReadFrequently: true })!; x.clearRect(0, 0, 256, 256); x.font = "800 236px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = fundo; x.lineWidth = 10; x.fillStyle = cor; x.fillText(String(n), 128, 140); this.uni.uNumero.value!.needsUpdate = true;
  }
  /** Pintar um rosto custa caro: cada um é feito uma vez e serve a todos que têm a mesma cara. */
  private porRosto(a: Aparencia, pele: string, cabelo: string, escala: number, feliz: boolean): void {
    const chave = [feliz, a.corte, a.barba, a.olhos, a.sobrancelha, a.cabeca === 'mascara', a.tatuagem === 'pescoco' || a.tatuagem === 'fechado', pele, cabelo, escala].join();
    let r = ROSTOS.get(chave);
    if (!r) {
      const c = document.createElement('canvas'); c.width = 1024 * escala; c.height = 512 * escala; this.pintarRosto(c, escala, a, pele, cabelo, feliz);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping;
      ROSTOS.set(chave, (r = { t, usos: 0 }));
    }
    r.usos++; if (this.rosto) this.rosto.usos--; this.rosto = r; this.uni.uRosto.value = r.t;
    for (const [k, q] of ROSTOS) { if (ROSTOS.size <= 24) break; if (!q.usos) { q.t.dispose(); ROSTOS.delete(k); } }
  }
  /** Rosto, barba e linha do cabelo em volta da cabeça: o meio da imagem é o nariz. */
  private pintarRosto(tela: HTMLCanvasElement, escala: number, a: Aparencia, pele: string, cabelo: string, feliz: boolean): void {
    const x = tela.getContext('2d', { willReadFrequently: true })!, W = 1024, H = 512, X = (g: number) => W / 2 + (g / 180) * (W / 2), Y = (y: number) => H * (0.5 - y / 0.36), tom = (c: string, l: number) => `#${COR.set(c).offsetHSL(0, 0, l).getHexString()}`;
    x.scale(escala, escala); x.lineCap = 'round'; x.lineJoin = 'round';
    const forma = (cor: string, pts: [number, number][], alfa = 1, borrao = 0) => { x.save(); x.globalAlpha = alfa; if (borrao) x.filter = `blur(${borrao * escala}px)`; x.fillStyle = cor; x.beginPath(); pts.forEach(([g, y], i) => (i ? x.lineTo(X(g), Y(y)) : x.moveTo(X(g), Y(y)))); x.closePath(); x.fill(); x.restore(); };
    // Cabelo rente: entradas na testa, costeleta e nuca.
    if (a.corte !== 'careca') {
      const lado = (s: number): [number, number][] => [[s * 14, 0.082], [s * 34, 0.088], [s * 46, 0.066], [s * 56, 0.05], [s * 62, 0.012], [s * 70, -0.03], [s * 78, -0.024], [s * 84, 0.022], [s * 108, 0.03], [s * 118, -0.03], [s * 135, -0.075], [s * 200, -0.082]];
      const linha: [number, number][] = [...lado(-1).reverse(), ...lado(1), [200, 0.2], [-200, 0.2]], rente = RENTE.has(VOLUME_DE[a.corte] ?? a.corte);
      forma(cabelo, linha, rente ? 0.55 : 0.94, 1.5);
      if (rente) forma(cabelo, linha.map(([g, y]) => [g, Math.max(y, Math.abs(g) < 50 ? y : 0.05)]), a.corte === 'militar' ? 0.5 : 0.96, 7);
      const riscar = (cor: string, l: number, linhas: readonly (readonly [number, number])[][]) => { x.strokeStyle = cor; x.lineWidth = l; for (const q of linhas) { x.beginPath(); q.forEach(([g, y], i) => (i ? x.lineTo(X(g), Y(y)) : x.moveTo(X(g), Y(y)))); x.stroke(); } };
      if (a.corte === 'listras') for (const s of [-1, 1]) riscar(tom(pele, 0.04), 5, [0.03, 0.05, 0.07].map((y) => [[s * 62, y], [s * 118, y + 0.03]]));
      if (a.corte === 'raio') for (const s of [-1, 1]) riscar('#fff6e0', 7, [[[s * 84, 0.095], [s * 72, 0.062], [s * 94, 0.058], [s * 80, 0.022]]]);
      if (a.corte === 'ondas') riscar(tom(cabelo, 0.16), 4, [0.1, 0.122, 0.144].map((y) => Array.from({ length: 49 }, (_, i) => [i * 7.5 - 180, y + Math.sin(i * 1.1) * 0.006] as const)));
      if (a.corte === 'risco') { x.strokeStyle = tom(pele, 0.04); x.lineWidth = 6; for (const [de, ate] of [[0.058, 0.088], [0.036, 0.066]] as const) { x.beginPath(); x.moveTo(X(62), Y(de)); x.lineTo(X(112), Y(ate)); x.stroke(); } }
    }
    const mandibula = (s: number): [number, number][] => [[s * 74, -0.02], [s * 66, -0.05], [s * 52, -0.066], [s * 34, -0.06], [s * 20, -0.052]], boca: [number, number][] = [[-20, -0.052], [-10, -0.05], [0, -0.054], [10, -0.05], [20, -0.052]];
    const cheia: [number, number][] = [...mandibula(-1), ...boca, ...mandibula(1).reverse(), [78, -0.1], [60, -0.17], [-60, -0.17], [-78, -0.1]];
    if (a.barba === 'rala') forma(cabelo, cheia, 0.34, 4); if (['cheia', 'longa', 'media', 'quadrada', 'viking'].includes(a.barba)) forma(cabelo, cheia, 0.95, 1.5);
    if (a.barba === 'curta') forma(cabelo, cheia, 0.72, 2);
    if (a.barba === 'costeleta') for (const s of [-1, 1]) forma(cabelo, [[s * 78, 0.03], [s * 64, 0.03], [s * 58, -0.04], [s * 44, -0.085], [s * 54, -0.115], [s * 74, -0.07]], 0.95, 1);
    if (a.barba === 'cavafino') { x.strokeStyle = cabelo; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); [[-20, -0.06], [0, -0.056], [20, -0.06], [22, -0.1], [10, -0.125], [-10, -0.125], [-22, -0.1]].forEach(([g, y], i) => (i ? x.lineTo(X(g!), Y(y!)) : x.moveTo(X(g!), Y(y!)))); x.closePath(); x.stroke(); forma(cabelo, [[-9, -0.115], [9, -0.115], [8, -0.15], [-8, -0.15]], 0.95, 1); }
    if (a.barba === 'ancora') { forma(cabelo, [[-4, -0.102], [4, -0.102], [6, -0.118], [34, -0.094], [30, -0.128], [0, -0.152], [-30, -0.128], [-34, -0.094], [-6, -0.118]], 0.95, 1); }
    if (a.barba === 'fina') { x.strokeStyle = cabelo; x.lineWidth = 9; x.beginPath(); [[-74, -0.02], [-66, -0.075], [-40, -0.11], [0, -0.128], [40, -0.11], [66, -0.075], [74, -0.02]].forEach(([g, y], i) => (i ? x.lineTo(X(g!), Y(y!)) : x.moveTo(X(g!), Y(y!)))); x.stroke(); }
    if (a.barba === 'cavanhaque' || a.barba === 'cavalongo') forma(cabelo, [[-21, -0.054], [0, -0.05], [21, -0.054], [24, -0.1], [14, -0.15], [-14, -0.15], [-24, -0.1]], 0.95, 1);
    if (a.barba === 'queixo') forma(cabelo, [[-11, -0.1], [11, -0.1], [13, -0.15], [-13, -0.15]], 0.95, 1);
    if (['bigode', 'fina', 'ancora', 'bigodao'].includes(a.barba)) forma(cabelo, [[-24, -0.075], [-14, -0.056], [0, -0.06], [14, -0.056], [24, -0.075], [12, -0.071], [0, -0.071], [-12, -0.071]], 0.95, 0.8);
    // Boca, com o lábio um pouco mais escuro que a pele.
    if (!['sem', 'rala', 'queixo', 'costeleta'].includes(a.barba)) forma(tom(pele, -0.02), [[-17, -0.077], [0, -0.073], [17, -0.077], [11, -0.093], [-11, -0.093]], 1, 1);
    const labio = `#${COR.set(pele).lerp(new THREE.Color('#8e3b34'), 0.38).getHexString()}`;
    if (feliz) {
      // Sorriso de campeão: boca aberta, dentes em cima.
      forma(labio, [[-23, -0.068], [-10, -0.074], [0, -0.0755], [10, -0.074], [23, -0.068], [17, -0.09], [8, -0.1025], [0, -0.105], [-8, -0.1025], [-17, -0.09]]); forma('#4a1518', [[-20, -0.071], [0, -0.078], [20, -0.071], [15, -0.089], [7, -0.0995], [0, -0.1015], [-7, -0.0995], [-15, -0.089]]); forma('#fdf8ee', [[-19, -0.0715], [0, -0.0785], [19, -0.0715], [15, -0.081], [0, -0.0875], [-15, -0.081]]);
    } else {
    forma(labio, [[-15, -0.081], [-5, -0.073], [0, -0.076], [5, -0.073], [15, -0.081], [0, -0.084]], 0.85, 1); forma(labio, [[-14, -0.082], [0, -0.084], [14, -0.082], [6, -0.096], [-6, -0.096]], 0.6, 1.5);
    x.strokeStyle = '#3a1c18'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(X(-16), Y(-0.078)); x.quadraticCurveTo(X(0), Y(-0.0885), X(16), Y(-0.078)); x.stroke(); }
    for (const s of [-1, 1]) {
      forma('#d9553f', Array.from({ length: 12 }, (_, i) => [s * 37 + Math.cos(i * 0.5236) * 10, -0.045 + Math.sin(i * 0.5236) * 0.016] as [number, number]), 0.09, 9);
      const cx = X(s * 23), cy = Y(0.004);
      // Olho de gente: órbita sombreada, amêndoa, íris cortada pela pálpebra.
      forma(tom(pele, -0.09), Array.from({ length: 14 }, (_, i) => [s * 22 + Math.cos(i * 0.4488) * 12, 0.012 + Math.sin(i * 0.4488) * 0.024] as [number, number]), 0.55, 6);
      const fora = s > 0 ? 0 : 5, dentro = 5 - fora, olho = () => { x.beginPath(); x.moveTo(cx - 29, cy + dentro); x.quadraticCurveTo(cx - 2, cy - 31, cx + 29, cy + fora); x.quadraticCurveTo(cx, cy + 24, cx - 29, cy + dentro); x.closePath(); }, bola = (cor: string, dx: number, dy: number, raio: number) => { x.fillStyle = cor; x.beginPath(); x.arc(cx + dx, cy + dy, raio, 0, 7); x.fill(); };
      x.save(); olho(); x.clip(); x.fillStyle = '#f4efe6'; x.fillRect(cx - 40, cy - 40, 80, 80); bola(OLHOS[a.olhos], -s, -1, 14.5); bola('#0c0b10', -s, -1, 7.5); bola('#ffffff', -s - 4, -5, 3.2); x.fillStyle = 'rgb(20 10 10 / .28)'; x.fillRect(cx - 40, cy - 28, 80, 16); x.restore();
      x.strokeStyle = '#17110f'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 30, cy + dentro); x.quadraticCurveTo(cx - 2, cy - 32, cx + 30, cy + fora); x.stroke();
      x.strokeStyle = tom(pele, -0.13); x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 25, cy + 8); x.quadraticCurveTo(cx, cy + 25, cx + 25, cy + 8); x.stroke();
      forma(COR.set(cabelo).getHSL({ h: 0, s: 0, l: 0 }).l > 0.45 ? tom(cabelo, -0.22) : cabelo, [[s * 11, 0.041], [s * 11, 0.051], [s * 24, 0.059], [s * 32, 0.054], [s * 38, 0.042], [s * 31, 0.047], [s * 24, 0.049]], 0.92, 1);
      if (a.sobrancelha === 'grossa') forma(cabelo, [[s * 10, 0.036], [s * 10, 0.055], [s * 24, 0.064], [s * 33, 0.058], [s * 40, 0.04], [s * 31, 0.044], [s * 24, 0.045]], 0.92, 1);
      if (a.sobrancelha === 'fina') forma(pele, [[s * 9, 0.034], [s * 9, 0.046], [s * 24, 0.054], [s * 33, 0.05], [s * 40, 0.04], [s * 31, 0.04], [s * 24, 0.043]], 1, 1);
      if (a.sobrancelha === 'risco' && s < 0) { x.strokeStyle = pele; x.lineWidth = 6; for (const g of [27, 33]) { x.beginPath(); x.moveTo(X(-g), Y(0.066)); x.lineTo(X(-g + 3), Y(0.036)); x.stroke(); } }
      if (a.tatuagem === 'pescoco' || a.tatuagem === 'fechado') { x.strokeStyle = 'rgb(22 32 54 / .92)'; x.lineWidth = 9; for (const y of [-0.13, -0.15, -0.17]) { x.beginPath(); for (let i = 0; i < 9; i++) x[i ? 'lineTo' : 'moveTo'](X(s * (38 + i * 13)), Y(y + (i % 2) * 0.012)); x.stroke(); } }
      // Sombra do lado e da aba do nariz.
      forma(tom(pele, -0.1), [[s * 4, 0.03], [s * 9, 0.02], [s * 10, -0.03], [s * 6, -0.03]], 0.4, 5); forma(tom(pele, -0.2), [[s * 3, -0.049], [s * 8, -0.046], [s * 8, -0.052], [s * 3, -0.054]], 0.8, 1.5);
    }
    // Máscara de proteção, com os olhos vazados.
    if (a.cabeca === 'mascara') {
      const volta = [[-66, 0.03], [-40, 0.056], [0, 0.046], [40, 0.056], [66, 0.03], [58, -0.03], [34, -0.044], [14, -0.026], [0, -0.004], [-14, -0.026], [-34, -0.044], [-58, -0.03]] as const;
      x.fillStyle = '#1b1e27'; x.beginPath(); volta.forEach(([g, y], i) => (i ? x.lineTo(X(g), Y(y)) : x.moveTo(X(g), Y(y)))); x.closePath();
      for (const s of [-1, 1]) { x.moveTo(X(s * 23) + 40, Y(0.004)); x.ellipse(X(s * 23), Y(0.004), 40, 26, 0, 0, 7); }
      x.fill('evenodd'); x.fillRect(X(-120), Y(0.034), X(-60) - X(-120), 12); x.fillRect(X(60), Y(0.034), X(120) - X(60), 12);
    }
  }

  passo(dt: number): void { this.t += dt; this.dt = dt; }
  private dt = 0;
  /** Cortes de cena: não faz transição a partir da pose antiga. */
  cortar(): void { this.t = 9; this.tipo = ''; this.xz = null; }

  desenhar(p: Pose, costas: boolean): void {
    const g = p.gesto, c = this.mostra; this.grupo.visible = true; this.uni.uFrente.value = costas ? 0 : 1;
    const x0 = g?.x ?? p.pelve.x, z0 = g?.z ?? p.pelve.z, anda = this.xz ? Math.hypot(x0 - this.xz[0], z0 - this.xz[1]) : 0; this.xz = [x0, z0];
    if (this.dt > 0) this.vel += (Math.min(9, anda / this.dt) - this.vel) * Math.min(1, this.dt * 10);
    const tipo = g ? g.tipo : 'pontos';
    if (tipo !== this.tipo) { if (this.tipo) { this.velho.copiar(c); this.t = 0; } else this.t = 9; this.tipo = tipo; this.dura = tipo === 'chute' ? 0.1 : 0.22; }
    if (!g) this.porPontos(p); else { this.porGesto(g, anda); }
    if (this.t < this.dura) { const k = this.t / this.dura, e = k * k * (3 - 2 * k); Cx.copiar(c); c.copiar(this.velho); mesclar(c, Cx, e); }
    this.montar();
  }

  private porGesto(g: Gesto, anda: number): void {
    const c = this.mostra, clipe = (n: string) => this.pac.clipes.get(n)!;
    if (g.tipo === 'corrida' || g.tipo === 'comemora') {
      const a = clipe('trote'), b = clipe('corrida'), k = g.tipo === 'comemora' ? 0.4 : THREE.MathUtils.clamp((this.vel - 2.2) / 3, 0, 1);
      // Cadência pelo chão percorrido: o pé não patina. Devagar, o passo encurta em vez de parar.
      const passada = (a.passada + (b.passada - a.passada) * k) * THREE.MathUtils.clamp(0.42 + this.vel * 0.19, 0.5, 1.45);
      this.fase = (this.fase + (anda < 0.6 ? anda : 0) / passada + (this.vel < 0.6 ? this.dt * 1.1 : 0)) % 1;
      ler(a, this.fase * a.quadros, true, false, c); ler(b, this.fase * b.quadros, true, false, Cb); mesclar(c, Cb, k);
    } else if (g.tipo === 'chute') { const q = clipe('chute'); ler(q, q.contato + g.t * q.fps, false, !!g.canhoto, c); }
    else if (g.tipo === 'corte') { const q = clipe('corte'); ler(q, g.t * q.quadros, false, (g.lado ?? 1) < 0, c); c.raiz.x = 0; c.raiz.z = 0; }
    else { const q = clipe('parado'); ler(q, g.t * q.fps, true, false, c); }
    // De rotações locais para o mundo.
    Qa.setFromAxisAngle(CIMA, g.giro); if (g.inclina) Qa.multiply(Qb.setFromAxisAngle(FRENTE, g.inclina)); if (g.dobra) Qa.multiply(Qb.setFromAxisAngle(LADO, g.dobra));
    for (let i = 0; i < N; i++) c.rot[i]!.premultiply(PAI[i]! < 0 ? Qa : c.rot[PAI[i]!]!);
    if (g.tipo === 'comemora') this.bracosNoAlto(g);
    if (g.tipo === 'lamento') this.maosNaCabeca();
    if (g.maos) this.naBarreira(g.y ?? 0);
    if (g.olha) this.olhar(g.olha); else if (g.tipo === 'parado') this.olhar(Vf.set(g.x - Math.sin(g.giro) * 9, 1.4, g.z - Math.cos(g.giro) * 9));
    c.raiz.applyAxisAngle(CIMA, g.giro); c.raiz.x += g.x; c.raiz.y += g.y ?? 0; c.raiz.z += g.z;
    if (g.ergue) {
      this.posicionar(); const q = g.ergue, l = Math.cos(q.giro) * 0.125, m = -Math.sin(q.giro) * 0.125; F.set(0, 0, -1).applyAxisAngle(CIMA, q.giro); D.set(1, 0, 0).applyAxisAngle(CIMA, q.giro);
      for (const [o, s] of [[6, -1], [10, 1]] as const) { polo.copy(D).multiplyScalar(s).addScaledVector(F, 0.35); this.dobrar(o, Vf.set(q.x + l * s, q.y - 0.05, q.z + m * s), polo, F); c.rot[o + 2]!.copy(c.rot[o + 1]!); }
    }
    if (g.pedala) this.pedalar(g.pedala, g.giro);
    if (g.carretilha) this.carretilhar(g.carretilha, g.giro);
    if (g.toca && g.toca.k > 0.01) { this.posicionar(); const b = g.toca.bola, d = this.pos[14]!.distanceToSquared(Vc.set(b.x, b.y, b.z)) < this.pos[17]!.distanceToSquared(Vc) ? 13 : 16; this.pisar(d, b.x, b.y + 0.17, b.z, g.toca.k, g.giro); }
  }
  /** Cada pé dá uma volta por cima da bola, de dentro para fora; o último fecha para o lado da finta. */
  private pedalar(q: NonNullable<Gesto['pedala']>, giro: number): void {
    this.posicionar();
    const segundo = q.k >= 0.45, s = segundo ? q.lado : -q.lado, k = segundo ? (q.k - 0.45) / 0.55 : q.k / 0.45, a = -1.9 + k * 3.8, peso = Math.sin(Math.min(1, k) * Math.PI) ** 0.6;
    Va.set(s * Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.24).applyAxisAngle(CIMA, giro);
    this.pisar(s < 0 ? 13 : 16, q.bola.x + Va.x, 0.13 + Math.sin(k * Math.PI) * 0.2, q.bola.z + Va.z, peso, giro);
  }
  /** Normal: um pé rola a bola na panturrilha do outro, que bate de calcanhar. Dupla: os dois pés prendem e puxam juntos. */
  private carretilhar(q: NonNullable<Gesto['carretilha']>, giro: number): void {
    this.posicionar();
    const m = Math.min(1, q.k / q.p), u = Math.max(0, (q.k - q.p) / (1 - q.p)), b = q.bola, fx = -Math.sin(giro), fz = -Math.cos(giro), y0 = b.y - 0.11;
    const pe = (s: number, lado: number, frente: number, y: number, k: number) => this.pisar(s < 0 ? 13 : 16, b.x + fx * frente - fz * lado * s, y, b.z + fz * frente + fx * lado * s, k, giro);
    const chega = Math.min(1, m / 0.45), solta = Math.max(0, 1 - Math.max(0, u - 0.1) / 0.16);
    if (q.dupla) { for (const s of [-1, 1]) pe(s, 0.15, -0.02, 0.1 + Math.min(0.75, y0), chega * solta); return; }
    // Apoio logo à frente da bola; depois do rolo, é o calcanhar dele que levanta a bola.
    const sobe = Math.min(1, u / 0.12);
    pe(-q.pe, 0.03, 0.2 - 0.05 * sobe, u > 0 ? 0.1 + Math.min(0.7, y0) * sobe : 0.1, chega * solta);
    pe(q.pe, 0.05, -0.17, 0.13 + y0 * 0.95, u > 0 ? Math.max(0, 1 - u / 0.1) : chega);
  }
  /** Leva o tornozelo da perna `o` até um ponto, na medida de `k`. */
  private pisar(o: number, x: number, y: number, z: number, k: number, giro: number): void {
    alvoPe.set(x, y, z).lerp(this.pos[o + 2]!, 1 - k); polo.set(o === 13 ? -0.25 : 0.25, 0.15, -1).applyAxisAngle(CIMA, giro); F.set(0, 0, -1).applyAxisAngle(CIMA, giro);
    this.dobrar(o, alvoPe, polo, F);
  }
  /** Gira o membro (dois ossos) para uma direção no espaço do peito. */
  private apontar(osso: number, dx: number, dy: number, dz: number, k: number): void {
    const c = this.mostra; Va.copy(DES[osso + 1]!).sub(DES[osso]!).normalize(); Vb.set(dx, dy, dz).normalize(); Qb.setFromUnitVectors(Va, Vb).premultiply(c.rot[2]!); c.rot[osso]!.slerp(Qb, k);
  }
  private bracosNoAlto(g: Gesto): void { const b = Math.sin(g.t * 7) * 0.12; for (const s of [-1, 1]) { const o = s < 0 ? 6 : 10; this.apontar(o, s * 0.72, 0.75 + b * s, -0.12, 0.95); this.apontar(o + 1, s * 0.36, 1, -0.3, 0.95); this.mostra.rot[o + 2]!.copy(this.mostra.rot[o + 1]!); } }
  private maosNaCabeca(): void { for (const s of [-1, 1]) { const o = s < 0 ? 6 : 10; this.apontar(o, s * 0.72, 0.62, -0.5, 1); this.apontar(o + 1, -s * 0.78, 0.55, 0.32, 1); this.mostra.rot[o + 2]!.copy(this.mostra.rot[o + 1]!); } }
  /** Barreira: mãos protegendo na frente; no pulo, os joelhos dobram. */
  private naBarreira(y: number): void {
    for (const s of [-1, 1]) { const o = s < 0 ? 6 : 10; this.apontar(o, s * 0.2, -1, -0.12, 1); this.apontar(o + 1, -s * 0.52, -0.8, -0.42, 1); this.mostra.rot[o + 2]!.copy(this.mostra.rot[o + 1]!); }
    const k = Math.min(1, y * 3); if (k <= 0) return;
    for (const o of [13, 16]) { const b = this.mostra.rot[0]!; this.mostra.rot[o]!.premultiply(Qb.setFromAxisAngle(Va.set(1, 0, 0).applyQuaternion(b), 0.3 * k)); for (const j of [o + 1, o + 2]) this.mostra.rot[j]!.premultiply(Qb.setFromAxisAngle(Va.set(1, 0, 0).applyQuaternion(b), -0.75 * k)); }
  }
  /** Cabeça acompanha a bola, até onde o pescoço deixa. */
  private olhar(p: { x: number; y: number; z: number }): void {
    const c = this.mostra; Va.set(p.x - (this.xz![0]), p.y - 1.62, p.z - (this.xz![1])).applyQuaternion(Qb.copy(c.rot[2]!).invert());
    const g = THREE.MathUtils.clamp(Math.atan2(-Va.x, -Va.z), -0.9, 0.9), i = THREE.MathUtils.clamp(Math.atan2(Va.y, Math.hypot(Va.x, Va.z)), -0.55, 0.35);
    Qb.setFromEuler(EU.set(i, g, 0, 'YXZ')).premultiply(c.rot[2]!); c.rot[4]!.slerp(Qb, 0.75); c.rot[3]!.slerp(Qb, 0.35);
  }

  /** Goleiro: os pontos vêm da física, o corpo dobra até eles. */
  private porPontos(p: Pose): void {
    const c = this.mostra; A.subVectors(p.peito, p.pelve).normalize(); F.copy(p.frente).addScaledVector(A, -p.frente.dot(A)); if (F.lengthSq() < 1e-4) F.set(0, 0, -1); F.normalize(); D.crossVectors(F, A).normalize();
    base(A, F, Qa); for (const i of [0, 1, 2, 5, 9]) c.rot[i]!.copy(Qa);
    Va.set(0, 1, 0).lerp(A, 0.65).normalize(); Vb.copy(p.frente).addScaledVector(Va, -p.frente.dot(Va)).normalize(); base(Va, Vb, Qb); c.rot[4]!.copy(Qb); c.rot[3]!.copy(Qa).slerp(Qb, 0.5);
    c.raiz.copy(p.pelve); this.posicionar();
    for (const [o, alvo, s] of [[13, p.peE, -1], [16, p.peD, 1]] as const) { polo.copy(F).addScaledVector(D, s * 0.25); this.dobrar(o, alvo, polo, F); Va.subVectors(this.pos[o + 1]!, alvo).normalize().lerp(CIMA, alvo.y < 0.16 ? 0.9 : 0.2).normalize(); Vb.copy(F).addScaledVector(Va, -F.dot(Va)); if (Vb.lengthSq() < 1e-4) Vb.copy(CIMA); base(Va, Vb.normalize(), c.rot[o + 2]!); }
    for (const [o, alvo, s] of [[6, p.maoE, -1], [10, p.maoD, 1]] as const) { polo.copy(F).multiplyScalar(-0.5).addScaledVector(D, s * 0.9).addScaledVector(A, -0.6); Vc.copy(alvo).sub(this.pos[o]!); Vc.setLength(Math.max(0.1, Vc.length() - 0.07)).add(this.pos[o]!); this.dobrar(o, Vc, polo, F); c.rot[o + 2]!.copy(c.rot[o + 1]!); }
  }
  private dobrar(o: number, alvo: THREE.Vector3, dir: THREE.Vector3, ref: THREE.Vector3): void {
    const l1 = LOCAL[o + 1]!.length(), l2 = LOCAL[o + 2]!.length(), a = this.pos[o]!; Va.subVectors(alvo, a); const d = Math.min(Math.max(Va.length(), 0.05), (l1 + l2) * 0.998); Va.normalize();
    const k = THREE.MathUtils.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), h = Math.sqrt(1 - k * k) * l1; Vb.copy(dir).addScaledVector(Va, -dir.dot(Va)).normalize();
    const j = this.pos[o + 1]!.copy(a).addScaledVector(Va, k * l1).addScaledVector(Vb, h); Vd.copy(a).addScaledVector(Va, d);
    this.girar(o, Ve.subVectors(j, a).normalize(), ref); this.girar(o + 1, Ve.subVectors(Vd, j).normalize(), ref);
  }
  /** Leva a direção de descanso do osso até `d`, com a frente voltada para `ref`. */
  private girar(o: number, d: THREE.Vector3, ref: THREE.Vector3): void { eixo(d, ref, Ma); eixo(Vb.copy(LOCAL[o + 1]!).normalize(), FRENTE, Mb); this.mostra.rot[o]!.setFromRotationMatrix(Ma.multiply(Mb.transpose())); }

  private posicionar(): void { const c = this.mostra; for (let i = 0; i < N; i++) { const m = PAI[i]!; if (m < 0) this.pos[i]!.copy(c.raiz); else this.pos[i]!.copy(LOCAL[i]!).applyQuaternion(c.rot[m]!).add(this.pos[m]!); } }
  private montar(): void {
    this.posicionar(); const c = this.mostra;
    for (let i = 0; i < N; i++) this.ossos[i]!.matrixWorld.compose(this.pos[i]!, c.rot[i]!, UM);
    Va.set(0, CENTRO_CABECA[1] + 0.008, CENTRO_CABECA[2] + 0.004).sub(DES[4]!).applyQuaternion(c.rot[4]!).add(this.pos[4]!);
    this.enf?.posicionar(Ma.compose(Va, c.rot[4]!, ESC)); this.posse.copy(this.pos[0]!);
  }
  esconder(): void { this.grupo.visible = false; this.cortar(); }
  get passadaAtual(): number { return this.fase; }
}
const UM = new THREE.Vector3(1, 1, 1), ESC = new THREE.Vector3(0.905, 0.905, 0.925).multiplyScalar(ESCALA_CABECA), CIMA = new THREE.Vector3(0, 1, 0), FRENTE = new THREE.Vector3(0, 0, -1), EU = new THREE.Euler();
const Qa = quat(), Qb = quat(), Va = v3(), Vb = v3(), Vc = v3(), Vd = v3(), Ve = v3(), Vf = v3(), A = v3(), F = v3(), D = v3(), polo = v3(), Bx = v3(), Bz = v3(), Ma = new THREE.Matrix4(), Mb = new THREE.Matrix4(), Mc = new THREE.Matrix4(), Cb = new Corpo(), Cx = new Corpo();
function base(cima: THREE.Vector3, frente: THREE.Vector3, out: THREE.Quaternion): void { Bz.copy(frente).negate(); Bx.crossVectors(cima, Bz).normalize(); Bz.crossVectors(Bx, cima); out.setFromRotationMatrix(Mc.makeBasis(Bx, cima, Bz)); }
function eixo(d: THREE.Vector3, ref: THREE.Vector3, m: THREE.Matrix4): void { Bz.copy(ref).addScaledVector(d, -ref.dot(d)); if (Bz.lengthSq() < 1e-4) Bz.set(0, 1, 0).addScaledVector(d, -d.y); Bz.normalize(); Bx.crossVectors(d, Bz).normalize(); m.makeBasis(Bx, d, Bz); }

function rampa(): THREE.DataTexture {
  const d = new Uint8Array(64); for (let i = 0; i < 64; i++) { const x = i / 63, s = (a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b); d[i] = 88 + 92 * s(0.36, 0.62) + 75 * s(0.6, 0.94); }
  const t = new THREE.DataTexture(d, 64, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function material(g: THREE.Texture, u: Ator['uni']): THREE.Material {
  const m = new THREE.MeshToonMaterial({ gradientMap: g });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 extra; varying vec4 vEx; varying vec3 vRe; varying vec3 vNr;' + CRESCE)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEx = vec4(extra.x, extra.yz / 255., 0.); vRe = position; vNr = normal; transformed += cresce(extra.x);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vEx; varying vec3 vRe; varying vec3 vNr; uniform vec3 uCor[${PARTES.length}]; uniform vec3 uFriso; uniform vec3 uFaixa; uniform vec3 uCabelo; uniform sampler2D uNumero; uniform sampler2D uRosto; uniform float uPunho; uniform float uFrente; uniform vec3 uPulseira; uniform vec3 uTatu;`)
      .replace('#include <map_fragment>', `
int zona = int(vEx.x + .5); vec3 tinta = uCor[zona]; float f = vEx.y * .1;
if (zona == 0) { if (vRe.y < .9 && abs(vRe.x) < .24) tinta = uFaixa; else if (abs(uPunho) > 1.5 && abs(vRe.x) > .435 && abs(vRe.x) < .475) tinta = abs(uPunho) > 2.5 ? (abs(vRe.x) < .448 ? vec3(.9, .04, .03) : abs(vRe.x) < .461 ? vec3(1., .58, .02) : vec3(.01, .45, .1)) : uPulseira;
  if ((vRe.y < .9 && abs(vRe.x) < .24) ? uTatu.z > .5 : (vRe.x > 0. ? uTatu.x > .5 : uTatu.y > .5) && abs(vRe.x) > .26 && abs(vRe.x) < .54 && !(abs(uPunho) > 1.5 && abs(vRe.x) > .435 && abs(vRe.x) < .475)) {
    bool pe = vRe.y < .9 && abs(vRe.x) < .24; float eixo = pe ? vRe.y * 30. : abs(vRe.x) * 34., volta = pe ? atan(vRe.x - sign(vRe.x) * .1, vRe.z) : atan(vRe.y - 1.4, vRe.z);
    float w = fract(eixo + .32 * sin(volta * 4.) * step(.5, fract(eixo * .5))); tinta = mix(tinta, vec3(.012, .022, .06), .72 * step(.42, w)); } }
if (zona == 1) { vec2 uv = vec2(.5 + atan(vRe.x, -(vRe.z + .002)) / 6.28318, .5 + (vRe.y - ${CENTRO_CABECA[1]}) / ${(0.36 * ESCALA_CABECA).toFixed(4)}); vec4 r = textureLod(uRosto, uv, max(0., log2(length(fwidth(vRe)) * 1.074 * float(textureSize(uRosto, 0).x)))); tinta = mix(tinta, r.rgb, r.a); }
if (zona == 3 || zona == 4) { float gl = 1.505 - .24 * max(0., -vRe.z) - vRe.y;
  if (vRe.y > 1.15 && f < .015 && abs(vRe.x) > .2 && uPunho > -.5) tinta = uFriso; if (abs(vRe.x) < .13) tinta = mix(uFriso, tinta, smoothstep(.0095, .0105, gl));
  bool atras = vNr.z > .2; vec2 uv = atras ? vec2(.5 + vRe.x / .235, (vRe.y - 1.125) / .235) : vec2(.5 - vRe.x / .15, (vRe.y - 1.18) / .15);
  if (abs(vNr.z) > .2 && abs(vRe.x) < .14 && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) { vec4 n = texture2D(uNumero, uv, -.5); tinta = mix(tinta, uFriso, n.a); } }
if (zona == 6) { if (f < .018 && f > .007) tinta = uFriso; }
if (zona == 7) { if (f > .012 && f < .03) tinta = uFriso; }
if (zona == 8) { float px = abs(vRe.x) - .116; if (vRe.y < .02) tinta = uCor[9] * (vNr.y < -.5 && length(vec2(abs(px) - .024, mod(vRe.z + .2, .05) - .025)) < .009 ? .45 : 1.); else if (vRe.y < .024) tinta *= .6; else if (abs(px) < .02 && vRe.z < -.02 && vRe.z > -.1 && vNr.y > .45) tinta = mix(tinta, uCor[9], step(.55, fract(vRe.z * 80.))); }
diffuseColor.rgb *= tinta; float sombra = vEx.z;`)
      // Vinco de pano: só na luz, sem mexer na malha.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ int zn = int(vEx.x + .5); float al = 0.;
  if (zn == 3 || zn == 4) { float w = sin(vRe.x * 13. + vRe.z * 9.) * 1.7 + sin(vRe.y * 11. - vRe.x * 7.); al = .0042 * pow(.5 + .5 * sin(vRe.y * 40. + abs(vRe.x) * 26. + w), 2.) * (1. - .75 * smoothstep(1.16, 1.36, vRe.y)); al += .003 * pow(.5 + .5 * sin((abs(vRe.x) * 1.1 - vRe.y) * 62. + w), 3.) * smoothstep(.12, .2, abs(vRe.x)); }
  if (zn == 6) al = .0045 * pow(.5 + .5 * sin(abs(vRe.x) * 52. + vRe.y * 17. + sin(vRe.z * 24.) * 1.5), 2.);
  vec3 q = -vViewPosition, sx = dFdx(q), sy = dFdy(q), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection;
  if (al > 0. && abs(dt) > 1e-12) normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(al) * r1 + dFdy(al) * r2)); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.indirectDiffuse *= mix(.45, 1., sombra); reflectedLight.directDiffuse *= mix(.6, 1., sombra);
float beira = pow(1. - max(0., dot(normalize(vViewPosition), normal)), 3.); reflectedLight.directDiffuse += diffuseColor.rgb * beira * .55 * max(0., normal.y * .6 + .5);`);
  };
  m.customProgramCacheKey = () => 'atleta-novo-2';
  return m;
}
/** Luva e cabelo curto engrossam a malha ao longo da normal, igual no corpo e no contorno. */
const CRESCE = `
uniform float uLuva; uniform vec3 uPenteado;
vec3 cresce(float zona) {
  if (abs(zona - 2.) < .5) return normal * uLuva;
  if (abs(zona - 1.) > .5) return vec3(0.);
  vec3 u = (position - vec3(0., ${CENTRO_CABECA[1]}, ${CENTRO_CABECA[2]})) / ${ESCALA_CABECA};
  float linha = mix(.082, .05, smoothstep(-.1, -.02, u.z)), m = smoothstep(linha - .008, linha + .03, u.y), t = smoothstep(.07, -.05, u.z) * smoothstep(.06, .1, u.y);
  return (normal * uPenteado.x * m + vec3(0., 1., -.25) * uPenteado.y * t * m) * (1. + uPenteado.z * u.x * 9.) * ${ESCALA_CABECA};
}
`;
/** Linha de tinta em volta, como nos desenhos do Perfil. */
function contorno(corpo: Ator['uni'] | null): THREE.Material {
  const m = new THREE.MeshBasicMaterial({ color: '#101a2b', side: THREE.BackSide });
  m.onBeforeCompile = (s) => { if (corpo) Object.assign(s.uniforms, corpo); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${corpo ? 'attribute vec4 extra;' + CRESCE : 'const vec4 extra = vec4(0.);'}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${corpo ? 'transformed += cresce(extra.x);' : ''}`).replace('#include <project_vertex>', '#include <project_vertex>\nvec3 nb = normalize(normalMatrix * NB); float esp = clamp(-mvPosition.z * .0011, .0025, .0078) * (1. - semBorda * 2.); mvPosition.xyz += nb * esp; gl_Position = projectionMatrix * mvPosition;')
    .replace('#include <skinning_vertex>', 'vec3 NB = normal; float semBorda = extra.w;\n#include <skinning_vertex>\n#ifdef USE_SKINNING\nNB = (skinMatrixN() * vec4(normal, 0.)).xyz;\n#endif')
    .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\nmat4 skinMatrixN() { return skinWeight.x * getBoneMatrix(skinIndex.x) + skinWeight.y * getBoneMatrix(skinIndex.y) + skinWeight.z * getBoneMatrix(skinIndex.z) + skinWeight.w * getBoneMatrix(skinIndex.w); }\n#endif'); };
  m.customProgramCacheKey = () => `atleta-borda-${!!corpo}`;
  return m;
}

export class ElencoNovo {
  readonly grupo = new THREE.Group();
  private atores: Ator[]; private degrade = rampa(); private linhaCabelo = contorno(null);
  /** Quanto tirar de detalhe em aparelho que engasga: 0 a 2. Vale no próximo `vestir`. */
  economia = 0;
  /** Sem o traço em volta: só para máquina de teste sem placa de vídeo. */
  semTraco = false;
  /** Cara de festa, na próxima vez que vestir. */
  feliz = false;
  constructor(private pac: Pacote, readonly max: number) { this.atores = new Array<Ator>(max); }
  private ator(i: number): Ator { let a = this.atores[i]; if (!a) { a = this.atores[i] = new Ator(this.pac, this.degrade, (u) => material(this.degrade, u), contorno, this.linhaCabelo); this.grupo.add(a.grupo); } return a; }
  passo(dt: number): void { for (const a of this.atores) a?.passo(dt); }
  /** Em que ponto da passada está: 0 é o pé direito lá na frente. */
  passada(i: number): number { return this.atores[i]?.passadaAtual ?? 0; }
  /** Onde o corpo está, em relação à bola, `t` segundos antes do contato (negativo). */
  corpoNoChute(t: number): { x: number; z: number } { ler(this.pac.clipes.get('chute')!, this.pac.clipes.get('chute')!.contato + t * 60, false, false, Cx); return { x: Cx.raiz.x, z: Cx.raiz.z }; }
  cortar(): void { for (const a of this.atores) a?.cortar(); }
  vestir(i: number, v: Visual, numero: number, corNumero: string, enfeite: Aparencia | null = null): void { this.ator(i).vestir(v, numero, corNumero, enfeite, Math.min(2, (i === 0 ? 0 : i < 3 ? 1 : 2) + this.economia), this.feliz); this.ator(i).traco(!this.semTraco); }
  trocar(para: number, de: number): void { const o = this.ator(de).visual; if (o) this.vestir(para, o.v, o.numero, o.corNumero, o.a); }
  esconder(i: number): void { this.atores[i]?.esconder(); }
  desenhar(i: number, p: Pose, numeroNasCostas = true): void { this.ator(i).desenhar(p, numeroNasCostas); }
}

import * as THREE from 'three';
import { CORES_CABELO, type Aparencia } from '../data/aparencia';
import type { Gesto, Pose, Visual } from './bonecos';
import { Enfeites } from './enfeites';
import { CENTRO_CABECA, DESCANSO, ESPELHO, OSSOS, PAI, PARTES, type Cabecalho, type Clipe, type ParteCorpo } from './ossos';

/**
 * Atleta novo: uma malha contínua que dobra (`public/atleta.bin`, gerado por `scripts/atleta.ts`)
 * e movimentos captados de gente real. Aceita as mesmas chamadas do `Elenco` antigo: onde a pose
 * diz qual é o gesto, toca o movimento gravado; no resto (goleiro), dobra o corpo até os pontos da pose.
 */
const N = OSSOS.length;
interface Movimento extends Clipe { d: Int16Array }
export interface Pacote { niveis: { geo: THREE.BufferGeometry; i: Uint16Array; partes: Cabecalho['niveis'][number]['partes'] }[]; clipes: Map<string, Movimento> }

let pacote: Promise<Pacote> | null = null;
export function carregarAtleta(): Promise<Pacote> {
  return (pacote ??= fetch(`${import.meta.env.BASE_URL}atleta.bin`).then((r) => { if (!r.ok) throw new Error(`atleta.bin: ${r.status}`); return r.arrayBuffer(); }).then(abrir).catch((e: unknown) => { pacote = null; throw e; }));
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
const LADO_NPC: Aparencia['corte'][] = ['degrade', 'black', 'moicano', 'cacheado', 'topete', 'trancas', 'baixo', 'dreads', 'careca'];

class Ator {
  readonly grupo = new THREE.Group();
  private ossos = Array.from({ length: N }, () => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
  private esq = new THREE.Skeleton(this.ossos, DES.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
  private malha: THREE.SkinnedMesh; private borda: THREE.SkinnedMesh; private geo = new THREE.BufferGeometry();
  private enf: Enfeites;
  readonly uni = { uCor: { value: PARTES.map(() => new THREE.Color('#fff')) }, uFriso: { value: new THREE.Color('#fff') }, uFaixa: { value: new THREE.Color('#fff') }, uCabelo: { value: new THREE.Color('#111') }, uNumero: { value: null as THREE.Texture | null }, uRosto: { value: null as THREE.Texture | null }, uLuva: { value: 0 }, uPunho: { value: 0 }, uFrente: { value: 0 } };
  private numero = document.createElement('canvas'); private rosto = document.createElement('canvas');
  /** O que está na tela, em rotações do mundo. */
  private mostra = new Corpo(); private velho = new Corpo(); private tipo = ''; private t = 9; private dura = 0.2;
  private fase = 0; private xz: [number, number] | null = null; private vel = 0; private posse = v3();
  private pos = Array.from({ length: N }, v3);
  visual: { v: Visual; numero: number; corNumero: string; a: Aparencia | null } | null = null;

  constructor(private pac: Pacote, private degrade: THREE.Texture, mat: (u: Ator['uni']) => THREE.Material, contorno: THREE.Material, contornoCabelo: THREE.Material) {
    this.numero.width = this.numero.height = 256; this.rosto.width = 1024; this.rosto.height = 512;
    for (const [k, c] of [['uNumero', this.numero], ['uRosto', this.rosto]] as const) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (k === 'uRosto') t.wrapS = THREE.RepeatWrapping; this.uni[k].value = t; }
    this.malha = new THREE.SkinnedMesh(this.geo, mat(this.uni)); this.borda = new THREE.SkinnedMesh(this.geo, contorno);
    for (const m of [this.malha, this.borda]) { m.frustumCulled = false; m.bindMode = THREE.DetachedBindMode; m.bind(this.esq, new THREE.Matrix4()); this.grupo.add(m); }
    this.malha.castShadow = true; this.malha.receiveShadow = true;
    this.enf = new Enfeites(this.degrade); this.grupo.add(this.enf.cabeca);
    this.enf.cabeca.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.borda && m.material instanceof THREE.MeshToonMaterial) { const b = new THREE.Mesh(m.geometry, contornoCabelo); b.userData.borda = true; b.frustumCulled = false; queueMicrotask(() => m.add(b)); } });
    this.grupo.visible = false;
  }

  vestir(v: Visual, numero: number, corNumero: string, a: Aparencia | null, nivel: number): void {
    this.visual = { v, numero, corNumero, a };
    const h = (numero * 7 + v.pele.charCodeAt(2) + v.cabelo.charCodeAt(3)) >>> 0;
    const ap: Aparencia = a ?? { corte: v.luva ? 'degrade' : LADO_NPC[h % LADO_NPC.length]!, cor: Math.max(0, CORES_CABELO.findIndex((c) => c[1] === (v.cabelo === '#1b1512' ? '#17110e' : v.cabelo))), barba: (['sem', 'rala', 'cheia', 'cavanhaque', 'sem'] as const)[h % 5]!, cabeca: 'nada', brinco: 'sem', camisa: 'fora', manga: v.luva ? 'comprida' : 'curta', companhia: 'ninguem', pulso: 'livre' };
    const nv = this.pac.niveis[nivel]!, usa = new Set<ParteCorpo>(PARTES); usa.delete(ap.camisa === 'dentro' ? 'camisa' : 'camisaDentro');
    for (const [k, at] of Object.entries(nv.geo.attributes)) this.geo.setAttribute(k, at);
    // O calção que a camisa solta esconde sai da malha: dois panos colados piscam.
    const idx: number[] = [], y = nv.geo.attributes.position!, some = ap.camisa === 'dentro' ? 0.99 : 0.885;
    for (const p of nv.partes) { if (!usa.has(p.nome)) continue; for (let k = p.i0; k < p.i0 + p.i; k += 3) { const [a, b, c] = [nv.i[k]!, nv.i[k + 1]!, nv.i[k + 2]!]; if (p.nome !== 'calcao' || Math.min(y.getY(a), y.getY(b), y.getY(c)) < some) idx.push(a, b, c); } }
    this.geo.setIndex(new THREE.BufferAttribute(Uint16Array.from(idx), 1));
    const cor = CORES_CABELO[ap.cor]![1], c = this.uni.uCor.value, por = (p: ParteCorpo, x: string) => c[PARTES.indexOf(p)]!.set(x);
    por('pele', ap.manga === 'comprida' ? v.camisa : v.pele); por('cabeca', v.pele); por('mao', v.luva ?? (ap.pulso === 'luvas' ? '#23262f' : v.pele)); por('camisa', v.camisa); por('camisaDentro', v.camisa); por('gola', corNumero); por('calcao', v.calcao); por('meia', v.meiao); por('chuteira', v.chuteira);
    por('sola', new THREE.Color(v.chuteira).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6 ? '#2a2f3c' : '#f3f0e4');
    this.uni.uFriso.value.set(corNumero); this.uni.uFaixa.value.set(v.pele); this.uni.uCabelo.value.set(cor); this.uni.uLuva.value = v.luva ? 0.011 : ap.pulso === 'luvas' ? 0.003 : 0; this.uni.uPunho.value = ap.pulso === 'munhequeira' ? 1 : 0;
    this.enf.vestir({ ...ap, barba: ap.barba === 'longa' ? 'longa' : 'sem', camisa: 'dentro', manga: 'curta', pulso: 'livre' }, v.camisa, v.pele, true);
    this.pintarNumero(numero, corNumero, v.camisa); this.pintarRosto(ap, v.pele, cor);
  }
  private pintarNumero(n: number, cor: string, fundo: string): void {
    const x = this.numero.getContext('2d')!; x.clearRect(0, 0, 256, 256); x.font = "800 236px 'Barlow Condensed', 'Arial Narrow', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = fundo; x.lineWidth = 10; x.fillStyle = cor; x.fillText(String(n), 128, 140); this.uni.uNumero.value!.needsUpdate = true;
  }
  /** Rosto, barba e linha do cabelo em volta da cabeça: o meio da imagem é o nariz. */
  private pintarRosto(a: Aparencia, pele: string, cabelo: string): void {
    const x = this.rosto.getContext('2d')!, W = 1024, H = 512, X = (g: number) => W / 2 + (g / 180) * (W / 2), Y = (y: number) => H * (0.5 - y / 0.36), tom = (c: string, l: number) => `#${COR.set(c).offsetHSL(0, 0, l).getHexString()}`;
    x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round';
    const forma = (cor: string, pts: [number, number][], alfa = 1, borrao = 0) => { x.save(); x.globalAlpha = alfa; if (borrao) x.filter = `blur(${borrao}px)`; x.fillStyle = cor; x.beginPath(); pts.forEach(([g, y], i) => (i ? x.lineTo(X(g), Y(y)) : x.moveTo(X(g), Y(y)))); x.closePath(); x.fill(); x.restore(); };
    // Cabelo rente: entradas na testa, costeleta e nuca.
    if (a.corte !== 'careca') {
      const lado = (s: number): [number, number][] => [[s * 14, 0.082], [s * 34, 0.088], [s * 46, 0.066], [s * 56, 0.05], [s * 62, 0.012], [s * 70, -0.03], [s * 78, -0.024], [s * 84, 0.022], [s * 108, 0.03], [s * 118, -0.03], [s * 135, -0.075], [s * 200, -0.082]];
      const linha: [number, number][] = [...lado(-1).reverse(), ...lado(1), [200, 0.2], [-200, 0.2]], rente = a.corte === 'degrade' || a.corte === 'moicano' || a.corte === 'topete' || a.corte === 'lado' || a.corte === 'cascao';
      forma(cabelo, linha, rente ? 0.62 : 0.94, 1.5);
      if (rente) forma(cabelo, linha.map(([g, y]) => [g, Math.max(y, Math.abs(g) < 50 ? y : 0.045)]), 0.75, 9);
    }
    const mandibula = (s: number): [number, number][] => [[s * 74, -0.02], [s * 66, -0.05], [s * 52, -0.066], [s * 34, -0.06], [s * 20, -0.052]], boca: [number, number][] = [[-20, -0.052], [-10, -0.05], [0, -0.054], [10, -0.05], [20, -0.052]];
    const cheia: [number, number][] = [...mandibula(-1), ...boca, ...mandibula(1).reverse(), [78, -0.1], [60, -0.17], [-60, -0.17], [-78, -0.1]];
    if (a.barba === 'rala') forma(cabelo, cheia, 0.34, 4); if (a.barba === 'cheia' || a.barba === 'longa') forma(cabelo, cheia, 0.95, 1.5);
    if (a.barba === 'fina') { x.strokeStyle = cabelo; x.lineWidth = 9; x.beginPath(); [[-74, -0.02], [-66, -0.075], [-40, -0.11], [0, -0.128], [40, -0.11], [66, -0.075], [74, -0.02]].forEach(([g, y], i) => (i ? x.lineTo(X(g!), Y(y!)) : x.moveTo(X(g!), Y(y!)))); x.stroke(); }
    if (a.barba === 'cavanhaque') forma(cabelo, [[-21, -0.054], [0, -0.05], [21, -0.054], [24, -0.1], [14, -0.15], [-14, -0.15], [-24, -0.1]], 0.95, 1);
    if (a.barba === 'queixo') forma(cabelo, [[-11, -0.1], [11, -0.1], [13, -0.15], [-13, -0.15]], 0.95, 1);
    if (a.barba === 'bigode' || a.barba === 'fina') forma(cabelo, [[-24, -0.075], [-14, -0.056], [0, -0.06], [14, -0.056], [24, -0.075], [12, -0.071], [0, -0.071], [-12, -0.071]], 0.95, 0.8);
    // Boca, com o lábio um pouco mais escuro que a pele.
    if (a.barba !== 'sem' && a.barba !== 'rala' && a.barba !== 'queixo') forma(tom(pele, -0.02), [[-17, -0.077], [0, -0.073], [17, -0.077], [11, -0.093], [-11, -0.093]], 1, 1);
    x.strokeStyle = '#3a1c18'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-14), Y(-0.078)); x.quadraticCurveTo(X(0), Y(-0.091), X(14), Y(-0.078)); x.stroke();
    x.strokeStyle = tom(pele, -0.1); x.lineWidth = 4; x.beginPath(); x.moveTo(X(-7), Y(-0.098)); x.quadraticCurveTo(X(0), Y(-0.102), X(7), Y(-0.098)); x.stroke();
    for (const s of [-1, 1]) {
      forma('#d9553f', Array.from({ length: 12 }, (_, i) => [s * 37 + Math.cos(i * 0.5236) * 10, -0.045 + Math.sin(i * 0.5236) * 0.016] as [number, number]), 0.2, 7);
      const cx = X(s * 23), cy = Y(0.004);
      x.fillStyle = '#fffdf6'; x.beginPath(); x.ellipse(cx, cy, 29, 25, 0, 0, 7); x.fill();
      x.fillStyle = '#3b2314'; x.beginPath(); x.arc(cx - s * 2, cy + 1, 18, 0, 7); x.fill(); x.fillStyle = '#0c0b10'; x.beginPath(); x.arc(cx - s * 2, cy + 1, 10, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - s * 2 - 6, cy - 7, 5.5, 0, 7); x.fill();
      x.strokeStyle = '#15121a'; x.lineWidth = 7; x.beginPath(); x.ellipse(cx, cy + 2, 31, 28, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
      x.strokeStyle = tom(pele, -0.14); x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy, 29, 26, 0, 0.45, Math.PI - 0.45); x.stroke();
      x.strokeStyle = COR.set(cabelo).getHSL({ h: 0, s: 0, l: 0 }).l > 0.45 ? tom(cabelo, -0.22) : cabelo; x.lineWidth = 11; x.beginPath(); x.moveTo(X(s * 12), Y(0.047)); x.quadraticCurveTo(X(s * 24), Y(0.068), X(s * 37), Y(0.046)); x.stroke();
    }
    this.uni.uRosto.value!.needsUpdate = true;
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
    Qa.setFromAxisAngle(CIMA, g.giro); if (g.inclina) Qa.multiply(Qb.setFromAxisAngle(FRENTE, g.inclina));
    for (let i = 0; i < N; i++) c.rot[i]!.premultiply(PAI[i]! < 0 ? Qa : c.rot[PAI[i]!]!);
    if (g.tipo === 'comemora') this.bracosNoAlto(g);
    if (g.tipo === 'lamento') this.maosNaCabeca();
    if (g.olha) this.olhar(g.olha); else if (g.tipo === 'parado') this.olhar(Vf.set(g.x - Math.sin(g.giro) * 9, 1.4, g.z - Math.cos(g.giro) * 9));
    c.raiz.applyAxisAngle(CIMA, g.giro); c.raiz.x += g.x; c.raiz.y += g.y ?? 0; c.raiz.z += g.z;
  }
  /** Gira o membro (dois ossos) para uma direção no espaço do peito. */
  private apontar(osso: number, dx: number, dy: number, dz: number, k: number): void {
    const c = this.mostra; Va.copy(DES[osso + 1]!).sub(DES[osso]!).normalize(); Vb.set(dx, dy, dz).normalize(); Qb.setFromUnitVectors(Va, Vb).premultiply(c.rot[2]!); c.rot[osso]!.slerp(Qb, k);
  }
  private bracosNoAlto(g: Gesto): void { const b = Math.sin(g.t * 7) * 0.12; for (const s of [-1, 1]) { const o = s < 0 ? 6 : 10; this.apontar(o, s * 0.72, 0.75 + b * s, -0.12, 0.95); this.apontar(o + 1, s * 0.36, 1, -0.3, 0.95); this.mostra.rot[o + 2]!.copy(this.mostra.rot[o + 1]!); } }
  private maosNaCabeca(): void { for (const s of [-1, 1]) { const o = s < 0 ? 6 : 10; this.apontar(o, s * 0.72, 0.62, -0.5, 1); this.apontar(o + 1, -s * 0.78, 0.55, 0.32, 1); this.mostra.rot[o + 2]!.copy(this.mostra.rot[o + 1]!); } }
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
    this.enf.posicionar(Ma.compose(Va, c.rot[4]!, ESC)); this.posse.copy(this.pos[0]!);
  }
  esconder(): void { this.grupo.visible = false; this.cortar(); }
  get passadaAtual(): number { return this.fase; }
}
const UM = new THREE.Vector3(1, 1, 1), ESC = new THREE.Vector3(0.845, 0.845, 0.862), CIMA = new THREE.Vector3(0, 1, 0), FRENTE = new THREE.Vector3(0, 0, -1), EU = new THREE.Euler();
const Qa = quat(), Qb = quat(), Va = v3(), Vb = v3(), Vc = v3(), Vd = v3(), Ve = v3(), Vf = v3(), A = v3(), F = v3(), D = v3(), polo = v3(), Bx = v3(), Bz = v3(), Ma = new THREE.Matrix4(), Mb = new THREE.Matrix4(), Mc = new THREE.Matrix4(), Cb = new Corpo(), Cx = new Corpo();
function base(cima: THREE.Vector3, frente: THREE.Vector3, out: THREE.Quaternion): void { Bz.copy(frente).negate(); Bx.crossVectors(cima, Bz).normalize(); Bz.crossVectors(Bx, cima); out.setFromRotationMatrix(Mc.makeBasis(Bx, cima, Bz)); }
function eixo(d: THREE.Vector3, ref: THREE.Vector3, m: THREE.Matrix4): void { Bz.copy(ref).addScaledVector(d, -ref.dot(d)); if (Bz.lengthSq() < 1e-4) Bz.set(0, 1, 0).addScaledVector(d, -d.y); Bz.normalize(); Bx.crossVectors(d, Bz).normalize(); m.makeBasis(Bx, d, Bz); }

function rampa(): THREE.DataTexture {
  const d = new Uint8Array(64); for (let i = 0; i < 64; i++) { const x = i / 63, s = (a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b); d[i] = 92 + 78 * s(0.44, 0.56) + 85 * s(0.68, 0.82); }
  const t = new THREE.DataTexture(d, 64, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function material(g: THREE.Texture, u: Ator['uni']): THREE.Material {
  const m = new THREE.MeshToonMaterial({ gradientMap: g });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 extra; varying vec4 vEx; varying vec3 vRe; varying vec3 vNr; uniform float uLuva;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEx = vec4(extra.x, extra.yz / 255., 0.); vRe = position; vNr = normal; if (abs(extra.x - 2.) < .5) transformed += normal * uLuva;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vEx; varying vec3 vRe; varying vec3 vNr; uniform vec3 uCor[${PARTES.length}]; uniform vec3 uFriso; uniform vec3 uFaixa; uniform vec3 uCabelo; uniform sampler2D uNumero; uniform sampler2D uRosto; uniform float uPunho; uniform float uFrente;`)
      .replace('#include <map_fragment>', `
int zona = int(vEx.x + .5); vec3 tinta = uCor[zona]; float f = vEx.y * .1;
if (zona == 0) { if (vRe.y < .9 && abs(vRe.x) < .24) tinta = uFaixa; else if (uPunho > .5 && abs(vRe.x) > .435 && abs(vRe.x) < .475) tinta = vec3(.95); }
if (zona == 1) { vec2 uv = vec2(.5 + atan(vRe.x, -(vRe.z + .002)) / 6.28318, .5 + (vRe.y - ${CENTRO_CABECA[1]}) / .335); vec4 r = textureLod(uRosto, uv, max(0., log2(length(fwidth(vRe)) * 1100.))); tinta = mix(tinta, r.rgb, r.a); }
if (zona == 3 || zona == 4) { if (vEx.y < .99) tinta = dot(vNr, vec3(sign(vRe.x) * .62, -.78, .03)) > .6 ? tinta * .45 : mix(tinta, uFriso, step(f, .017) * step(.004, f));
  bool atras = vNr.z > .2; vec2 uv = atras ? vec2(.5 + vRe.x / .235, (vRe.y - 1.125) / .235) : vec2(.5 - vRe.x / .15, (vRe.y - 1.18) / .15);
  if (abs(vNr.z) > .2 && abs(vRe.x) < .14 && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) { vec4 n = texture2D(uNumero, uv, -.5); tinta = mix(tinta, uFriso, n.a); } }
if (zona == 6) tinta = vNr.y < -.75 ? tinta * .5 : mix(tinta, uFriso, step(f, .02) * step(.008, f));
if (zona == 7) tinta = mix(tinta, uFriso, step(f, .03) * step(.012, f));
diffuseColor.rgb *= tinta; float sombra = vEx.z;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.indirectDiffuse *= mix(.45, 1., sombra); reflectedLight.directDiffuse *= mix(.6, 1., sombra);
float beira = pow(1. - max(0., dot(normalize(vViewPosition), normal)), 3.); reflectedLight.directDiffuse += diffuseColor.rgb * beira * .55 * max(0., normal.y * .6 + .5);`);
  };
  m.customProgramCacheKey = () => 'atleta-novo';
  return m;
}
/** Linha de tinta em volta, como nos desenhos do Perfil. */
function contorno(corpo: boolean): THREE.Material {
  const m = new THREE.MeshBasicMaterial({ color: '#101a2b', side: THREE.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = (corpo ? 'attribute vec4 extra;\n' : 'const vec4 extra = vec4(0.);\n') + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec3 nb = normalize(normalMatrix * NB); float esp = clamp(-mvPosition.z * .0016, .0035, .011) * (1. - semBorda * 2.); mvPosition.xyz += nb * esp; gl_Position = projectionMatrix * mvPosition;')
    .replace('#include <skinning_vertex>', 'vec3 NB = normal; float semBorda = extra.w;\n#include <skinning_vertex>\n#ifdef USE_SKINNING\nNB = (skinMatrixN() * vec4(normal, 0.)).xyz;\n#endif')
    .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\nmat4 skinMatrixN() { return skinWeight.x * getBoneMatrix(skinIndex.x) + skinWeight.y * getBoneMatrix(skinIndex.y) + skinWeight.z * getBoneMatrix(skinIndex.z) + skinWeight.w * getBoneMatrix(skinIndex.w); }\n#endif'); };
  m.customProgramCacheKey = () => `atleta-borda-${corpo}`;
  return m;
}

export class ElencoNovo {
  readonly grupo = new THREE.Group();
  private atores: Ator[]; private degrade = rampa(); private linha = contorno(true); private linhaCabelo = contorno(false);
  constructor(private pac: Pacote, readonly max: number) { this.atores = new Array<Ator>(max); }
  private ator(i: number): Ator { let a = this.atores[i]; if (!a) { a = this.atores[i] = new Ator(this.pac, this.degrade, (u) => material(this.degrade, u), this.linha, this.linhaCabelo); this.grupo.add(a.grupo); } return a; }
  passo(dt: number): void { for (const a of this.atores) a?.passo(dt); }
  /** Em que ponto da passada está: 0 é o pé direito lá na frente. */
  passada(i: number): number { return this.atores[i]?.passadaAtual ?? 0; }
  /** Onde o corpo está, em relação à bola, `t` segundos antes do contato (negativo). */
  corpoNoChute(t: number): { x: number; z: number } { ler(this.pac.clipes.get('chute')!, this.pac.clipes.get('chute')!.contato + t * 60, false, false, Cx); return { x: Cx.raiz.x, z: Cx.raiz.z }; }
  cortar(): void { for (const a of this.atores) a?.cortar(); }
  vestir(i: number, v: Visual, numero: number, corNumero: string, enfeite: Aparencia | null = null): void { this.ator(i).vestir(v, numero, corNumero, enfeite, i === 0 ? 0 : 1); }
  trocar(para: number, de: number): void { const o = this.ator(de).visual; if (o) this.vestir(para, o.v, o.numero, o.corNumero, o.a); }
  esconder(i: number): void { this.atores[i]?.esconder(); }
  desenhar(i: number, p: Pose, numeroNasCostas = true): void { this.ator(i).desenhar(p, numeroNasCostas); }
}

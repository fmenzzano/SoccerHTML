/**
 * Gera `src/assets/atleta.bin`: corpo do atleta novo (superfície contínua, com peso nos ossos) e movimentos
 * de gente real, da base da Carnegie Mellon (mocap.cs.cmu.edu), convertidos para o nosso esqueleto.
 * Uso: npx tsx scripts/atleta.ts <pasta com os .bvh>. Os arquivos estão em github.com/una-dinosauria/cmu-mocap.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Quaternion, Vector3, Euler, MathUtils } from 'three';
import { CENTRO_CABECA, DESCANSO, ESCALA_CABECA, OSSOS, PAI, PARTES, type Cabecalho, type Clipe, type ParteCorpo } from '../src/scene/ossos';

type V = [number, number, number];
type Sdf = (x: number, y: number, z: number) => number;
const { hypot, abs, max, min, sin } = Math;
const ss = (a: number, b: number, v: number) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const uniao = (a: number, b: number, k: number) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
/** Barra de roupa: canto vivo, e os vértices encostam nele (ver `cortes`). */
const BARRA = 0.003;
const corta = (a: number, b: number, k: number) => -uniao(-a, -b, k);
/** Osso arredondado que muda de grossura. */
const cone = (x: number, y: number, z: number, a: V, b: V, r1: number, r2: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)));
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - r1 - (r2 - r1) * t;
};
const ovo = (x: number, y: number, z: number, c: V, r: V) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = hypot(a, b, d), k1 = hypot(a / r[0], b / r[1], d / r[2]); return k1 < 1e-9 ? -min(...r) : (k0 * (k0 - 1)) / k1; };
const curva = (pts: number[][], y: number, k: number) => { let i = 0; while (i < pts.length - 2 && pts[i + 1]![0]! < y) i++; const a = pts[i]!, b = pts[i + 1]!; return a[k]! + (b[k]! - a[k]!) * ss(a[0]!, b[0]!, y); };

const J = (n: string) => DESCANSO[OSSOS.indexOf(n as never)]! as unknown as V;
const OMBRO = J('bracoD'), COTOVELO = J('anteD'), PULSO = J('maoD'), COXA = J('coxaD'), JOELHO = J('canelaD'), TORNOZELO = J('peD');
const entre = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const versor = (a: V, b: V): V => { const d = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d]; };
const DB = versor(OMBRO, COTOVELO), DA = versor(COTOVELO, PULSO), DC = versor(COXA, JOELHO);
/** Quanto o ponto anda na direção `d` a partir de `a`. */
const ao = (x: number, y: number, z: number, a: V, d: V) => (x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2];

// ---------- Corpo ----------

/** Altura, meia largura, meia profundidade, desvio para trás. */
const TRONCO = [[0.8, 0.156, 0.11, 0.006], [0.9, 0.154, 0.113, 0.008], [1.0, 0.142, 0.102, 0.003], [1.1, 0.141, 0.1, -0.002], [1.22, 0.163, 0.114, 0.002], [1.33, 0.182, 0.124, 0.006], [1.41, 0.166, 0.106, 0.014], [1.455, 0.122, 0.086, 0.016], [1.5, 0.078, 0.07, 0.014], [1.6, 0.05, 0.05, 0.01]];
const tronco: Sdf = (x, y, z) => { const a = curva(TRONCO, y, 1), b = curva(TRONCO, y, 2), c = z - curva(TRONCO, y, 3), q = (abs(x / a) ** 2.35 + abs(c / b) ** 2.35) ** (1 / 2.35); return (q - 1) * min(a, b) * 0.92; };
const MANGA = 0.172;
const mangaInteira: Sdf = (x, y, z) => uniao(cone(x, y, z, [0.176, 1.402, 0.013], entre(OMBRO, COTOVELO, 0.95), 0.066, 0.08), ovo(x, y, z, [0.186, 1.385, 0.01], [0.058, 0.07, 0.066]), 0.04);
const pManga: Sdf = (x, y, z) => ao(abs(x), y, z, OMBRO, DB) - MANGA;
const manga: Sdf = (x, y, z) => corta(mangaInteira(x, y, z), pManga(x, y, z), BARRA);
const pGola: Sdf = (_x, y, z) => y - 1.505 + 0.24 * max(0, -z);
const pregas = (x: number, y: number, z: number) => 0.0014 * sin(y * 46 + abs(x) * 30 + z * 20) * ss(1.34, 1.12, y);
const quadrilCalcao: Sdf = (x, y, z) => { const X = abs(x), a = entre(COXA, JOELHO, 0.02), b = entre(COXA, JOELHO, 0.72); return uniao(uniao(tronco(x, y, z) - 0.006, ovo(X, y, z, [0.066, 0.9, 0.036], [0.09, 0.09, 0.086]), 0.05), cone(X, y, z, a, [b[0] + 0.008, b[1], b[2]], 0.083, 0.098), 0.05); };
const camisa = (barra: number, solta: number): Sdf => (x, y, z) => {
  const X = abs(x), folga = 0.006 + solta * ss(1.3, 1.06, y);
  let d = uniao(solta > 0.015 ? uniao(tronco(x, y, z) - folga, quadrilCalcao(x, y, z) - 0.007 + ss(0.93, 1.02, y) * 0.03, 0.05) : tronco(x, y, z) - folga, cone(X, y, z, [0.02, 1.44, 0.014], [0.15, 1.4, 0.014], 0.048, 0.056), 0.05);
  d = uniao(d, manga(X, y, z), 0.04) + pregas(x, y, z);
  return corta(corta(d, barra - y, BARRA), pGola(x, y, z), BARRA);
};
const COMPRIDO = 0.262, pCalcao: Sdf = (x, y, z) => ao(abs(x), y, z, COXA, DC) - COMPRIDO;
const pernaCalcao: Sdf = (x, y, z) => { const a = entre(COXA, JOELHO, 0.02), b = entre(COXA, JOELHO, 0.72); return cone(abs(x), y, z, a, [b[0] + 0.008, b[1], b[2]], 0.083, 0.098) + 0.002 * sin(y * 26 + Math.atan2(z, abs(x) - 0.1) * 3); };
const calcao: Sdf = (x, y, z) => {
  const X = abs(x), cos_ = corta(corta(tronco(x, y, z) - 0.006, y - 1.012, 0.02), 0.845 - y, 0.05);
  return uniao(uniao(cos_, ovo(X, y, z, [0.066, 0.9, 0.036], [0.09, 0.09, 0.086]), 0.05), corta(pernaCalcao(x, y, z), pCalcao(x, y, z), BARRA), 0.05);
};
const pernaNua: Sdf = (x, y, z) => { const X = abs(x); let d = cone(X, y, z, entre(COXA, JOELHO, 0.46), JOELHO, 0.074, 0.057); d = uniao(d, ovo(X, y, z, [0.1, 0.67, -0.02], [0.062, 0.12, 0.058]), 0.05); d = uniao(d, ovo(X, y, z, [JOELHO[0], JOELHO[1] + 0.006, -0.034], [0.041, 0.047, 0.032]), 0.03);
  // Músculos da coxa: a gota de dentro do joelho e o lado de fora.
  d = uniao(d, ovo(X, y, z, [0.083, 0.56, -0.03], [0.026, 0.045, 0.026]), 0.022); d = uniao(d, ovo(X, y, z, [0.142, 0.64, -0.008], [0.03, 0.09, 0.044]), 0.03); return uniao(d, cone(X, y, z, JOELHO, entre(JOELHO, TORNOZELO, 0.3), 0.053, 0.05), 0.03); };
const TOPO_MEIA = 0.437;
const meiaInteira: Sdf = (x, y, z) => {
  const X = abs(x); let d = cone(X, y, z, entre(JOELHO, TORNOZELO, 0.06), entre(JOELHO, TORNOZELO, 0.98), 0.059, 0.041);
  d = uniao(d, ovo(X, y, z, [0.111, 0.34, 0.03], [0.052, 0.115, 0.05]), 0.045); d = uniao(d, ovo(X, y, z, [0.111, 0.3, -0.018], [0.043, 0.16, 0.042]), 0.03);
  d = uniao(d, ovo(X, y, z, [0.094, 0.335, 0.034], [0.034, 0.08, 0.038]), 0.025) - 0.003 * ss(TOPO_MEIA - 0.05, TOPO_MEIA - 0.02, y);
  return d;
};
const meia: Sdf = (x, y, z) => corta(meiaInteira(x, y, z), y - TOPO_MEIA, BARRA);
const pe: Sdf = (x, y, z) => {
  const X = abs(x) - 0.116; let d = ovo(X, y, z, [0, 0.05, 0.028], [0.04, 0.05, 0.052]);
  d = uniao(d, ovo(X, y, z, [0.003, 0.043, -0.05], [0.043, 0.041, 0.085]), 0.04); d = uniao(d, ovo(X, y, z, [0.004, 0.035, -0.125], [0.047, 0.032, 0.062]), 0.04);
  return corta(uniao(d, cone(X, y, z, [0, 0.07, 0.02], [0, 0.125, 0.014], 0.044, 0.046), 0.03), y - 0.128 + 0.35 * max(0, z - 0.02), 0.008);
};
const chuteira: Sdf = (x, y, z) => corta(pe(x, y, z) - 0.003, 0.004 - y, 0.008);
const bracoNu: Sdf = (x, y, z) => {
  const X = abs(x); let d = cone(X, y, z, entre(OMBRO, COTOVELO, 0.4), COTOVELO, 0.05, 0.041);
  // Bíceps na frente e tríceps atrás, deitados ao longo do braço.
  const m = (t: number, dz: number): V => { const q = entre(OMBRO, COTOVELO, t); return [q[0], q[1], q[2] + dz]; };
  d = uniao(d, cone(X, y, z, m(0.45, -0.013), m(0.74, -0.012), 0.04, 0.036), 0.03); d = uniao(d, cone(X, y, z, m(0.4, 0.016), m(0.7, 0.014), 0.038, 0.034), 0.025);
  d = uniao(d, cone(X, y, z, COTOVELO, entre(COTOVELO, PULSO, 0.36), 0.04, 0.045), 0.03);
  return uniao(d, cone(X, y, z, entre(COTOVELO, PULSO, 0.36), PULSO, 0.043, 0.027), 0.03);
};
/** Mão meio fechada, com dedos separados e polegar. */
const mao: Sdf = (x, y, z) => {
  const X = abs(x), q = (t: number, lado: number, fora = 0): V => [PULSO[0] + DA[0] * t + DA[1] * fora, PULSO[1] + DA[1] * t - DA[0] * fora, PULSO[2] + DA[2] * t + lado];
  let d = cone(X, y, z, q(-0.02, 0), q(0.03, 0), 0.027, 0.03); d = uniao(d, uniao(cone(X, y, z, q(0.045, -0.018), q(0.075, -0.02), 0.024, 0.02), cone(X, y, z, q(0.045, 0.018), q(0.075, 0.02), 0.024, 0.019), 0.02), 0.025);
  [-0.034, -0.0115, 0.0115, 0.032].forEach((s, i) => { const c = [0.052, 0.06, 0.057, 0.046][i]!; const m = q(0.08 + c * 0.45, s, 0.012), f = q(0.08 + c * 0.75, s, 0.036); d = uniao(d, uniao(cone(X, y, z, q(0.07, s), m, 0.0125, 0.0118), cone(X, y, z, m, f, 0.0118, 0.0105), 0.006), 0.009); });
  return uniao(d, uniao(cone(X, y, z, q(0.018, -0.022), q(0.052, -0.05, 0.012), 0.017, 0.0135), cone(X, y, z, q(0.052, -0.05, 0.012), q(0.08, -0.052, 0.026), 0.0135, 0.0115), 0.008), 0.014);
};
const C = CENTRO_CABECA as unknown as V, MENOR = ESCALA_CABECA;
const cabeca: Sdf = (x, y, z) => uniao(cranio(x / MENOR, C[1] + (y - C[1]) / MENOR, C[2] + (z - C[2]) / MENOR) * MENOR, uniao(cone(x, y, z, [0, 1.44, 0.016], [0, 1.6, 0.012], 0.062, 0.056), cone(abs(x), y, z, [0.012, 1.45, 0.02], [0.046, 1.6, 0.022], 0.03, 0.026), 0.03), 0.03);
const cranio: Sdf = (x, y, z) => {
  const X = abs(x), c = C; let d = ovo(x, y, z, [0, c[1] + 0.012, c[2] + 0.006], [0.128, 0.142, 0.138]);
  d = uniao(d, ovo(x, y, z, [0, c[1] - 0.066, c[2] - 0.034], [0.097, 0.083, 0.095]), 0.06);
  d = uniao(d, ovo(x, y, z, [0, c[1] - 0.124, c[2] - 0.075], [0.036, 0.026, 0.036]), 0.045);
  d = uniao(d, ovo(X, y, z, [0.062, c[1] - 0.045, c[2] - 0.09], [0.038, 0.034, 0.034]), 0.04);
  d = uniao(d, uniao(ovo(x, y, z, [0, c[1] - 0.034, c[2] - 0.139], [0.021, 0.018, 0.024]), cone(x, y, z, [0, c[1] + 0.012, c[2] - 0.124], [0, c[1] - 0.028, c[2] - 0.142], 0.009, 0.014), 0.015), 0.018);
  d = uniao(d, ovo(X, y, z, [0.047, c[1] + 0.034, c[2] - 0.112], [0.036, 0.009, 0.014]), 0.03);
  d = uniao(d, corta(ovo(X, y, z, [0.129, c[1] - 0.018, c[2] + 0.012], [0.015, 0.037, 0.026]), -ovo(X, y, z, [0.146, c[1] - 0.016, c[2] + 0.004], [0.011, 0.022, 0.015]), 0.006), 0.012);
  return d;
};

interface Peca { nome: ParteCorpo; f: Sdf; caixa: [V, V]; passo: number; dobra: boolean; faixa(x: number, y: number, z: number): number; /** Planos em que o pano termina, e o pano sem o corte. */ cortes?: [plano: Sdf, inteiro: Sdf][] }
const nada = () => 1;
const naManga = (x: number, y: number) => abs(x) > 0.2 && y > 1.15;
const roupa = (nome: ParteCorpo, barra: number, solta: number): Peca => {
  const f = camisa(barra, solta), semBarra = camisa(-9, solta), reta: Sdf = (x, y, z) => (y < barra + 0.03 ? semBarra(x, y, z) : 1);
  return { nome, f, caixa: [[-0.38, barra - 0.05, -0.2], [0.38, 1.56, 0.2]], passo: 0.0125, dobra: false, faixa: (x, y, z) => (naManga(x, y) ? -pManga(x, y, z) : y - barra),
    cortes: [[(_x, y) => barra - y, reta], [(x, y, z) => (naManga(x, y) ? pManga(x, y, z) : 1), (x, y, z) => mangaInteira(abs(x), y, z)], [pGola, (x, y, z) => tronco(x, y, z) - 0.006]] };
};
const PECAS: Peca[] = [
  { nome: 'pele', f: (x, y, z) => min(bracoNu(x, y, z), pernaNua(x, y, z)), caixa: [[0, 0.36, -0.13], [0.55, 1.38, 0.13]], passo: 0.0125, dobra: true, faixa: nada },
  { nome: 'cabeca', f: cabeca, caixa: [[-0.18, 1.44, -0.22], [0.18, 1.85, 0.18]], passo: 0.0105, dobra: false, faixa: nada },
  { nome: 'mao', f: mao, caixa: [[0.4, 0.82, -0.11], [0.66, 1.07, 0.08]], passo: 0.0068, dobra: true, faixa: nada },
  roupa('camisa', 0.862, 0.026), roupa('camisaDentro', 0.965, 0.012),
  { nome: 'calcao', f: calcao, caixa: [[-0.27, 0.6, -0.2], [0.27, 1.05, 0.22]], passo: 0.0125, dobra: false, faixa: (x, y, z) => -pCalcao(x, y, z), cortes: [[pCalcao, pernaCalcao]] },
  { nome: 'meia', f: meia, caixa: [[0.03, 0.05, -0.1], [0.2, 0.47, 0.12]], passo: 0.0105, dobra: true, faixa: (_x, y) => TOPO_MEIA - y, cortes: [[(_x, y) => y - TOPO_MEIA, meiaInteira]] },
  { nome: 'chuteira', f: chuteira, caixa: [[0.05, -0.03, -0.22], [0.19, 0.16, 0.11]], passo: 0.0085, dobra: true, faixa: nada },
];
const todo: Sdf = (x, y, z) => min(PECAS[0]!.f(x, y, z), cabeca(x, y, z), mao(x, y, z), PECAS[4]!.f(x, y, z), calcao(x, y, z), meia(x, y, z), chuteira(x, y, z));

/** Redes de superfície: uma malha lisa a partir da função de distância. */
function malhar(q: Peca, passo: number): { pos: V[]; tri: number[]; nor: (V | null)[] } {
  const [a, b] = q.caixa, n = [0, 1, 2].map((i) => Math.ceil((b[i]! - a[i]!) / passo) + 2) as V, id = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k);
  const d = new Float32Array(n[0] * n[1] * n[2]), o = a.map((v) => v - passo * 0.5) as V;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) d[id(i, j, k)] = q.f(o[0] + i * passo, o[1] + j * passo, o[2] + k * passo);
  const pos: V[] = [], nor: (V | null)[] = [], tri: number[] = [], qual = new Int32Array(d.length).fill(-1);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let s = 0; const c: V = [0, 0, 0];
    for (let e = 0; e < 12; e++) {
      const eixo = e >> 2, u = e & 1, v = (e >> 1) & 1, p = [0, 0, 0]; p[(eixo + 1) % 3] = u; p[(eixo + 2) % 3] = v; const r = p.slice(); r[eixo] = 1;
      const da = d[id(i + p[0]!, j + p[1]!, k + p[2]!)]!, db = d[id(i + r[0]!, j + r[1]!, k + r[2]!)]!;
      if (da < 0 === db < 0) continue;
      const t = da / (da - db); s++; for (let x = 0; x < 3; x++) c[x as 0] += p[x]! + (r[x]! - p[x]!) * t;
    }
    if (!s) continue;
    qual[id(i, j, k)] = pos.length;
    const p: V = [o[0] + (i + c[0] / s) * passo, o[1] + (j + c[1] / s) * passo, o[2] + (k + c[2] / s) * passo];
    // Encosta o vértice na superfície de verdade.
    for (let x = 0; x < 2; x++) { const g = normal(q.f, p), f = max(-passo * 0.4, min(passo * 0.4, q.f(...p))); for (let y = 0; y < 3; y++) p[y as 0] -= g[y]! * f; }
    // Perto da barra, vai para cima dela: a borda da roupa sai reta em vez de serrilhada.
    let nb: V | null = null;
    for (const [plano, inteiro] of q.cortes ?? []) {
      if (abs(plano(...p)) > passo * 0.7) continue;
      const cola = () => { const g = normal(plano, p), v = plano(...p); for (let y = 0; y < 3; y++) p[y as 0] -= g[y]! * v; return g; };
      let g = cola(); if (abs(inteiro(...p)) > passo * 0.8) continue;
      for (let x = 0; x < 4; x++) { const h = normal(inteiro, p), e = h[0] * g[0] + h[1] * g[1] + h[2] * g[2], t = h.map((v, y) => v - g[y]! * e), l = max(0.2, t[0]! ** 2 + t[1]! ** 2 + t[2]! ** 2), v = max(-passo, min(passo, inteiro(...p))) / l; for (let y = 0; y < 3; y++) p[y as 0] -= t[y]! * v; g = cola(); }
      nb = normal(inteiro, p);
    }
    pos.push(p); nor.push(nb);
  }
  const quad = (a: number, b: number, c: number, e: number, vira: boolean) => { if (min(a, b, c, e) < 0) return; if (vira) tri.push(a, c, b, a, e, c); else tri.push(a, b, c, a, c, e); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = d[id(i, j, k)]! < 0;
    if (s !== d[id(i + 1, j, k)]! < 0) quad(qual[id(i, j - 1, k - 1)]!, qual[id(i, j, k - 1)]!, qual[id(i, j, k)]!, qual[id(i, j - 1, k)]!, !s);
    if (s !== d[id(i, j + 1, k)]! < 0) quad(qual[id(i - 1, j, k - 1)]!, qual[id(i - 1, j, k)]!, qual[id(i, j, k)]!, qual[id(i, j, k - 1)]!, !s);
    if (s !== d[id(i, j, k + 1)]! < 0) quad(qual[id(i - 1, j - 1, k)]!, qual[id(i, j - 1, k)]!, qual[id(i, j, k)]!, qual[id(i - 1, j, k)]!, !s);
  }
  return { pos, tri, nor };
}
function normal(f: Sdf, [x, y, z]: V, e = 0.0015): V { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }

/** Quanto cada osso puxa este ponto. */
function pesos(nome: ParteCorpo, x: number, y: number, z: number): [number, number][] {
  const w = new Array<number>(OSSOS.length).fill(0), X = abs(x), dir = x > 0, o = (n: string) => OSSOS.indexOf((n + (dir ? 'D' : 'E')) as never);
  const poe = (i: number, v: number) => { w[i]! += v; };
  if (nome === 'mao') { const p = ss(-0.03, 0.02, ao(X, y, z, PULSO, DA)); poe(o('mao'), p); poe(o('ante'), 1 - p); }
  else if (nome === 'chuteira' || nome === 'meia' || (nome === 'pele' && X < 0.24 && y < 0.88)) { const j = ss(0.555, 0.445, y), t = ss(0.135, 0.075, y) * (nome === 'meia' || nome === 'pele' ? 1 : 0) + (nome === 'chuteira' ? ss(0.15, 0.1, y) : 0); poe(o('coxa'), 1 - j); poe(o('canela'), j * (1 - t)); poe(o('pe'), j * t); }
  else if (nome === 'pele') { const c = ss(-0.05, 0.05, ao(X, y, z, COTOVELO, versor(OMBRO, PULSO))); poe(o('braco'), 1 - c); poe(o('ante'), c); }
  else if (nome === 'cabeca') { const c = ss(1.495, 1.575, y + z * 0.3); poe(3, 1 - c); poe(4, c); }
  else if (nome === 'calcao') { const u = ss(0.985, 0.8, y), g = 0.004 + 0.046 * ss(0.8, 0.87, y), s = ss(-g, g, x); poe(0, 1 - u); poe(16, u * s); poe(13, u * (1 - s)); }
  else {
    const f1 = ss(0.99, 1.13, y), f2 = ss(1.14, 1.3, y), f3 = ss(1.47, 1.56, y) * 0.6, barra = ss(0.985, 0.8, y), lado = ss(-0.05, 0.05, x);
    const p = ao(X, y, z, OMBRO, DB), fora = (X - OMBRO[0]) * DB[1] - (y - OMBRO[1]) * DB[0], a = ss(-0.055, 0.075, p) * ss(0.115, 0.19, X) * (1 - ss(0.066, 0.105, fora)), c = ss(0.04, 0.15, X) * ss(1.28, 1.4, y);
    const t = (1 - a) * (1 - c * 0.8);
    poe(o('braco'), a); poe(o('clavicula'), (1 - a) * c * 0.8);
    poe(0, t * (1 - f1) * (1 - barra)); poe(16, t * barra * lado); poe(13, t * barra * (1 - lado));
    poe(1, t * f1 * (1 - f2)); poe(2, t * f1 * f2 * (1 - f3)); poe(3, t * f1 * f2 * f3);
  }
  const r = w.map((v, i) => [i, v] as [number, number]).filter((e) => e[1] > 0.004).sort((p, q) => q[1] - p[1]).slice(0, 4), s = r.reduce((q, e) => q + e[1], 0);
  return r.map(([i, v]) => [i, v / s]);
}

const pedacos: Uint8Array[] = []; let tam = 0;
const grava = (a: ArrayBufferView) => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); pedacos.push(b); tam += b.length; const r = (4 - (tam % 4)) % 4; if (r) { pedacos.push(new Uint8Array(r)); tam += r; } };

function nivel(fator: number): Cabecalho['niveis'][number] {
  const P: number[] = [], N: number[] = [], B: number[] = [], W: number[] = [], E: number[] = [], I: number[] = [], partes: Cabecalho['niveis'][number]['partes'] = [];
  for (const q of PECAS) {
    const m = malhar(q, q.passo * fator), v0 = P.length / 3, i0 = I.length;
    const poe = (espelha: boolean) => {
      const base = P.length / 3;
      for (const [iv, p] of m.pos.entries()) {
        const n = m.nor[iv] ?? normal(q.f, p); let luz = 0;
        for (const [d, k] of [[0.012, 0.3], [0.03, 0.3], [0.06, 0.25], [0.11, 0.15]] as const) luz += k * max(0, 1 - max(0, todo(p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d)) / d);
        const s = espelha ? -1 : 1, x = p[0] * s, w = pesos(q.nome, x, p[1], p[2]);
        P.push(...[x, p[1], p[2]].map((v) => Math.round(v * 16000))); N.push(...[n[0] * s, n[1], n[2]].map((v) => Math.round(v * 127)), 0);
        let resto = 255; for (let i = 0; i < 4; i++) { B.push(w[i]?.[0] ?? 0); const v = i === 0 ? 0 : Math.round((w[i]?.[1] ?? 0) * 255); W.push(v); resto -= v; } W[W.length - 4] = resto;
        E.push(PARTES.indexOf(q.nome), Math.round(max(0, min(1, q.faixa(...p) / 0.1)) * 255), Math.round((1 - 0.72 * min(1, luz)) * 255), (q.nome === 'calcao' && p[1] > 0.862) || (q.nome === 'cabeca' && p[1] < 1.505) ? 1 : 0);
      }
      // Os panos ficam abertos embaixo, como roupa: sem a tampa que o corte deixa.
      const tampa = (k: number) => !!q.cortes && E[(base + m.tri[k]!) * 4 + 1] === 0;
      for (let i = 0; i < m.tri.length; i += 3) if (!(tampa(i) && tampa(i + 1) && tampa(i + 2))) I.push(base + m.tri[i]!, base + m.tri[i + (espelha ? 2 : 1)]!, base + m.tri[i + (espelha ? 1 : 2)]!);
    };
    poe(false); if (q.dobra) poe(true);
    partes.push({ nome: q.nome, v0, v: P.length / 3 - v0, i0, i: I.length - i0 });
  }
  const v = P.length / 3; if (v > 65535) throw new Error('vértices demais');
  grava(Int16Array.from(P)); grava(Int8Array.from(N)); grava(Uint8Array.from(B)); grava(Uint8Array.from(W)); grava(Uint8Array.from(E)); grava(Uint16Array.from(I));
  console.log('nível', fator, v, 'vértices', I.length / 3, 'triângulos', partes.map((p) => `${p.nome} ${p.v}`).join(', '));
  return { partes, v, i: I.length };
}

// ---------- Movimento ----------

interface Bvh { nomes: string[]; pai: number[]; desl: Vector3[]; canais: string[][]; dt: number; quadros: number[][] }
function lerBvh(arq: string): Bvh {
  const [cab, mov] = readFileSync(arq, 'utf8').split('MOTION') as [string, string], t = cab.split(/\s+/), b: Bvh = { nomes: [], pai: [], desl: [], canais: [], dt: 0, quadros: [] }, pilha: number[] = []; let c = -1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === 'ROOT' || t[i] === 'JOINT' || t[i] === 'End') { b.pai.push(pilha.at(-1) ?? -1); b.nomes.push(t[i] === 'End' ? `fim${b.nomes.length}` : t[i + 1]!); b.canais.push([]); c = b.nomes.length - 1; i++; }
    else if (t[i] === '{') pilha.push(c); else if (t[i] === '}') pilha.pop();
    else if (t[i] === 'OFFSET') { b.desl[c] = new Vector3(+t[i + 1]!, +t[i + 2]!, +t[i + 3]!); i += 3; }
    else if (t[i] === 'CHANNELS') { const n = +t[i + 1]!; b.canais[c] = t.slice(i + 2, i + 2 + n); i += 1 + n; }
  }
  const l = mov.trim().split('\n'); b.dt = +l[1]!.split(':')[1]!; b.quadros = l.slice(2).filter((x) => x.trim()).map((x) => x.trim().split(/\s+/).map(Number));
  return b;
}
const POR_OSSO = ['Hips', 'Spine', 'Spine1', 'Neck1', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
/** Osso que dá a direção de cada um, no nosso corpo e no gravado. */
const PONTA: Record<number, [number, string]> = { 6: [7, 'LeftForeArm'], 7: [8, 'LeftHand'], 10: [11, 'RightForeArm'], 11: [12, 'RightHand'], 13: [14, 'LeftLeg'], 14: [15, 'LeftFoot'], 16: [17, 'RightLeg'], 17: [18, 'RightFoot'] };
const V3 = (p: readonly number[]) => new Vector3(p[0], p[1], p[2]);
const MEIA_VOLTA = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI);
interface Quadro { raiz: Vector3; rot: Quaternion[] }

function converter(b: Bvh, q: number): Quadro {
  const v = b.quadros[q]!, G: Quaternion[] = []; let k = 0; const raiz = new Vector3();
  b.nomes.forEach((_, i) => { const r = new Quaternion(); for (const c of b.canais[i]!) { const x = v[k++]!; if (c.endsWith('position')) raiz['xyz'['XYZ'.indexOf(c[0]!)] as 'x'] = x; else r.multiply(new Quaternion().setFromAxisAngle(new Vector3(c[0] === 'X' ? 1 : 0, c[0] === 'Y' ? 1 : 0, c[0] === 'Z' ? 1 : 0), MathUtils.degToRad(x))); } G.push(b.pai[i]! < 0 ? r : G[b.pai[i]!]!.clone().multiply(r)); });
  const vira = (d: Vector3) => d.clone().applyQuaternion(MEIA_VOLTA);
  const glob = POR_OSSO.map((n, o) => {
    const j = b.nomes.indexOf(n), g = MEIA_VOLTA.clone().multiply(G[j]!).multiply(MEIA_VOLTA.clone().invert()), p = PONTA[o];
    let de: Vector3 | null = null, para: Vector3 | null = null;
    if (p) { de = V3(DESCANSO[p[0]]!).sub(V3(DESCANSO[o]!)); para = vira(b.desl[b.nomes.indexOf(p[1])]!); }
    else if (o === 15 || o === 18) { de = new Vector3(0, -0.06, -0.15); para = vira(b.desl[b.nomes.indexOf(o === 15 ? 'LeftToeBase' : 'RightToeBase')]!); }
    return de && para ? g.multiply(new Quaternion().setFromUnitVectors(de.normalize(), para.normalize())) : g;
  });
  // Mão segue o antebraço: na base, punho e dedos vêm com ruído.
  glob[8] = glob[7]!.clone(); glob[12] = glob[11]!.clone();
  const pernaB = [b.desl[b.nomes.indexOf('RightLeg')]!, b.desl[b.nomes.indexOf('RightFoot')]!].reduce((s, d) => s + d.length(), 0), pernaN = V3(DESCANSO[17]!).distanceTo(V3(DESCANSO[16]!)) + V3(DESCANSO[18]!).distanceTo(V3(DESCANSO[17]!));
  return { raiz: vira(raiz).multiplyScalar(pernaN / pernaB), rot: glob };
}
/** Posição de cada osso com estas rotações globais. */
function posicoes(q: Quadro): Vector3[] { const p: Vector3[] = []; q.rot.forEach((_, i) => { const m = PAI[i]!; p.push(m < 0 ? q.raiz.clone() : V3(DESCANSO[i]!).sub(V3(DESCANSO[m]!)).applyQuaternion(q.rot[m]!).add(p[m]!)); }); return p; }
const CALCANHAR = new Vector3(0, -0.088, 0.045), BICO = new Vector3(0, -0.088, -0.17);
const maisBaixo = (q: Quadro) => { const p = posicoes(q); return min(...[15, 18].flatMap((o) => [CALCANHAR, BICO].map((d) => d.clone().applyQuaternion(q.rot[o]!).add(p[o]!).y))); };
const giroY = (q: Quaternion) => new Euler().setFromQuaternion(q, 'YXZ').y;

const pasta = process.argv[2]!, clipes: Clipe[] = [];
function amostrar(arq: string, de: number, ate: number, fps = 60): Quadro[] {
  const b = lerBvh(join(pasta, `${arq}.bvh`)), n = Math.round((ate - de) * b.dt * fps), r: Quadro[] = [];
  for (let i = 0; i <= n; i++) { const x = de + i / (b.dt * fps), a = Math.floor(x), k = x - a, u = converter(b, min(a, b.quadros.length - 1)), w = converter(b, min(a + 1, b.quadros.length - 1)); r.push({ raiz: u.raiz.lerp(w.raiz, k), rot: u.rot.map((q, j) => q.slerp(w.rot[j]!, k)) }); }
  return r;
}
/** Vira o clipe para que ele ande para -z e comece na origem. */
function endireitar(q: Quadro[], ang: number): void { const r = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), ang); for (const x of q) { x.raiz.applyQuaternion(r); x.rot = x.rot.map((g) => r.clone().multiply(g)); } const o = q[0]!.raiz.clone(); o.y = 0; for (const x of q) x.raiz.sub(o); }
/** Sola no gramado: nivela o clipe e não deixa o pé afundar. */
function pisar(q: Quadro[]): void { const b = q.map(maisBaixo), ord = b.slice().sort((a, c) => a - c), piso = ord[Math.floor(ord.length * 0.25)]!; q.forEach((x, i) => { x.raiz.y -= piso + min(0, b[i]! - piso); }); }
function guardar(nome: string, q: Quadro[], passada: number, contato: number, fps = 60): void {
  const d = new Int16Array(q.length * (3 + OSSOS.length * 4)); let k = 0; const antes: Quaternion[] = [];
  for (const x of q) { for (const v of [x.raiz.x, x.raiz.y, x.raiz.z]) d[k++] = Math.round(v * 4000); x.rot.forEach((g, i) => { const l = PAI[i]! < 0 ? g.clone() : x.rot[PAI[i]!]!.clone().invert().multiply(g); l.normalize(); if (antes[i] && antes[i]!.dot(l) < 0) l.set(-l.x, -l.y, -l.z, -l.w); antes[i] = l; for (const v of [l.x, l.y, l.z, l.w]) d[k++] = Math.round(v * 32000); }); }
  grava(d); clipes.push({ nome, fps, quadros: q.length, passada, contato }); console.log('clipe', nome, q.length, 'quadros, passada', passada.toFixed(2), 'contato', contato);
}
/** Acha um ciclo da corrida e costura o fim no começo. */
function ciclo(nome: string, arq: string, de: number, ate: number): void {
  const q = amostrar(arq, de, ate); let melhor = [1e9, 0, 0];
  const dist = (a: Quadro, b: Quadro) => a.rot.reduce((s, r, i) => s + r.angleTo(b.rot[i]!), 0);
  for (let a = 0; a < q.length - 30; a++) for (let n = 32; n < 60 && a + n + 1 < q.length; n++) { const d = dist(q[a]!, q[a + n]!) + dist(q[a + 1]!, q[a + n + 1]!); if (d < melhor[0]!) melhor = [d, a, n]; }
  const [d, a, n] = melhor as [number, number, number], c = q.slice(a, a + n + 1), anda = c.at(-1)!.raiz.clone().sub(c[0]!.raiz); console.log(nome, 'erro do ciclo', d.toFixed(2), 'quadros', n);
  endireitar(c, -Math.atan2(-anda.x, -anda.z));
  const total = -c.at(-1)!.raiz.z, dy = c.at(-1)!.raiz.y - c[0]!.raiz.y, dx = c.at(-1)!.raiz.x, fim = c.at(-1)!.rot, ini = c[0]!.rot.map((r) => r.clone());
  c.forEach((x, i) => { const k = i / n; x.raiz.z += total * k; x.raiz.x -= dx * k; x.raiz.y -= dy * k; x.rot = x.rot.map((r, j) => r.clone().multiply(new Quaternion().slerp(fim[j]!.clone().invert().multiply(ini[j]!), k))); });
  const mx = c.reduce((s, x) => s + x.raiz.x, 0) / c.length, mz = c.reduce((s, x) => s + x.raiz.z, 0) / c.length; c.forEach((x) => { x.raiz.x -= mx; x.raiz.z -= mz; });
  // O passo começa sempre no mesmo pé: pé direito mais à frente.
  c.pop(); let i0 = 0, frente = 1e9; c.forEach((x, i) => { const z = posicoes(x)[18]!.z; if (z < frente) { frente = z; i0 = i; } });
  const r = [...c.slice(i0), ...c.slice(0, i0)]; pisar(r); guardar(nome, r, total, 0);
}
function chute(nome: string, arq: string, antes: number, depois: number): void {
  const b = lerBvh(join(pasta, `${arq}.bvh`)), pes: Vector3[] = []; for (let i = 0; i < b.quadros.length; i++) pes.push(i < 10 ? new Vector3() : posicoes(converter(b, i))[18]!);
  let t = 0, m = 0; for (let i = 14; i < pes.length - 2; i++) { const v = pes[i + 2]!.distanceTo(pes[i - 2]!); if (v > m) { m = v; t = i; } }
  const q = amostrar(arq, max(12, t - antes * 120), min(b.quadros.length - 1, t + depois * 120)), c = Math.round((t - max(12, t - antes * 120)) / 2), d = pes[t + 2]!.clone().sub(pes[t - 2]!);
  endireitar(q, -Math.atan2(-d.x, -d.z)); pisar(q);
  // A origem do clipe é a bola: um palmo à frente do pé no contato.
  const p = posicoes(q[c]!)[18]!, bico = new Vector3(0, -0.03, -0.13).applyQuaternion(q[c]!.rot[18]!).add(p); for (const x of q) { x.raiz.x -= bico.x; x.raiz.z -= bico.z - 0.11; }
  console.log(arq, 'contato no quadro', t, 'altura do pé', p.y.toFixed(2), 'velocidade', (m / 4 / b.dt).toFixed(1), 'saída do corpo', q[0]!.raiz.toArray().map((v) => v.toFixed(2)).join(' '), 'giro', giroY(q[c]!.rot[0]!).toFixed(2));
  guardar(nome, q, 0, c);
}
function trecho(nome: string, arq: string, de: number, ate: number): void {
  const q = amostrar(arq, de, ate), a = q[0]!.raiz, b = q[Math.min(12, q.length - 1)]!.raiz; endireitar(q, -Math.atan2(-(b.x - a.x), -(b.z - a.z))); pisar(q);
  console.log(nome, 'anda', q.at(-1)!.raiz.toArray().map((v) => v.toFixed(2)).join(' ')); guardar(nome, q, 0, 0);
}

/** O trecho mais quieto da gravação, com o fim dissolvido no começo. */
function calmo(nome: string, arq: string, dura: number): void {
  const b = lerBvh(join(pasta, `${arq}.bvh`)), q = amostrar(arq, 40, b.quadros.length - 2, 30), n = dura * 30, m = 15; let melhor = [1e9, 0];
  for (let a = 0; a + n + m < q.length; a += 3) { let d = 0; for (let i = 1; i <= n; i++) d += q[a + i]!.rot.reduce((s, r, j) => s + r.angleTo(q[a + i - 1]!.rot[j]!), 0); if (d < melhor[0]!) melhor = [d, a]; }
  const a = melhor[1]!, c = q.slice(a, a + n + m); endireitar(c, -giroY(c[0]!.rot[0]!));
  const r = c.slice(m); for (let i = 0; i < m; i++) { const k = (i + 1) / m, x = r[r.length - m + i]!, y = c[i]!; x.raiz.lerp(y.raiz, k); x.rot = x.rot.map((g, j) => g.slerp(y.rot[j]!, k)); }
  const mx = r.reduce((s, x) => s + x.raiz.x, 0) / r.length, mz = r.reduce((s, x) => s + x.raiz.z, 0) / r.length; r.forEach((x) => { x.raiz.x -= mx; x.raiz.z -= mz; }); pisar(r); guardar(nome, r, 0, 0, 30);
}

const niveis = [nivel(1.4), nivel(2.2), nivel(3)];
ciclo('corrida', '09_01', 12, 148); ciclo('trote', '16_35', 12, 162);
chute('chute', '11_01', 1.1, 0.9); trecho('corte', '16_49', 12, 127); calmo('parado', '77_02', 3);
const cab = new TextEncoder().encode(JSON.stringify({ niveis, clipes } satisfies Cabecalho)), folga = (4 - (cab.length % 4)) % 4, saida = new Uint8Array(4 + cab.length + folga + tam);
new DataView(saida.buffer).setUint32(0, cab.length, true); saida.set(cab, 4); let onde = 4 + cab.length + folga; for (const p of pedacos) { saida.set(p, onde); onde += p.length; }
writeFileSync('src/assets/atleta.bin', saida); console.log('atleta.bin', Math.round(saida.length / 1024), 'KB');

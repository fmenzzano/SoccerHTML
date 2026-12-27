import { T, porAtributo } from '../config/tuning';
import { CAMPO, RAIO_BOLA } from './campo';
import { capsula, distSegmento, velocidade, voarAte, type Bola } from './fisica';
import type { Rng } from './rng';

export type FaseGoleiro = 'base' | 'salto' | 'caido';

/** Pés (f), peito (p) e mãos (m), em metros. A cena desenha exatamente isto. */
export interface Goleiro {
  nivel: number;
  fx: number; fy: number; fz: number;
  px: number; py: number; pz: number;
  mx: number; my: number; mz: number;
  vx: number; vy: number;
  fase: FaseGoleiro;
  origemX: number;
  alvoX: number; alvoY: number; alvoT: number;
  lendo: boolean;
  reage: number;
  proxLeitura: number;
  erroX: number; erroY: number;
  frango: boolean;
  segurou: boolean;
  semToqueAte: number;
  palpite: { x: number; y: number } | null;
  /** Quanto o salto é mais explosivo que o normal. */
  impulso: number;
  /** Ficou no meio esperando: lê a bola sem erro e pega o que vier nele, em qualquer altura. */
  plantado: boolean;
  /** Segundos entre uma leitura e outra. */
  ritmo: number;
}

const ALT_PEITO = 1.42;
const MAO_X = 0;
const MAO_Y = 1.08;
const CORPO = 2.15;

export function novoGoleiro(nivel: number, x: number, z: number, rng: Rng): Goleiro {
  const g = T.goleiro;
  return {
    nivel,
    fx: x, fy: 0, fz: z,
    px: x, py: ALT_PEITO, pz: z,
    mx: x + MAO_X, my: MAO_Y, mz: z + 0.3,
    vx: 0, vy: 0,
    fase: 'base',
    origemX: x,
    alvoX: x, alvoY: MAO_Y, alvoT: 9,
    lendo: false,
    reage: porAtributo(g.reacao, nivel) * rng.entre(0.92, 1.08),
    proxLeitura: 0,
    erroX: rng.gauss() * porAtributo(g.erroLeitura, nivel),
    erroY: rng.gauss() * porAtributo(g.erroLeitura, nivel) * 0.55,
    frango: rng.next() < porAtributo(g.frango, nivel),
    segurou: false,
    semToqueAte: -1,
    palpite: null,
    impulso: 1,
    plantado: false,
    ritmo: 0.1,
  };
}

const lim = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Lê a trajetória real, com erro que diminui conforme a bola chega perto. */
function ler(g: Goleiro, b: Bola, vento: number, t: number): void {
  if (b.vz > -1 || b.z < g.fz) return;
  const v = voarAte(b, g.fz + 0.15, vento, porAtributo(T.goleiro.leEfeito, g.nivel), 1 / 60, true);
  if (!v.chegou) return;
  const k = lim(v.t / 0.6, 0.1, 1);
  g.alvoX = lim(v.x + g.erroX * k, -4.1, 4.1);
  g.alvoY = lim(v.y + g.erroY * k, 0.16, 2.72);
  g.alvoT = t + v.t;
  g.lendo = true;
}

export function passoGoleiro(g: Goleiro, b: Bola, t: number, dt: number, vento: number): void {
  const c = T.goleiro;
  if (g.segurou) { cair(g, dt); return; }
  if (g.plantado) {
    if (g.fase !== 'caido' && b.vz < -1 && b.z > g.fz) {
      const v = voarAte(b, g.fz + 0.15, vento, 1, 1 / 60, true);
      if (v.chegou) { g.alvoX = lim(v.x, -c.plantado, c.plantado); g.alvoY = lim(v.y, 0.16, 2.72); g.alvoT = t + v.t; g.lendo = true; }
    }
  }
  // Se acertou o lado, ainda corrige a mão no meio do voo.
  else if (g.palpite && (t < g.reage || g.palpite.x * b.vx <= 0)) {
    // Pênalti: sai junto com o chute, para o canto que escolheu.
    g.alvoX = g.palpite.x; g.alvoY = g.palpite.y; g.alvoT = Math.max(0.42, t + 0.02); g.lendo = true;
  } else if (t >= g.reage && t >= g.proxLeitura && g.fase !== 'caido') {
    ler(g, b, vento, t);
    g.proxLeitura = t + g.ritmo;
  }
  if (!g.lendo) { montar(g); return; }

  const passou = b.z < g.fz - 0.3 || t > g.alvoT + 0.12;
  if (passou && g.fase === 'salto') g.fase = 'caido';
  if (g.fase === 'caido') { cair(g, dt); return; }

  const velMao = porAtributo(c.velMao, g.nivel) * g.impulso;
  const acel = porAtributo(c.acelMao, g.nivel) * g.impulso ** 2;
  const falta = g.alvoT - t;

  if (g.fase === 'base') {
    // Passada lateral enquanto dá tempo; recua se estava adiantado.
    const passo = porAtributo(c.velPasso, g.nivel) * dt;
    const dx = g.alvoX - g.fx;
    const ande = lim(dx, -passo, passo);
    g.fx += ande; g.mx += ande;
    if (g.fz > 1 && b.z > g.fz) { const r = c.recuo * dt; g.fz -= r; g.mz -= r; }
    const dist = Math.hypot(g.alvoX - g.mx, g.alvoY - g.my);
    const precisa = dist / velMao + velMao / (2 * acel);
    const perto = Math.abs(dx) < 0.5 && g.alvoY < 2.15;
    if (!perto && falta <= precisa * 1.12 + 0.06) {
      g.fase = 'salto';
      g.origemX = g.fx;
    } else if (perto && falta < precisa + 0.15) {
      moverMao(g, g.alvoX, g.alvoY, velMao, acel, dt);
    }
  } else {
    const alc = porAtributo(c.alcance, g.nivel);
    moverMao(g, lim(g.alvoX, g.origemX - alc, g.origemX + alc), g.alvoY, velMao, acel, dt);
  }
  montar(g);
}

/** Mão com aceleração e velocidade limitadas: nunca pula de um lugar a outro. */
function moverMao(g: Goleiro, ax: number, ay: number, vMax: number, acel: number, dt: number): void {
  const dx = ax - g.mx, dy = ay - g.my;
  const d = Math.hypot(dx, dy);
  const v = Math.min(vMax, Math.sqrt(2 * acel * d));
  const qx = d > 1e-4 ? (dx / d) * v : 0, qy = d > 1e-4 ? (dy / d) * v : 0;
  const ex = qx - g.vx, ey = qy - g.vy;
  const e = Math.hypot(ex, ey), m = acel * dt;
  const k = e > m ? m / e : 1;
  g.vx += ex * k; g.vy += ey * k;
  g.mx += g.vx * dt; g.my += g.vy * dt;
}

function cair(g: Goleiro, dt: number): void {
  if (g.fase === 'base') { montar(g); return; }
  g.vx *= 1 - 3 * dt;
  g.vy -= 9.8 * dt;
  g.mx += g.vx * dt;
  g.my += g.vy * dt;
  if (g.my < 0.2) { g.my = 0.2; g.vy = 0; g.vx *= 1 - 8 * dt; }
  g.fy = Math.max(0.1, g.fy - 3 * dt);
  montar(g);
}

/** Os pés seguem as mãos como uma corda; o peito fica entre os dois. */
function montar(g: Goleiro): void {
  let dx = g.mx - g.fx, dy = g.my - g.fy;
  let d = Math.hypot(dx, dy);
  if (d > CORPO) {
    const s = (d - CORPO) / d;
    g.fx += dx * s;
    g.fy = Math.max(0, g.fy + dy * s);
    dx = g.mx - g.fx; dy = g.my - g.fy;
    d = Math.hypot(dx, dy);
  }
  // Em pé o corpo é vertical; quanto mais a mão se afasta, mais ele acompanha.
  const k = lim((Math.abs(dx) - 0.35) / 1.0, 0, 1);
  let ux = (dx / Math.max(d, 0.01)) * k;
  let uy = 1 - k + (dy / Math.max(d, 0.01)) * k;
  const n = Math.hypot(ux, uy) || 1;
  ux /= n; uy /= n;
  g.px = g.fx + ux * ALT_PEITO;
  g.py = Math.max(0.2, g.fy + uy * ALT_PEITO);
  g.pz = g.fz;
}

export type ToqueGoleiro = 'encaixe' | 'espalmada' | 'frango' | 'corpo' | null;

/** Só há defesa se mão, braço ou corpo cruzar a bola. */
export function tocarGoleiro(g: Goleiro, b: Bola, t: number, rng: Rng): ToqueGoleiro {
  if (g.segurou || t < g.semToqueAte) return null;
  if (Math.abs(b.z - g.fz) > 0.8 || Math.abs(b.x - g.fx) > 3.4) return null;
  const c = T.goleiro;
  const rMao = c.raioMao + RAIO_BOLA;
  const dMao = distSegmento(b.x, b.y, b.z, g.mx - 0.09, g.my, g.mz - 0.25, g.mx + 0.09, g.my, g.mz);
  const v = velocidade(b);
  if (dMao < rMao) {
    if (g.plantado) {
      if (v < porAtributo(c.encaixaAte, g.nivel)) { g.segurou = true; b.vx = b.vy = b.vz = 0; b.wx = b.wy = b.wz = 0; return 'encaixe'; }
      b.vx = b.vx * 0.3 + (Math.sign(b.x - g.px) || rng.sinal()) * v * 0.2; b.vy = v * 0.1; b.vz *= -0.25;
      b.wx *= 0.2; b.wy *= 0.2; b.wz *= 0.2; g.semToqueAte = t + 0.45;
      return 'espalmada';
    }
    if (g.frango && v > 9) {
      b.vx *= 0.45; b.vy *= 0.2; b.vz *= 0.42;
      g.semToqueAte = t + 1.5;
      return 'frango';
    }
    // Quão no meio da mão a bola vem: distância da mão à reta da trajetória.
    const rx = b.x - g.mx, ry = b.y - g.my, rz = b.z - g.mz;
    const ao = v > 0 ? (rx * b.vx + ry * b.vy + rz * b.vz) / v : 0;
    const centro = Math.min(1, Math.sqrt(Math.max(0, rx * rx + ry * ry + rz * rz - ao * ao)) / rMao);
    if (v < porAtributo(c.encaixaAte, g.nivel) && centro < 0.85) {
      g.segurou = true;
      b.vx = b.vy = b.vz = 0; b.wx = b.wy = b.wz = 0;
      return 'encaixe';
    }
    // Espalma: ponta dos dedos desvia pouco, mão cheia manda para o lado.
    const cheio = 1 - centro * 0.75;
    const lado = Math.sign(b.x - g.px) || rng.sinal();
    b.vx = b.vx * 0.45 + lado * v * (0.12 + 0.24 * cheio);
    b.vy = b.vy * 0.4 + v * rng.entre(0.03, 0.16);
    b.vz *= cheio > 0.32 ? -0.24 * cheio : 0.55;
    b.wx *= 0.2; b.wy *= 0.2; b.wz *= 0.2;
    g.semToqueAte = t + 0.45;
    g.proxLeitura = Infinity;
    return 'espalmada';
  }
  if (capsula(b, g.px, g.py, g.pz + 0.1, g.mx, g.my, g.mz, 0.08, 0.3)) return 'corpo';
  if (capsula(b, g.fx, g.fy + 0.15, g.fz, g.px, g.py, g.pz, 0.2, 0.3)) return 'corpo';
  if (capsula(b, g.px, g.py + 0.32, g.pz, g.px, g.py + 0.36, g.pz, 0.15, 0.35)) return 'corpo';
  return null;
}

/** Posição que fecha o ângulo entre a bola e o gol. */
export function posicaoBase(bolaX: number, bolaZ: number, avanco: number): { x: number; z: number } {
  const k = avanco / Math.max(bolaZ, 1);
  return { x: lim(bolaX * k, -CAMPO.meiaLargura, CAMPO.meiaLargura), z: avanco };
}

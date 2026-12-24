import { T } from '../config/tuning';
import { CAMPO, DT, RAIO_BOLA } from './campo';

export interface Bola {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  /** Rotação em rad/s. */
  wx: number; wy: number; wz: number;
}

export function novaBola(x = 0, y = RAIO_BOLA, z = 20): Bola {
  return { x, y, z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 };
}

export function velocidade(b: Bola): number {
  return Math.hypot(b.vx, b.vy, b.vz);
}

/** Integra só as forças do ar. `fMagnus` deixa o goleiro subestimar a curva. */
export function forcas(b: Bola, dt: number, vento = 0, fMagnus = 1): void {
  const f = T.fisica;
  const v = velocidade(b);
  const k = f.arrasto * v;
  const m = f.magnus * fMagnus;
  const ax = -k * b.vx + m * (b.wy * b.vz - b.wz * b.vy) + vento;
  const ay = -k * b.vy + m * (b.wz * b.vx - b.wx * b.vz) - f.gravidade;
  const az = -k * b.vz + m * (b.wx * b.vy - b.wy * b.vx);
  b.vx += ax * dt;
  b.vy += ay * dt;
  b.vz += az * dt;
  const perda = 1 - 0.12 * dt;
  b.wx *= perda; b.wy *= perda; b.wz *= perda;
}

/** Quique e rolagem. Devolve a velocidade de impacto se houve quique. */
export function chao(b: Bola, dt: number): number {
  if (b.y > RAIO_BOLA) return 0;
  b.y = RAIO_BOLA;
  const f = T.fisica;
  if (b.vy < -0.9) {
    const impacto = -b.vy;
    b.vy = impacto * f.quique;
    b.vx *= f.atritoQuique;
    b.vz *= f.atritoQuique;
    // A bola sai do quique rolando.
    b.wx = b.vz / RAIO_BOLA * 0.6;
    b.wz = -b.vx / RAIO_BOLA * 0.6;
    b.wy *= 0.5;
    return impacto;
  }
  b.vy = 0;
  const v = Math.hypot(b.vx, b.vz);
  const novo = Math.max(0, v - f.atritoGrama * dt);
  const r = v > 0 ? novo / v : 0;
  b.vx *= r; b.vz *= r;
  b.wx = b.vz / RAIO_BOLA;
  b.wz = -b.vx / RAIO_BOLA;
  b.wy *= 1 - 2 * dt;
  return 0;
}

/**
 * Bola contra cápsula (segmento a-b de raio r). Corrige a posição e reflete.
 * Devolve a velocidade normal de impacto, ou 0 se não houve choque.
 */
export function capsula(
  b: Bola,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  r: number, rest: number,
): number {
  const d = distSegmento(b.x, b.y, b.z, ax, ay, az, bx, by, bz);
  const min = r + RAIO_BOLA;
  if (d >= min || d < 1e-6) return 0;
  const nx = (b.x - perto.x) / d;
  const ny = (b.y - perto.y) / d;
  const nz = (b.z - perto.z) / d;
  b.x = perto.x + nx * min;
  b.y = perto.y + ny * min;
  b.z = perto.z + nz * min;
  const vn = b.vx * nx + b.vy * ny + b.vz * nz;
  if (vn >= 0) return 0;
  const j = -(1 + rest) * vn;
  b.vx += j * nx; b.vy += j * ny; b.vz += j * nz;
  b.wx *= 0.4; b.wy *= 0.4; b.wz *= 0.4;
  return -vn;
}

const perto = { x: 0, y: 0, z: 0 };
export function distSegmento(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
): number {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const l2 = dx * dx + dy * dy + dz * dz;
  let k = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2 : 0;
  k = k < 0 ? 0 : k > 1 ? 1 : k;
  perto.x = ax + dx * k; perto.y = ay + dy * k; perto.z = az + dz * k;
  return Math.hypot(px - perto.x, py - perto.y, pz - perto.z);
}

/** Traves e travessão. Devolve a velocidade de impacto. */
export function traves(b: Bola): number {
  if (b.z > 0.5 || b.z < -0.6) return 0;
  const r = CAMPO.raioTrave;
  const x = CAMPO.meiaLargura + r;
  const y = CAMPO.golAltura + r;
  const e = T.fisica.restTrave;
  return (
    capsula(b, -x, 0, 0, -x, y, 0, r, e) ||
    capsula(b, x, 0, 0, x, y, 0, r, e) ||
    capsula(b, -x, y, 0, x, y, 0, r, e)
  );
}

/** z do fundo da rede em uma altura (a rede é inclinada). */
export function fundoRede(y: number): number {
  const k = Math.min(1, Math.max(0, y / CAMPO.golAltura));
  return -(CAMPO.redeFundoBase + (CAMPO.redeFundoTopo - CAMPO.redeFundoBase) * k);
}

/** Rede como mola amortecida. Devolve quanto a bola a está esticando (m). */
export function rede(b: Bola, dentro: boolean, dt: number): number {
  const { redeRigidez: k, redeAmortecimento: c } = T.fisica;
  if (dentro) {
    let total = 0;
    const pz = fundoRede(b.y) + RAIO_BOLA - b.z;
    if (pz > 0) {
      b.vz += (k * pz - c * b.vz) * dt;
      // Malha não é cama elástica: a bola volta devagar e cai.
      b.vz = Math.min(b.vz, 0.9);
      b.vx *= 1 - 5 * dt; b.vy *= 1 - 5 * dt;
      total = pz;
    }
    const px = Math.abs(b.x) - (CAMPO.meiaLargura - RAIO_BOLA);
    if (px > 0 && b.z < -0.15) {
      b.vx += (-Math.sign(b.x) * k * px - c * b.vx) * dt;
      if (b.vx * Math.sign(b.x) < -0.9) b.vx = -0.9 * Math.sign(b.x);
      b.vz *= 1 - 4 * dt;
      total = Math.max(total, px);
    }
    const py = b.y - (CAMPO.golAltura - RAIO_BOLA);
    if (py > 0 && b.z < -0.15) {
      b.vy += (-k * py - c * b.vy) * dt;
      total = Math.max(total, py);
    }
    if (total > 0) { b.wx *= 0.9; b.wy *= 0.9; b.wz *= 0.9; }
    return total;
  }
  // Por fora: a bola descansa em cima da rede ou bate na lateral.
  if (b.z > -0.12 || b.z < fundoRede(b.y) || Math.abs(b.x) > CAMPO.meiaLargura + RAIO_BOLA || b.y > CAMPO.golAltura + RAIO_BOLA) return 0;
  const topo = CAMPO.golAltura + RAIO_BOLA - b.y;
  const lado = CAMPO.meiaLargura + RAIO_BOLA - Math.abs(b.x);
  if (topo < lado) b.vy += (k * topo * 0.5 - c * b.vy) * dt;
  else b.vx += (Math.sign(b.x) * k * lado - c * b.vx) * dt;
  b.vz *= 1 - 3 * dt;
  return Math.min(topo, lado);
}

export interface Voo { x: number; y: number; t: number; chegou: boolean }

/** Voo livre (sem chão nem choques) até o plano z = plano. */
export function voarAte(b: Bola, plano: number, vento = 0, fMagnus = 1, dt = DT, comChao = false): Voo {
  const c: Bola = { ...b };
  let t = 0;
  while (t < 4) {
    const zx = c.x, zy = c.y, zz = c.z;
    forcas(c, dt, vento, fMagnus);
    c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
    if (comChao) chao(c, dt);
    t += dt;
    if (c.z <= plano) {
      const k = (zz - plano) / (zz - c.z);
      return { x: zx + (c.x - zx) * k, y: zy + (c.y - zy) * k, t: t - dt * (1 - k), chegou: true };
    }
    if (c.vz >= -0.2 || c.y < -30) break;
  }
  return { x: c.x, y: c.y, t, chegou: false };
}

/**
 * Acha a velocidade inicial para a bola passar por (alvoX, alvoY) na linha do gol,
 * já contando arrasto e efeito. Se a força pedida não chega, aumenta só o necessário.
 */
export function resolverChute(b: Bola, alvoX: number, alvoY: number, vel: number, elevMaxGraus: number): number {
  const tanMax = Math.tan((elevMaxGraus * Math.PI) / 180);
  let v = vel;
  for (let tentativa = 0; tentativa < 30; tentativa++) {
    let mx = alvoX, my = alvoY;
    let erro = Infinity;
    for (let i = 0; i < 14; i++) {
      const dx = mx - b.x, dy = my - b.y, dz = -b.z;
      const h = Math.hypot(dx, dz);
      if (dy / h > tanMax) break;
      const n = Math.hypot(h, dy);
      b.vx = (dx / n) * v; b.vy = (dy / n) * v; b.vz = (dz / n) * v;
      const p = voarAte(b, 0);
      if (!p.chegou) break;
      const ex = alvoX - p.x, ey = alvoY - p.y;
      erro = Math.hypot(ex, ey);
      if (erro < 0.01) return v;
      mx += ex; my += ey;
    }
    if (erro < 0.05) return v;
    v *= 1.05;
  }
  return v;
}

/** Cavadinha: ângulo fixo e alto; procura a força que cai no alvo. */
export function resolverCavadinha(b: Bola, alvoX: number, alvoY: number, elevGraus: number): number {
  const tan = Math.tan((elevGraus * Math.PI) / 180);
  let v = Math.sqrt(T.fisica.gravidade * Math.hypot(alvoX - b.x, b.z)) * 1.1;
  let mx = alvoX;
  for (let i = 0; i < 40; i++) {
    const dx = mx - b.x, dz = -b.z;
    const h = Math.hypot(dx, dz);
    const n = Math.hypot(1, tan);
    b.vx = (dx / h / n) * v; b.vz = (dz / h / n) * v; b.vy = (tan / n) * v;
    const p = voarAte(b, 0);
    if (!p.chegou) { v *= 1.04; continue; }
    const ey = alvoY - p.y;
    mx += (alvoX - p.x) * 0.9;
    if (Math.abs(ey) < 0.02 && Math.abs(alvoX - p.x) < 0.02) break;
    v += Math.max(-0.6, Math.min(0.6, ey * 0.18));
  }
  return v;
}

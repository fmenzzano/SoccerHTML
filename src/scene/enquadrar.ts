import { T } from '../config/tuning';
import { CAMPO, RAIO_BOLA } from '../core/campo';

import type { Situacao } from '../core/tipos';

export interface Quadro { x: number; y: number; z: number; ox: number; oy: number; oz: number; fov: number }

/**
 * Câmera baixa atrás da bola. Acha recuo, inclinação e abertura para o gol ocupar
 * a largura pedida, com a bola e o gol nas alturas de tela pedidas.
 */
export function enquadrar(bx: number, bz: number, aspecto: number, q: Quadro): Quadro {
  const c = T.camera;
  const db = Math.hypot(bx, bz);
  const ux = bx / db, uz = bz / db;
  const h = c.altura;
  const larg = CAMPO.golLargura * uz;
  const yB = 1 - 2 * c.bolaAltura, yG = 2 * c.golAltura - 1;
  const tanV = (rec: number) => larg / c.golLargura / 2 / (db + rec) / aspecto;
  let a = 1.4, b = 16;
  for (let i = 0; i < 22; i++) {
    const m = (a + b) / 2, tv = tanV(m);
    const real = Math.atan2(h - RAIO_BOLA, m) - Math.atan2(h - CAMPO.golAltura / 2, db + m);
    const quer = Math.atan(yB * tv) + Math.atan(yG * tv);
    if (real > quer) a = m; else b = m;
  }
  const rec = (a + b) / 2, tv = tanV(rec);
  const inc = Math.atan2(h - RAIO_BOLA, rec) - Math.atan(yB * tv);
  q.x = bx + ux * rec; q.y = h; q.z = bz + uz * rec;
  q.ox = q.x - ux * Math.cos(inc) * 10; q.oy = h - Math.sin(inc) * 10; q.oz = q.z - uz * Math.cos(inc) * 10;
  q.fov = (Math.atan(tv) * 360) / Math.PI;
  return q;
}

/** Quem defende um pênalti vê o goleiro de frente, com o gol grande para tocar no canto. */
export function enquadrarGoleiro(aspecto: number, q: Quadro): Quadro {
  const c = T.camera.goleiro;
  q.x = 0; q.y = c.y; q.z = c.z; q.ox = 0; q.oy = c.olhaY; q.oz = 0;
  q.fov = (Math.atan(c.meiaLargura / Math.hypot(c.z, c.y - 1.2) / aspecto) * 360) / Math.PI;
  return q;
}

/** Visão aberta do passe: sobe, recua e abre até caber quem pode receber. */
export function enquadrarPasse(s: Situacao, aspecto: number, q: Quadro): Quadro {
  if (s.escanteio) return enquadrarEscanteio(s, aspecto, q);
  const c = T.camera, bx = s.bola.x, bz = s.bola.z;
  const d = Math.hypot(bx, bz), ux = bx / d, uz = bz / d;
  let frente = 0, lado = 0, soma = 0;
  const recuo = c.passeRecuo;
  for (const m of s.companheiros!) {
    const l = (bx - m.x) * uz - (bz - m.z) * ux, f = (bx - m.x) * ux + (bz - m.z) * uz;
    frente = Math.max(frente, f); soma += l;
  }
  const meio = (soma / s.companheiros!.length) * 0.5;
  const cx = bx + ux * recuo - uz * meio, cz = bz + uz * recuo + ux * meio;
  for (const m of s.companheiros!) {
    const rx = cx - m.x, rz = cz - m.z;
    lado = Math.max(lado, (Math.abs(rx * uz - rz * ux) + 1.6) / Math.hypot(rx * ux + rz * uz, c.passeAltura));
  }
  q.x = cx; q.y = c.passeAltura; q.z = cz;
  const alvo = frente * 0.62 + recuo;
  q.ox = cx - ux * alvo; q.oy = 0; q.oz = cz - uz * alvo;
  const v = (Math.atan(lado / aspecto) * 360) / Math.PI;
  q.fov = Math.min(74, Math.max(c.passeAbertura, v));
  return q;
}

/** Atrás da bandeirinha, olhando para quem ataca a área: bola embaixo, área em cima, gol inteiro. */
function enquadrarEscanteio(s: Situacao, aspecto: number, q: Quadro): Quadro {
  const c = T.camera, bx = s.bola.x, bz = s.bola.z, cs = s.companheiros!;
  const mx = cs.reduce((a, m) => a + m.x, 0) / cs.length, mz = cs.reduce((a, m) => a + m.z, 0) / cs.length;
  const d = Math.hypot(bx - mx, bz - mz), ux = (bx - mx) / d, uz = (bz - mz) / d;
  const h = c.passeAltura, rec = 9;
  q.x = bx + ux * rec; q.y = h; q.z = bz + uz * rec;
  let longe = 0, lado = 0;
  for (const m of [...cs, { x: -4, z: 0 }, { x: 4, z: 0 }]) {
    const rx = q.x - m.x, rz = q.z - m.z, f = rx * ux + rz * uz;
    longe = Math.max(longe, f); lado = Math.max(lado, (Math.abs(rx * uz - rz * ux) + 1) / f);
  }
  const aB = Math.atan2(h, rec), aF = Math.atan2(h, longe);
  let tv = 0.2, inc = 0;
  // Abre até a bola ficar a 78% da altura e o mais distante abaixo dos textos.
  for (; tv < 1.2; tv += 0.01) { inc = aB - Math.atan(0.56 * tv); if (inc - aF <= Math.atan(0.3 * tv) && tv * aspecto >= lado) break; }
  const chao = h / Math.tan(inc);
  q.ox = q.x - ux * chao; q.oy = 0; q.oz = q.z - uz * chao;
  q.fov = (Math.atan(tv) * 360) / Math.PI;
  return q;
}

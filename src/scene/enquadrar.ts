import { T } from '../config/tuning';
import { CAMPO, RAIO_BOLA } from '../core/campo';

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
  let a = 1.4, b = 10;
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

/** O vento em palavras: força de 1 a 3 e quanto ele tira a bola do caminho. */
import { novaBola, voarAte } from './fisica';
import type { Situacao } from './tipos';

export interface Vento { lado: 1 | -1; forca: 1 | 2 | 3; /** Desvio de uma batida comum até o gol, em centímetros. */ cm: number }
export function lerVento(s: Situacao): Vento | null {
  if (!s.vento) return null;
  const { x, z } = s.bola, d = Math.hypot(x, z), b = { ...novaBola(x, undefined, z), vx: (-x / d) * 24, vz: (-z / d) * 24, vy: 6 };
  const m = Math.abs(voarAte(b, 0, s.vento).x - voarAte(b, 0, 0).x);
  const cm = Math.max(5, Math.round(m * 20) * 5);
  return { lado: s.vento > 0 ? 1 : -1, forca: cm < 25 ? 1 : cm < 45 ? 2 : 3, cm };
}

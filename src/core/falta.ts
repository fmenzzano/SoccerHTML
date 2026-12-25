/** Falta: o caminho que a bola vai fazer, a força que passa da barreira e a curva puxada no ar. */
import { T, porAtributo } from '../config/tuning';
import { DT, RAIO_BOLA } from './campo';
import { chao, distSegmento, forcas, novaBola, type Bola } from './fisica';
import { lancar } from './lance';
import type { Atributos, Comando, Situacao } from './tipos';

/** Curva puxada com o dedo depois do chute: `u` de -1 (esquerda) a 1 (direita), valendo a partir de `t`. */
export interface Puxao { t: number; u: number }

export const forcaDoPuxao = (a: Atributos): number => porAtributo(T.falta.puxao, a.efeito);
/** Empurra a bola para o lado, sem mudar a velocidade dela para a frente. */
export function puxarBola(b: Bola, u: number, forca: number, dt: number): void {
  const v = Math.hypot(b.vx, b.vz);
  if (!u || v < 4 || b.y <= RAIO_BOLA + 0.01) return;
  // Como o efeito de verdade, cresce com a velocidade: devagar ou forte, o desvio até o gol é parecido.
  const k = u * forca * dt * v / 625, vx = b.vx, vz = b.vz;
  b.vx += -vz * k; b.vz += vx * k;
  b.wy -= u * 70 * dt;
}
export function puxaoEm(ps: readonly Puxao[] | undefined, t: number): number {
  let u = 0;
  if (ps) for (const p of ps) { if (p.t > t + 1e-9) break; u = p.u; }
  return u;
}

export interface Caminho { /** Pontos xyz da bola até a linha do gol. */ n: number; /** Ponto em que bate na barreira, ou -1. */ bate: number; /** Onde cruza a linha do gol. */ x: number; y: number; t: number }
/** O voo sem o erro do pé, já com vento e barreira pulando. Escreve em `pts`, se vier. */
export function caminhoDaFalta(s: Situacao, a: Atributos, c: Comando, pts?: Float32Array, puxoes?: readonly Puxao[]): Caminho {
  const b = novaBola(s.bola.x, RAIO_BOLA, s.bola.z), fp = puxoes ? forcaDoPuxao(a) : 0, vy = Math.sqrt(2 * 9.81 * T.defensor.pulo), max = pts ? pts.length / 3 : 500;
  lancar(b, a, c, c.alvoX, c.alvoY);
  let n = 0, bate = -1, t = 0;
  while (n < max && b.z > 0) {
    if (pts) { pts[n * 3] = b.x; pts[n * 3 + 1] = b.y; pts[n * 3 + 2] = b.z; }
    if (bate < 0) for (const w of s.defensores) {
      if (Math.abs(w.z - b.z) > 1.2) continue;
      const tp = t - w.pulo, y = tp > 0 ? Math.max(0, vy * tp - 4.905 * tp * tp) : 0;
      if (distSegmento(b.x, b.y, b.z, w.x, y + 0.2, w.z, w.x, y + w.altura - 0.15, w.z) < T.defensor.raio + RAIO_BOLA + 0.02) { bate = n; break; }
    }
    n++;
    if (puxoes) puxarBola(b, puxaoEm(puxoes, t), fp, DT);
    forcas(b, DT, b.y > RAIO_BOLA + 0.02 ? s.vento : 0); b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; chao(b, DT); t += DT;
    if (b.vz > -0.5) break;
  }
  return { n, bate, x: b.x, y: b.y, t };
}

/** Mirou no alto e ia bater na barreira? Tira força até a bola subir e cair a tempo. Mirando com calma, o chute não sai fraco. */
export function ajudarFalta(s: Situacao, a: Atributos, c: Comando): Comando {
  if (s.tipo !== 'falta' || c.cavadinha) return c;
  const q = { ...c, forca: Math.max(T.falta.forcaMin, c.forca) };
  if (q.alvoY < T.falta.miraAlta) return q;
  // Com folga: a barreira conta um pouco mais alta do que é.
  const alta = { ...s, defensores: s.defensores.map((d) => ({ ...d, altura: d.altura + T.falta.folga })) };
  for (let f = q.forca; f >= 0.05; f -= 0.05) { const m = { ...q, forca: f }; if (caminhoDaFalta(alta, a, m).bate < 0) return m; }
  return q;
}

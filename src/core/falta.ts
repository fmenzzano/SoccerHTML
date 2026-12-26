/** Falta: o caminho que a bola vai fazer, a força que passa da barreira e a curva dada com a bola no ar. */
import { T, porAtributo } from '../config/tuning';
import { DT, RAIO_BOLA } from './campo';
import { chao, distSegmento, forcas, novaBola, type Bola } from './fisica';
import { lancar } from './lance';
import type { Atributos, Comando, Situacao } from './tipos';

/** Arrastadinha com a bola no ar: `u` de -1 (esquerda) a 1 (direita), valendo de `t` até o fim do voo. */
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

/** Ia bater na barreira? Sobe o alvo e tira força até a bola passar por cima. Vale em qualquer nível: o que muda com ele é a força, a curva e o erro. */
export function ajudarFalta(s: Situacao, a: Atributos, c: Comando): Comando {
  if (s.tipo !== 'falta' || c.cavadinha) return c;
  const q = { ...c, forca: Math.max(T.falta.forcaMin, c.forca), mergulho: Math.max(0, porAtributo(T.falta.mergulho, a.forca)) };
  // Com folga: a barreira conta um pouco mais alta do que é. O vento fica por conta de quem bate.
  const alta = { ...s, vento: 0, defensores: s.defensores.map((d) => ({ ...d, altura: d.altura + T.falta.folga })) };
  if (caminhoDaFalta(alta, a, q).bate < 0) return q;
  const p = { ...q, alvoY: Math.max(T.falta.miraAlta, q.alvoY) };
  for (let f = q.forca; f >= 0; f -= 0.05) { const m = { ...p, forca: f }; if (caminhoDaFalta(alta, a, m).bate < 0) return m; }
  return p;
}
/** O erro do pé, em metros. Se ele jogaria na barreira uma bola que ia passar, sobra só uma parte. */
export function erroDaFalta(s: Situacao, a: Atributos, c: Comando, ex: number, ey: number): [number, number] {
  const bate = (k: number) => caminhoDaFalta(s, a, { ...c, alvoX: c.alvoX + ex * k, alvoY: c.alvoY + ey * k }).bate >= 0;
  return bate(1) && !bate(0) ? [ex * T.falta.perdoa, ey * T.falta.perdoa] : [ex, ey];
}
/** A reta da bola até o alvo cruza a barreira? */
export function passaPorCima(s: Situacao, alvoX: number): boolean {
  const { x, z } = s.bola;
  return s.defensores.some((d) => Math.abs(x + (alvoX - x) * (1 - d.z / z) - d.x) < 0.45);
}
/** Quanto a bola desvia, em metros, com a arrastadinha inteira em uma falta comum de frente para o gol. */
export function curvaDaFalta(a: Atributos): number {
  const s: Situacao = { tipo: 'falta', seed: 1, bola: { x: 0, z: 22, vx: 0, vz: 0 }, goleiro: { nivel: 50, x: 0, z: 0.7 }, defensores: [], vento: 0, temAnel: false };
  const c = ajudarFalta(s, a, { alvoX: 0, alvoY: 1.6, forca: 0.7, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0 });
  return caminhoDaFalta(s, a, c, undefined, [{ t: T.falta.cedo, u: 1 }]).x - caminhoDaFalta(s, a, c).x;
}

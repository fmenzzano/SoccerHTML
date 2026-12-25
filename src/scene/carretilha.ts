/** Encenação das duas carretilhas: por onde o corpo passa enquanto a bola sobe por trás e cai na frente. */
import { DRIBLES, PREPARO, bolaNaFinta } from '../core/drible';

const liso = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
/** Afastado da bola como em qualquer condução: um pouco ao lado e atrás. */
const AO_LADO = 0.42, ATRAS = 0.75;

export interface Passo { /** Do começo da bola: para o lado e para a frente. */ x: number; z: number; /** Altura do salto e quanto o tronco dobra para a frente. */ salto: number; dobra: number }
/** `pe`: 1 para destro, -1 para canhoto. O corpo passa por cima da bola, solta e dá a volta por fora do marcador. */
export function corpoNaCarretilha(d: 'carretilha' | 'carretilha2', k: number, lado: 1 | -1, pe: 1 | -1): Passo {
  const p = PREPARO[d], dupla = d === 'carretilha2', b0 = bolaNaFinta(d, p, lado), b1 = bolaNaFinta(d, 1, lado), monta = { x: b0.x, z: b0.z + (dupla ? 0.12 : 0.2) };
  if (k <= p) {
    const e = liso(k / p / 0.8), dobra = -0.3 * Math.sin((Math.min(1, k / p) * Math.PI) / 2), b = bolaNaFinta(d, k, lado);
    return { x: (b.x - pe * AO_LADO) * (1 - e) + monta.x * e, z: (b.z - ATRAS) * (1 - e) + monta.z * e, salto: 0, dobra };
  }
  const u = (k - p) / (1 - p), e = liso((u - 0.3) / 0.7), anda = u * (0.55 + 0.45 * u);
  return {
    x: monta.x + (b1.x - pe * AO_LADO - monta.x) * e - lado * 0.45 * Math.sin(Math.PI * Math.min(1, u / 0.8)),
    z: monta.z + (b1.z - ATRAS - monta.z) * anda,
    salto: dupla && u < 0.34 ? Math.sin((u / 0.34) * Math.PI) * 0.42 : 0,
    dobra: -0.3 * (1 - liso(u / 0.4)),
  };
}
export const eCarretilha = (d: keyof typeof DRIBLES): d is 'carretilha' | 'carretilha2' => d === 'carretilha' || d === 'carretilha2';

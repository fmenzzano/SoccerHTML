/**
 * Craques com apelido inventado. Nenhum nome, foto ou número de atleta real entra no jogo:
 * o apelido só brinca com a fama do ídolo ou do clube. Trocar qualquer um é mexer só aqui.
 */
import { APELIDOS } from './clubes';
import { GOLEADORES } from './mundo';

/** Sigla do clube em 2027 e apelido. Entre temporadas eles mudam de clube. A ordem não pode mudar: o save guarda a posição. */
export const CRAQUES: readonly [string, string][] = [
  ['SAN', 'Moicano'], ['COR', 'Faraó'], ['FLA', 'Pedrada'], ['PAL', 'El Magro'], ['CRU', 'Maestro Téo'], ['CAP', 'Viveiro'], ['BAH', 'Leãozinho'], ['FLU', 'Presidente'],
  ['GRE', 'Vini Canhão'], ['SAO', 'Toro'], ['RBB', 'Pitanga'], ['CAM', 'Trovão'], ['VAS', 'Almirante'], ['MIR', 'Girassol'], ['FOR', 'Jangada'], ['VIT', 'Dendê'],
  ['CFC', 'Pinhão'], ['JUV', 'Nono'], ['NOV', 'Garra'], ['VIL', 'Pequi'], ['INT', 'Saci'], ['BOT', 'Farol'], ['SPT', 'Frevo'], ['CEA', 'Maré'],
];
/** De 100 para cima é um craque da lista; abaixo, um nome comum; negativo, goleador de clube de fora. */
export const CRAQUE = 100;
export const ehCraque = (n: number) => n >= CRAQUE;
export const nomeCraque = (n: number): string => (n < 0 ? GOLEADORES[-1 - n] : ehCraque(n) ? CRAQUES[n - CRAQUE]?.[1] : APELIDOS[n]) ?? APELIDOS[0]!;
export const craqueInicial = (clube: string): number | null => { const i = CRAQUES.findIndex(([id]) => id === clube); return i < 0 ? null : i + CRAQUE; };

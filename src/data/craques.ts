/**
 * Craques com apelido de paródia: cada um lembra de propósito o destaque real do clube no fim de 2026.
 * Sem foto nem número. Trocar qualquer um é mexer só aqui.
 */
import { APELIDOS } from './clubes';
import { GOLEADORES } from './mundo';

/** Sigla do clube em 2027 e apelido. Entre temporadas eles mudam de clube. A ordem não pode mudar: o save guarda a posição. */
export const CRAQUES: readonly [string, string][] = [
  ['SAN', 'Neymito'], ['COR', 'Memphis o Pai'], ['FLA', 'Pedrogol'], ['PAL', 'Flaco Gólpez'], ['CRU', 'Kaio Jorgol'], ['CAP', 'Kevin Viveiros'], ['BAH', 'Luciano Jubão'], ['FLU', 'John Quênedi'],
  ['GRE', 'Carlão Vinícius'], ['SAO', 'Don Calleri'], ['RBB', 'Lucas Barbudo'], ['CAM', 'Bernardinho'], ['VAS', 'Onça Rodríguez'], ['MIR', 'Cadu Eduardo'], ['FOR', 'Mailtão'], ['VIT', 'Renê Descartes'],
  ['CFC', 'Breno Golopes'], ['JUV', 'Raí da Serra'], ['NOV', 'Robsonaldo'], ['VIL', 'Jandergol'], ['INT', 'Carbonara'], ['BOT', 'Danilão'], ['SPT', 'Barrileta'], ['CEA', 'Melkinho'],
];
/** De 100 para cima é um craque da lista; abaixo, um nome comum; negativo, goleador de clube de fora. */
export const CRAQUE = 100;
export const ehCraque = (n: number) => n >= CRAQUE;
export const nomeCraque = (n: number): string => (n < 0 ? GOLEADORES[-1 - n] : ehCraque(n) ? CRAQUES[n - CRAQUE]?.[1] : APELIDOS[n]) ?? APELIDOS[0]!;
export const craqueInicial = (clube: string): number | null => { const i = CRAQUES.findIndex(([id]) => id === clube); return i < 0 ? null : i + CRAQUE; };

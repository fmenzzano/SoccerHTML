/**
 * Craques com apelido de paródia: cada um lembra de propósito o destaque real do clube no fim de 2026.
 * Sem foto nem número. Trocar qualquer um é mexer só aqui.
 */
import { APELIDOS } from './clubes';
import { EUROPEUS, NOMES_EUROPA, type Pais } from './europa';
import { GOLEADORES } from './mundo';

/** Sigla do clube em 2027 e apelido. Entre temporadas eles mudam de clube. A ordem não pode mudar: o save guarda a posição. */
export const CRAQUES: readonly [string, string][] = [
  ['SAN', 'Neymito'], ['COR', 'Memphis o Pai'], ['FLA', 'Pedrogol'], ['PAL', 'Flaco Gólpez'], ['CRU', 'Kaio Jorgol'], ['CAP', 'Kevin Viveiros'], ['BAH', 'Luciano Jubão'], ['FLU', 'John Quênedi'],
  ['GRE', 'Carlão Vinícius'], ['SAO', 'Don Calleri'], ['RBB', 'Lucas Barbudo'], ['CAM', 'Bernardinho'], ['VAS', 'Onça Rodríguez'], ['MIR', 'Cadu Eduardo'], ['FOR', 'Mailtão'], ['VIT', 'Renê Descartes'],
  ['CFC', 'Breno Golopes'], ['JUV', 'Raí da Serra'], ['NOV', 'Robsonaldo'], ['VIL', 'Jandergol'], ['INT', 'Carbonara'], ['BOT', 'Danilão'], ['SPT', 'Barrileta'], ['CEA', 'Melkinho'],
  ['ING.ARS', 'Gyokegol'], ['ING.MCI', 'Haalandroide'], ['ING.LIV', 'Alex Isaque'], ['ING.MUN', 'Bruno Fernandão'], ['ING.CHE', 'Cole Palma'], ['ING.TOT', 'Solanque'], ['ING.NEW', 'Harvey Barniz'], ['ING.BRE', 'Igor Tiagão'], ['ING.WHU', 'Jarrod Boa'], ['ING.BUR', 'Jamie Vardão'],
  ['ESP.RMA', 'Kylian Mbapeu'], ['ESP.BAR', 'Raphinhão'], ['ESP.ATM', 'Julião Alvarez'], ['ESP.BET', 'Antony Pião'], ['ESP.ATH', 'Nico Uílians'], ['ESP.RSO', 'Oyarzagol'], ['ESP.CEL', 'Iago Entre Aspas'], ['ESP.VIL', 'Geraldo Moreno'],
  ['ITA.INT', 'Lautaro Touro'], ['ITA.NAP', 'McTominei'], ['ITA.MIL', 'Pulisique'], ['ITA.JUV', 'Kenan Ildízimo'], ['ITA.ROM', 'Dybalada'], ['ITA.COM', 'Nico Pax'], ['ITA.SAS', 'Berardinho'],
  ['ALE.BAY', 'Harry Quem'], ['ALE.DOR', 'Guirassol'], ['ALE.LEV', 'Chique Schick'], ['ALE.STU', 'Undavinho'], ['ALE.KOL', 'El Malandro'], ['ALE.SCH', 'Edin Djecão'], ['ALE.BRE', 'Fullkrugão'],
  ['FRA.PSG', 'Dembelão'], ['FRA.MAR', 'Gouirigol'], ['FRA.LYO', 'Tolissão'], ['FRA.MON', 'Ansu Fatia'], ['FRA.LIL', 'Giroudão'], ['FRA.LEN', 'Edouardão'], ['FRA.REN', 'Lepaulada'], ['FRA.PFC', 'Sinaioiô'],
  ['POR.BEN', 'Pavlidão'], ['POR.SPO', 'Luisito Soares'], ['POR.POR', 'Samu Aguerrido'], ['POR.BRA', 'Ricardo Hortelã'],
];
/** De 100 para cima é um craque da lista; abaixo, um nome comum do Brasil; negativo, goleador de clube de fora; de -100 para baixo, nome comum de uma liga europeia. */
export const CRAQUE = 100;
export const ehCraque = (n: number) => n >= CRAQUE;
const COMUNS = EUROPEUS.flatMap((p) => NOMES_EUROPA[p]);
/** Nome comum do país; `i` de 0 a 1. */
export function comum(p: Pais, i: number): number {
  if (p === 'BR') return Math.floor(i * APELIDOS.length);
  const l = NOMES_EUROPA[p];
  return -100 - COMUNS.indexOf(l[Math.floor(i * l.length)]!);
}
export const nomeCraque = (n: number): string => (n <= -100 ? COMUNS[-100 - n] : n < 0 ? GOLEADORES[-1 - n] : ehCraque(n) ? CRAQUES[n - CRAQUE]?.[1] : APELIDOS[n]) ?? APELIDOS[0]!;
export const craqueInicial = (clube: string): number | null => { const i = CRAQUES.findIndex(([id]) => id === clube); return i < 0 ? null : i + CRAQUE; };

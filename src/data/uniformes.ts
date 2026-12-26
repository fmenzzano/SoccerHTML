/**
 * Uniforme de cada clube. Sem linha aqui, a bermuda e os detalhes usam a segunda cor do escudo e o meião repete a camisa.
 * Só cores: marcas e patrocínios não entram.
 */
import type { ClubeBase } from './clubes';

export interface Kit { camisa: string; calcao: string; meiao: string; numero: string; /** Gola e punho. */ detalhe: string; /** Risca no ombro. */ ombro?: string }
type Troca = Partial<Kit> & { reserva?: Partial<Kit> & { camisa: string } };

const BRANCO = '#fafafa', PRETO = '#17171b', AZUL = '#1d3f94';
const ESPECIAIS: Record<string, Troca> = {
  'ESP.RMA': { calcao: BRANCO, numero: '#12463f', detalhe: '#12463f', ombro: '#e58aa0', reserva: { camisa: '#0f5557', calcao: '#0f5557', meiao: '#0f5557', numero: BRANCO, detalhe: BRANCO, ombro: BRANCO } },
  'ING.MUN': { calcao: BRANCO, meiao: PRETO }, 'ESP.ATM': { calcao: AZUL }, 'ALE.HAM': { calcao: '#d3202e' },
};
/** Bermuda da mesma cor da camisa. */
const INTEIROS = ['ING.LIV', 'ING.CHE', 'ING.CRY', 'ING.LEE', 'ING.COV', 'ING.CAR', 'ING.SWA', 'ESP.BAR', 'ESP.VIL', 'ESP.GET', 'ESP.LEV', 'ESP.RAY', 'ESP.SEV', 'ITA.ROM', 'ITA.FIO', 'ITA.VEN', 'ITA.VER',
  'ALE.BAY', 'ALE.STU', 'ALE.BMG', 'ALE.KOL', 'FRA.PSG', 'FRA.MAR', 'FRA.LYO', 'SAO', 'SAN', 'BOT', 'VAS', 'xBOC', 'xLAF', 'xMIA', 'xAJA', 'xCEL', 'sVEN', 'sPER'];
const DE_BRANCO = ['ING.AVL', 'ING.WHU', 'ING.BUR', 'ALE.UNB', 'ALE.AUG', 'ITA.MIL', 'FLA', 'FLU'];
const DE_PRETO = ['ING.NEW', 'ING.BRE', 'ING.SUN', 'ING.SOU', 'ESP.ATH', 'POR.SPO', 'CAM', 'xRIV'];
/** Para o teste conferir os códigos. */
export const COM_EXCECAO = [...Object.keys(ESPECIAIS), ...INTEIROS, ...DE_BRANCO, ...DE_PRETO];

const especial = (c: ClubeBase): Troca => ESPECIAIS[c.id] ?? (INTEIROS.includes(c.id) ? { calcao: c.c1 } : DE_BRANCO.includes(c.id) ? { calcao: BRANCO } : DE_PRETO.includes(c.id) ? { calcao: PRETO } : {});
export function uniforme(c: ClubeBase): Kit {
  const e = especial(c);
  return { camisa: c.c1, calcao: e.calcao ?? c.c2, meiao: e.meiao ?? c.c1, numero: e.numero ?? c.c2, detalhe: e.detalhe ?? c.c2, ...(e.ombro ? { ombro: e.ombro } : {}) };
}
/** O segundo uniforme, para quando a camisa confunde com a do outro time. */
export const uniformeReserva = (c: ClubeBase): Kit => ({ camisa: c.c2, calcao: c.c1, meiao: c.c2, numero: c.c1, detalhe: c.c1, ...especial(c).reserva });

const luz = (h: string) => (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255;
/** Como desenhar o número: escuro em camisa clara e lisa, claro com contorno nas outras. */
export const letra = (c: ClubeBase, k: Kit) => (c.arte === 'liso' && luz(k.camisa) > 0.8 && luz(k.numero) < 0.4 ? { fill: k.numero, stroke: k.camisa } : { fill: '#fff6e0', stroke: '#101a2b' });

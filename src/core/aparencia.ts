import { APARENCIA, BARBAS, BRINCOS, CABECAS, CAMISAS, COMPANHIAS, CORES_CABELO, CORTES, IDADE_NAMORO, LUXOS, MANGAS, type Aparencia, type Luxo } from '../data/aparencia';
import type { Carreira } from './carreira';
import { conferir } from './conquistas';

const LISTAS = { corte: CORTES, barba: BARBAS, cabeca: CABECAS, brinco: BRINCOS, camisa: CAMISAS, manga: MANGAS, companhia: COMPANHIAS } as const;

/** Troca o que não existe pelo padrão: um visual estranho no save não pode travar a carreira. */
export function aparenciaValida(x: unknown): Aparencia {
  const v = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, a: Record<string, unknown> = { ...APARENCIA };
  for (const [k, l] of Object.entries(LISTAS)) if (typeof v[k] === 'string' && Object.hasOwn(l, v[k])) a[k] = v[k];
  if (typeof v.cor === 'number' && CORES_CABELO[v.cor]) a.cor = v.cor;
  return a as unknown as Aparencia;
}
export const luxosValidos = (x: unknown): Luxo[] => (Array.isArray(x) ? [...new Set(x)].filter((k): k is Luxo => typeof k === 'string' && Object.hasOwn(LUXOS, k)) : []);

export const podeNamorar = (c: Carreira) => c.idade >= IDADE_NAMORO;
export function mudarVisual(c: Carreira, m: Partial<Aparencia>): Carreira {
  const a = aparenciaValida({ ...c.aparencia, ...m });
  return { ...c, aparencia: podeNamorar(c) ? a : { ...a, companhia: 'ninguem' } };
}
/** Compra uma vez; o que já é seu alterna entre usar e guardar. */
export function luxo(c: Carreira, k: Luxo): Carreira {
  if (c.luxos.includes(k)) return { ...c, usa: c.usa.includes(k) ? c.usa.filter((x) => x !== k) : [...c.usa, k] };
  if (c.dinheiro < LUXOS[k].preco) return c;
  return conferir({ ...c, dinheiro: c.dinheiro - LUXOS[k].preco, luxos: [...c.luxos, k], usa: [...c.usa, k] });
}

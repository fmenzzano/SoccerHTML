import { ACESSORIOS, APARENCIA, BARBAS, BRINCOS, CABECAS, CAMISAS, COMPANHIAS, CORES_CABELO, CORTES, IDADE_NAMORO, LUXOS, MANGAS, METAIS, OLHOS, PELES, PULSOS, SOBRANCELHAS, TATUAGENS, type Acessorio, type Aparencia, type Luxo } from '../data/aparencia';
import type { Carreira } from './carreira';
import { conferir } from './conquistas';

const LISTAS = { corte: CORTES, barba: BARBAS, cabeca: CABECAS, brinco: BRINCOS, metal: METAIS, camisa: CAMISAS, manga: MANGAS, companhia: COMPANHIAS, pulso: PULSOS, olhos: OLHOS, sobrancelha: SOBRANCELHAS, tatuagem: TATUAGENS } as const;

/** Troca o que não existe pelo padrão: um visual estranho no save não pode travar a carreira. */
export function aparenciaValida(x: unknown): Aparencia {
  const v = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, a: Record<string, unknown> = { ...APARENCIA };
  for (const [k, l] of Object.entries(LISTAS)) if (typeof v[k] === 'string' && Object.hasOwn(l, v[k])) a[k] = v[k];
  if (typeof v.cor === 'number' && CORES_CABELO[v.cor]) a.cor = v.cor;
  return a as unknown as Aparencia;
}
export const luxosValidos = (x: unknown): Luxo[] => (Array.isArray(x) ? [...new Set(x)].filter((k): k is Luxo => typeof k === 'string' && Object.hasOwn(LUXOS, k)) : []);

const ehAcessorio = (x: unknown): x is Acessorio => typeof x === 'string' && Object.hasOwn(ACESSORIOS, x);
const vestidos = (a: Aparencia): Acessorio[] => [a.cabeca, a.brinco, a.pulso, a.tatuagem].filter(ehAcessorio);
/** Quem já usava quando era de graça continua dono. */
export const acessoriosValidos = (x: unknown, a: Aparencia): Acessorio[] => [...new Set([...(Array.isArray(x) ? x.filter(ehAcessorio) : []), ...vestidos(a)])];
export const mudarPele = (c: Carreira, pele: number): Carreira => (Number.isInteger(pele) && pele >= 0 && pele < PELES.length ? { ...c, pele } : c);

export const podeNamorar = (c: Carreira) => c.idade >= IDADE_NAMORO;
export function mudarVisual(c: Carreira, m: Partial<Aparencia>): Carreira {
  const a = aparenciaValida({ ...c.aparencia, ...m });
  if (vestidos(a).some((k) => !c.acessorios.includes(k))) return c;
  return { ...c, aparencia: podeNamorar(c) ? a : { ...a, companhia: 'ninguem' } };
}
/** Compra o acessório e já sai usando. */
export function comprarAcessorio(c: Carreira, k: Acessorio, m: Partial<Aparencia>): Carreira {
  if (c.acessorios.includes(k) || c.dinheiro < ACESSORIOS[k]) return c;
  return mudarVisual({ ...c, dinheiro: c.dinheiro - ACESSORIOS[k], acessorios: [...c.acessorios, k] }, m);
}
/** Compra uma vez; o que já é seu alterna entre usar e guardar. */
export function luxo(c: Carreira, k: Luxo): Carreira {
  if (c.luxos.includes(k)) return { ...c, usa: c.usa.includes(k) ? c.usa.filter((x) => x !== k) : [...c.usa, k] };
  if (c.dinheiro < LUXOS[k].preco) return c;
  return conferir({ ...c, dinheiro: c.dinheiro - LUXOS[k].preco, luxos: [...c.luxos, k], usa: [...c.usa, k] });
}

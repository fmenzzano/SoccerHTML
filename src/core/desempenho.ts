/** Itens de performance: comprados na loja, valem por alguns jogos e somam no overall. */
import { PERFORMANCE, type Performance } from '../data/desempenho';
import { tetoEnergia } from './vida';
import { ATRIBUTOS, type Carreira, type Ficha } from './carreira';

export interface Efeito { id: string; /** Jogos que ainda faltam. */ jogos: number }
/** Dois ao mesmo tempo: o corpo não aguenta mais do que isso. */
export const LIMITE = 2;
export const itemDe = (id: string): Performance | undefined => PERFORMANCE.find((x) => x.id === id);
export const somaDo = (q: Performance): Ficha => Object.fromEntries(ATRIBUTOS.map((k) => [k, (q.todos ?? 0) + (q.bonus?.[k] ?? 0)])) as Ficha;
export function somaEfeitos(l: readonly Efeito[] = []): Ficha {
  const f = Object.fromEntries(ATRIBUTOS.map((k) => [k, 0])) as Ficha;
  for (const { id } of l) { const q = itemDe(id); if (q) { const s = somaDo(q); for (const k of ATRIBUTOS) f[k] += s[k]; } }
  return f;
}
export const efeitosValidos = (x: unknown): Efeito[] => (Array.isArray(x) ? (x as Efeito[]).filter((e) => e && itemDe(e.id) && Number.isInteger(e.jogos) && e.jogos > 0).slice(0, LIMITE) : []);

const jogados = (c: Carreira) => c.marcas.jogos ?? 0;
export const faltaPara = (c: Carreira, id: string) => Math.max(0, (c.esperas?.[id] ?? 0) - jogados(c));
export type TravaItem = 'ativo' | 'espera' | 'limite' | 'dinheiro' | null;
export function travaItem(c: Carreira, id: string): TravaItem {
  const q = itemDe(id)!, l = c.efeitos ?? [];
  return l.some((e) => e.id === id) ? 'ativo' : faltaPara(c, id) ? 'espera' : l.length >= LIMITE ? 'limite' : c.dinheiro < q.preco ? 'dinheiro' : null;
}
export function contratar(c: Carreira, id: string): Carreira {
  const q = itemDe(id);
  if (!q || travaItem(c, id)) return c;
  return { ...c, dinheiro: c.dinheiro - q.preco, energia: Math.max(c.energia, Math.min(tetoEnergia(c), c.energia + (q.energia ?? 0))), efeitos: [...(c.efeitos ?? []), { id, jogos: q.jogos }], esperas: { ...c.esperas, [id]: jogados(c) + q.espera } };
}
/** Um jogo a menos para cada um. Devolve os que acabaram. */
export function andarEfeitos(c: Carreira): string[] {
  const l = (c.efeitos ?? []).map((e) => ({ ...e, jogos: e.jogos - 1 }));
  c.efeitos = l.filter((e) => e.jogos > 0);
  return l.filter((e) => e.jogos <= 0).map((e) => e.id);
}

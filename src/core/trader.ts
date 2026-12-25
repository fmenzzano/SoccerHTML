/** Trader: compra uma moeda, acompanha o gráfico e decide a hora de vender. O caminho inteiro nasce na compra; a tela só mostra. */
import { MOEDAS, type Moeda } from '../data/vida';
import type { Carreira } from './carreira';
import { conferir, somar } from './conquistas';
import { Rng, derivar } from './rng';

/** `passos`: tamanho do gráfico. `teto`: a operação fecha sozinha ali. `idade`: antes dela, a corretora não aceita. */
export const TRADER = { passos: 72, teto: 10, taxa: 0.02, porJogo: 3, minimo: 100, idade: 18, guarda: 5 };
export interface Operacao { moeda: Moeda; pos: number; saiu: number }
export interface Trader { /** Operações desde o último jogo. */ feitas: number; aberta: { moeda: Moeda; valor: number; n: number } | null; ultimas: Operacao[] }
export const traderNovo = (): Trader => ({ feitas: 0, aberta: null, ultimas: [] });

export function traderValido(x: unknown): Trader {
  const v = (x && typeof x === 'object' ? x : {}) as Partial<Trader>, num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0, tem = (k: unknown) => typeof k === 'string' && Object.hasOwn(MOEDAS, k), a = v.aberta;
  return {
    feitas: num(v.feitas) ? Math.floor(v.feitas) : 0,
    aberta: a && tem(a.moeda) && num(a.valor) && num(a.n) ? { moeda: a.moeda, valor: Math.round(a.valor), n: Math.floor(a.n) } : null,
    ultimas: Array.isArray(v.ultimas) ? v.ultimas.filter((o) => o && tem(o.moeda) && num(o.pos) && num(o.saiu)).slice(0, TRADER.guarda) : [],
  };
}

/**
 * Quanto vale cada real posto, passo a passo: começa em 1, e 0 é a moeda que virou pó.
 * Em média, cada passo não ganha nem perde: esperar mais ou menos muda o risco, nunca a conta. Quem ganha sempre é a taxa.
 */
export function caminho(seed: number, k: Moeda): number[] {
  const rng = new Rng(seed), { balanca, quebra } = MOEDAS[k], risco = 1 - (1 - quebra) ** (1 / TRADER.passos), base = balanca / Math.sqrt(TRADER.passos), v = [1];
  for (let i = 0; i < TRADER.passos; i++) {
    const antes = v[i]!;
    if (antes === 0 || antes >= TRADER.teto) break;
    // De vez em quando o mercado sacode mais forte, para qualquer lado.
    const s = base * (rng.next() < 0.08 ? 2.6 : 0.8), g = rng.gauss();
    v.push(rng.next() < risco ? 0 : Math.min(TRADER.teto, (antes * Math.exp(s * g - (s * s) / 2)) / (1 - risco)));
  }
  return v;
}
export const caminhoAberto = (c: Carreira): number[] => { const a = c.patrimonio.trader.aberta; return a ? caminho(derivar(c.seed, 26000 + a.n), a.moeda) : [1]; };
/** O que cai na conta vendendo por esse preço. */
export const recebe = (valor: number, preco: number) => Math.round(valor * preco * (1 - TRADER.taxa));

export const restam = (c: Carreira) => Math.max(0, TRADER.porJogo - c.patrimonio.trader.feitas);
export const podeOperar = (c: Carreira) => c.idade >= TRADER.idade && restam(c) > 0 && !c.patrimonio.trader.aberta && c.dinheiro >= TRADER.minimo;
/** O dinheiro sai da conta já na compra: fechar o jogo no meio não desfaz a operação. */
export function comprarMoeda(c: Carreira, moeda: Moeda, quanto: number): Carreira {
  const valor = Math.round(quanto), t = c.patrimonio.trader;
  if (!podeOperar(c) || !(valor >= TRADER.minimo) || valor > c.dinheiro) return c;
  return { ...c, dinheiro: c.dinheiro - valor, patrimonio: { ...c.patrimonio, trader: { ...t, feitas: t.feitas + 1, aberta: { moeda, valor, n: c.marcas.operacoes ?? 0 } } } };
}
/** Vende no passo `i` do gráfico, ou no fim dele. */
export function venderMoeda(c: Carreira, i = Infinity): Carreira {
  const t = c.patrimonio.trader, a = t.aberta;
  if (!a) return c;
  const v = caminhoAberto(c), preco = v[Math.max(0, Math.min(v.length - 1, i))]!, saiu = recebe(a.valor, preco);
  const d: Carreira = { ...c, dinheiro: c.dinheiro + saiu, marcas: { ...c.marcas }, patrimonio: { ...c.patrimonio, trader: { ...t, aberta: null, ultimas: [{ moeda: a.moeda, pos: a.valor, saiu }, ...t.ultimas].slice(0, TRADER.guarda) } } };
  somar(d, 'operacoes');
  if (saiu >= a.valor * 2) somar(d, 'dobras');
  if (preco === 0) somar(d, 'pos');
  return conferir(d);
}

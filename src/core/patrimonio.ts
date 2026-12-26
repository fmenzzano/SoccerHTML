/** O dinheiro fora do campo: veraneio, negócios, aplicações, equipe, estilo de vida e namoro. */
import { LUXOS } from '../data/aparencia';
import { APLICACOES, CARROS, CASAS, EQUIPE, NEGOCIOS, NOMES_PAR, VERANEIOS, type Aplicacao, type Funcao } from '../data/vida';
import type { Carreira } from './carreira';
import { conferir, somar } from './conquistas';
import { Rng, derivar } from './rng';
import { traderNovo, traderValido, type Trader } from './trader';
import { gastar, livres, subir, tetoEnergia } from './vida';

export interface Patrimonio { veraneios: number[]; negocios: Record<string, number>; aplicado: Record<Aplicacao, number>; /** Quanto cada aplicação mudou no último jogo. */ ultimo: Record<Aplicacao, number>; equipe: Funcao[]; trader: Trader }
export interface Namoro { quem: 'namorada' | 'namorado'; nome: string; afeto: number; jogos: number; casados?: boolean }

export const NEGOCIO = { vago: 0.08, venda: 0.9, aluguelCasa: 0.005 };
export const NAMORO = { comeco: 45, encontro: 16, esfria: 5, bem: 60, casar: 90, jogosCasar: 20, energia: 4, energiaCasado: 6, cansa: 4 };
const TIPOS = Object.keys(APLICACOES) as Aplicacao[];
const zero = (): Record<Aplicacao, number> => ({ poupanca: 0, fundo: 0, bolsa: 0 });
export const patrimonioNovo = (): Patrimonio => ({ veraneios: [], negocios: {}, aplicado: zero(), ultimo: zero(), equipe: [], trader: traderNovo() });

/** Save de antes ou mexido à mão: aproveita o que faz sentido. */
export function patrimonioValido(x: unknown): Patrimonio {
  const v = (x && typeof x === 'object' ? x : {}) as Partial<Record<keyof Patrimonio, unknown>>, novo = patrimonioNovo();
  const num = (o: unknown, k: string) => { const n = o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : 0; return typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : 0; };
  if (Array.isArray(v.veraneios)) novo.veraneios = [...new Set(v.veraneios as number[])].filter((n) => Number.isInteger(n) && !!VERANEIOS[n]);
  for (const q of NEGOCIOS) { const n = Math.max(0, Math.min(q.max, num(v.negocios, q.id))); if (n) novo.negocios[q.id] = n; }
  for (const k of TIPOS) { novo.aplicado[k] = Math.max(0, num(v.aplicado, k)); novo.ultimo[k] = num(v.ultimo, k); }
  if (Array.isArray(v.equipe)) novo.equipe = (Object.keys(EQUIPE) as Funcao[]).filter((k) => (v.equipe as unknown[]).includes(k));
  novo.trader = traderValido(v.trader);
  return novo;
}
/** Quem já aparecia acompanhado na foto continua acompanhado. */
export function namoroValido(c: Carreira): Namoro | null {
  const n = c.namoro, par = c.aparencia.companhia;
  if (par === 'ninguem') return null;
  if (n && n.quem === par && typeof n.nome === 'string' && [n.afeto, n.jogos].every((v) => typeof v === 'number' && Number.isFinite(v))) return { ...n, nome: n.nome.slice(0, 20), afeto: Math.max(1, Math.min(100, n.afeto)) };
  return { quem: par, nome: nomeDe(c, par), afeto: NAMORO.bem, jogos: 0 };
}

const com = (c: Carreira, p: Partial<Patrimonio>, d = 0): Carreira => ({ ...c, dinheiro: c.dinheiro + d, patrimonio: { ...c.patrimonio, ...p } });
export const temNaEquipe = (c: Carreira, k: Funcao) => c.patrimonio.equipe.includes(k);
export const descansoExtra = (c: Carreira) => Math.max(0, ...c.patrimonio.veraneios.map((n) => VERANEIOS[n]!.descanso));
export const custoDe = (c: Carreira, k: Funcao) => Math.max(20, Math.round((c.salario * EQUIPE[k].parte) / 10) * 10);
/** Veraneio e equipe somados às contas da semana. */
export const custosExtras = (c: Carreira) => c.patrimonio.veraneios.reduce((s, n) => s + VERANEIOS[n]!.custo, 0) + c.patrimonio.equipe.reduce((s, k) => s + custoDe(c, k), 0);
export const aluguelDaCasa = (n: number) => Math.round((CASAS[n]!.preco * NEGOCIO.aluguelCasa) / 5) * 5;

/** Descansar mais abaixa o teto do que dá para guardar: a energia no jogo é a mesma, só muda de lugar. */
const noTeto = (c: Carreira): Carreira => ({ ...c, energia: Math.min(c.energia, tetoEnergia(c)) });
export function comprarVeraneio(c: Carreira, n: number): Carreira {
  const q = VERANEIOS[n];
  return !q || c.patrimonio.veraneios.includes(n) || c.dinheiro < q.preco ? c : conferir(noTeto(com(c, { veraneios: [...c.patrimonio.veraneios, n] }, -q.preco)));
}
export const quantos = (c: Carreira, id: string) => c.patrimonio.negocios[id] ?? 0;
export function comprarNegocio(c: Carreira, id: string): Carreira {
  const q = NEGOCIOS.find((x) => x.id === id), n = quantos(c, id);
  return !q || n >= q.max || c.dinheiro < q.preco ? c : conferir(com(c, { negocios: { ...c.patrimonio.negocios, [id]: n + 1 } }, -q.preco));
}
export const valorDeVenda = (preco: number) => Math.round((preco * NEGOCIO.venda) / 10) * 10;
export function venderNegocio(c: Carreira, id: string): Carreira {
  const q = NEGOCIOS.find((x) => x.id === id), n = quantos(c, id);
  return !q || !n ? c : com(c, { negocios: { ...c.patrimonio.negocios, [id]: n - 1 } }, valorDeVenda(q.preco));
}
/** `quanto` positivo aplica, negativo resgata. */
export function aplicar(c: Carreira, k: Aplicacao, quanto: number): Carreira {
  const tem = c.patrimonio.aplicado[k], q = Math.round(quanto);
  if (!q || q > c.dinheiro || -q > tem || (q > 0 && tem + q < APLICACOES[k].minimo)) return c;
  return conferir(com(c, { aplicado: { ...c.patrimonio.aplicado, [k]: tem + q } }, -q));
}
export const alternarEquipe = (c: Carreira, k: Funcao): Carreira => com(c, { equipe: temNaEquipe(c, k) ? c.patrimonio.equipe.filter((x) => x !== k) : [...c.patrimonio.equipe, k] });

/** O que pinga depois de cada jogo. Muda a carreira recebida e devolve as linhas do extrato. */
export function renderPatrimonio(c: Carreira, seed: number): { aluguel: number; rende: number; vagos: number } {
  const rng = new Rng(derivar(seed, 77)), p = c.patrimonio;
  let aluguel = 0, vagos = 0;
  const entra = (v: number) => { if (rng.next() < NEGOCIO.vago) vagos++; else aluguel += v; };
  for (const n of c.casas) if (n !== c.casa && CASAS[n]!.preco) entra(aluguelDaCasa(n));
  for (const q of NEGOCIOS) for (let i = 0; i < quantos(c, q.id); i++) { entra(q.rende); if (q.torcida) c.torcida = subir(c.torcida, q.torcida); }
  const aplicado = zero(), ultimo = zero();
  for (const k of TIPOS) { const q = APLICACOES[k], tem = p.aplicado[k]; ultimo[k] = tem ? Math.round(tem * Math.max(-0.2, q.media + rng.gauss() * q.balanca)) : 0; aplicado[k] = tem + ultimo[k]; }
  c.patrimonio = { ...p, aplicado, ultimo, trader: { ...p.trader, feitas: 0 } };
  c.dinheiro += aluguel;
  if (aluguel) somar(c, 'alugueis', aluguel);
  if (temNaEquipe(c, 'assessor')) c.torcida = subir(c.torcida, 0.8);
  return { aluguel, vagos, rende: TIPOS.reduce((s, k) => s + ultimo[k], 0) };
}
/** Conta corrente, aplicações, casas, carros e negócios pelo preço de compra. */
export const fortuna = (c: Carreira) => c.dinheiro + (c.patrimonio.trader.aberta?.valor ?? 0) + TIPOS.reduce((s, k) => s + c.patrimonio.aplicado[k], 0) + c.casas.reduce((s, n) => s + CASAS[n]!.preco, 0) + c.carros.reduce((s, n) => s + CARROS[n]!.preco, 0)
  + c.patrimonio.veraneios.reduce((s, n) => s + VERANEIOS[n]!.preco, 0) + NEGOCIOS.reduce((s, q) => s + quantos(c, q.id) * q.preco, 0) + c.luxos.reduce((s, k) => s + LUXOS[k].preco, 0);

// ---------- Estilo de vida ----------

/** De 0 a 100, pela casa, o carro e o luxo em uso, o melhor veraneio e até três acessórios comprados, vestidos ou não. O primeiro degrau vale mais do que o último. */
export function estiloDeVida(c: Carreira): number {
  const pts = (preco: number, teto: number, max: number) => (max * Math.log1p(preco / 4000)) / Math.log1p(teto / 4000);
  const praia = Math.max(0, ...c.patrimonio.veraneios.map((n) => VERANEIOS[n]!.preco)), veste = Math.min(3, c.acessorios.length);
  return Math.min(100, Math.round(pts(CASAS[c.casa]!.preco, 1500000, 32) + pts(CARROS[c.carro]!.preco, 1200000, 26) + pts(praia, 900000, 14) + c.usa.length * 4 + veste * 2));
}
export const NIVEIS_VIDA = [[0, 'Vida simples'], [20, 'Vida confortável'], [45, 'Boa vida'], [70, 'Vida de luxo'], [90, 'Vida de lenda']] as const;
export const nivelDeVida = (n: number): string => NIVEIS_VIDA.reduce<string>((s, [de, nome]) => (n >= de ? nome : s), NIVEIS_VIDA[0][1]);
/** Quanto as marcas pagam a mais por quem vive bem. */
export const bonusMarca = (c: Carreira) => 1 + estiloDeVida(c) * 0.003 + (temNaEquipe(c, 'empresario') ? 0.3 : 0);
/** Ostentar sem jogar bem irrita a arquibancada. */
export const ostenta = (c: Carreira) => c.jejum >= 4 && estiloDeVida(c) >= 45;

// ---------- Namoro ----------

const nomeDe = (c: Carreira, quem: Namoro['quem']) => new Rng(derivar(c.seed, 23000 + (c.marcas.saidas ?? 0))).escolher(NOMES_PAR[quem]);
export const chanceDeConhecer = (c: Carreira) => Math.min(0.9, 0.18 + estiloDeVida(c) * 0.005 + c.fama * 0.002);
export const custoSair = (c: Carreira) => Math.max(120, Math.round((c.salario * 0.2) / 10) * 10);
export const custoCasamento = (c: Carreira) => Math.max(5000, Math.round((c.salario * 6) / 100) * 100);
export const podeSair = (c: Carreira) => c.idade >= 18 && livres(c) > 0 && !c.semana.feitas.includes('sair') && c.dinheiro >= custoSair(c) && c.energia >= NAMORO.cansa + 10;
/** Sozinho, tenta conhecer alguém; acompanhado, é um encontro. Ocupa um espaço da semana. */
export function sair(c0: Carreira, quem: Namoro['quem']): Carreira {
  if (!podeSair(c0)) return c0;
  const c = gastar(c0, 'sair'), n = c0.namoro;
  c.dinheiro -= custoSair(c0); c.energia -= NAMORO.cansa;
  somar(c, 'saidas');
  if (n) c.namoro = { ...n, afeto: Math.min(100, n.afeto + NAMORO.encontro) };
  else if (new Rng(derivar(c0.seed, 24000 + (c0.marcas.saidas ?? 0))).next() < chanceDeConhecer(c0)) {
    c.namoro = { quem, nome: nomeDe(c, quem), afeto: NAMORO.comeco, jogos: 0 };
    c.aparencia = { ...c.aparencia, companhia: quem };
  }
  return conferir(c);
}
export const podeCasar = (c: Carreira) => !!c.namoro && !c.namoro.casados && c.namoro.afeto >= NAMORO.casar && c.namoro.jogos >= NAMORO.jogosCasar;
export function casar(c: Carreira): Carreira {
  if (!podeCasar(c) || c.dinheiro < custoCasamento(c)) return c;
  const d = { ...c, marcas: { ...c.marcas }, dinheiro: c.dinheiro - custoCasamento(c), torcida: subir(c.torcida, 6), elenco: subir(c.elenco, 6), namoro: { ...c.namoro!, casados: true } };
  somar(d, 'casamentos');
  return conferir(d);
}
/** O nome é de quem joga. Vazio não vale. */
export const nomePar = (c: Carreira, nome: string): Carreira => { const n = nome.replace(/\s+/g, ' ').trim().slice(0, 16); return c.namoro && n.length >= 2 && n !== c.namoro.nome ? { ...c, namoro: { ...c.namoro, nome: n } } : c; };
export const terminar = (c: Carreira): Carreira => ({ ...c, namoro: null, aparencia: { ...c.aparencia, companhia: 'ninguem' } });
export const energiaDoAmor = (c: Carreira) => (!c.namoro || c.namoro.afeto < NAMORO.bem ? 0 : c.namoro.casados ? NAMORO.energiaCasado : NAMORO.energia);
/** Sem encontro a relação esfria; no zero, acaba. Devolve o nome de quem foi embora. */
export function andarNamoro(c: Carreira): string | null {
  const n = c.namoro;
  if (!n) return null;
  const viu = c.semana.feitas.includes('sair'), afeto = n.afeto - (viu ? 0 : n.casados ? NAMORO.esfria / 2 : NAMORO.esfria);
  if (afeto <= 0) { Object.assign(c, terminar(c)); return n.nome; }
  c.namoro = { ...n, afeto, jogos: n.jogos + 1 };
  return null;
}

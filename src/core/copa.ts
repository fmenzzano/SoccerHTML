/** Mata-mata: copa nacional (a do Brasil tem 64 clubes) e playoffs de acesso da Série B. */
import { classificar, lambda, poisson, type Clube } from './liga';
import type { Rng } from './rng';
import type { Pais } from '../data/europa';
import { elencoInicial, escolherCraque } from './elenco';
import { estrangeiro } from '../data/mundo';

export const FASES = ['Primeira fase', 'Segunda fase', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'] as const;
/** Cada fase é jogada antes da rodada do campeonato com este índice. */
export const DATAS = [2, 5, 8, 11, 14, 17] as const;
/** Na Europa a temporada pode ter só 17 rodadas, e a Champions ocupa outras datas. */
export const DATAS_EUROPA = [2, 5, 8, 10, 12, 15] as const;
export const datasCopa = (p: Pais): readonly number[] => (p === 'BR' ? DATAS : DATAS_EUROPA);
/** Bicho por passar de fase; o último é o da taça. */
export const BICHO = [400, 700, 1500, 4000, 10000, 40000] as const;

export interface Confronto { a: string; b: string; ga: number; gb: number; pen: [number, number] | null; passa: string }
export interface Copa { fase: number; /** Mandante primeiro. */ chaves: [string, string][]; resultados: Confronto[][]; /** Entram na segunda fase. */ isentos?: string[] }

export const baralhar = <X>(l: X[], rng: Rng): X[] => l.map((x) => [rng.next(), x] as const).sort((p, q) => p[0] - q[0]).map(([, x]) => x);

/** Os 32 mais fortes só se encontram a partir da segunda fase; na primeira, o menor joga em casa. Com menos de 64 clubes, os maiores esperam a segunda. */
export function novaCopa(cs: readonly Clube[], rng: Rng): Copa {
  const o = [...cs].sort((a, b) => Number(b.div === 'A') - Number(a.div === 'A') || b.forca - a.forca).map((c) => c.id), isentos = o.splice(0, 64 - cs.length), m = o.length / 2;
  const grandes = baralhar(o.slice(0, m), rng), menores = baralhar(o.slice(m), rng);
  return { fase: 0, chaves: menores.map((x, i) => [x, grandes[i]!]), resultados: [], ...(isentos.length ? { isentos } : {}) };
}

/** Clube do Brasil ou de fora, no mesmo formato. */
export function clubeDe(cs: readonly Clube[], id: string): Clube {
  const meu = cs.find((c) => c.id === id), f = estrangeiro(id);
  if (meu || !f) return meu!;
  const c: Clube = { id, div: 'A', forca: f.forca, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, craque: 0, gols: 0, elenco: elencoInicial(id, f.forca) };
  escolherCraque(c);
  return c;
}
const de = clubeDe;
/** Placar sem mexer na tabela do campeonato. */
export function placar(a: Clube, b: Clube, rng: Rng): [number, number] {
  return [poisson(lambda(a.forca, b.forca, true), rng), poisson(lambda(b.forca, a.forca, false), rng)];
}
const PENAIS: [number, number][] = [[4, 3], [5, 4], [4, 2], [3, 1], [6, 5]];
export function decidir(a: Clube, b: Clube, rng: Rng): Confronto {
  const [ga, gb] = placar(a, b, rng), base = { a: a.id, b: b.id, ga, gb };
  if (ga !== gb) return { ...base, pen: null, passa: ga > gb ? a.id : b.id };
  const [x, y] = PENAIS[rng.inteiro(0, PENAIS.length - 1)]!, casa = rng.next() < 0.5;
  return { ...base, pen: casa ? [x, y] : [y, x], passa: casa ? a.id : b.id };
}
export const chaveDe = (q: Copa, id: string) => q.chaves.find((x) => x.includes(id));
/** Fecha a fase: o seu jogo entra pronto, os outros são sorteados, e quem passou forma as chaves novas. */
export function passarFase(q: Copa, cs: readonly Clube[], rng: Rng, meu?: Confronto): Copa {
  const r = q.chaves.map(([a, b]) => (meu && meu.a === a && meu.b === b ? meu : decidir(de(cs, a), de(cs, b), rng)));
  const vivos = baralhar([...r.map((x) => x.passa), ...(q.fase === 0 ? q.isentos ?? [] : [])], rng);
  return { ...q, fase: q.fase + 1, resultados: [...q.resultados, r], chaves: vivos.length < 2 ? [] : Array.from({ length: vivos.length / 2 }, (_, i) => [vivos[i * 2]!, vivos[i * 2 + 1]!]) };
}
export const campeao = (q: Copa) => (q.fase >= FASES.length ? q.resultados.at(-1)![0]!.passa : null);
/** Até onde um clube foi: fases vencidas e se ainda está dentro. */
export function campanha(q: Copa, id: string): { venceu: number; vivo: boolean } {
  const isento = !!q.isentos?.includes(id);
  return { venceu: q.resultados.filter((r) => r.some((x) => x.passa === id)).length + Number(isento && q.fase > 0), vivo: campeao(q) === id || !!chaveDe(q, id) || (isento && q.fase === 0) };
}

// ---------- Playoffs da Série B ----------

/** Terceiro contra sexto e quarto contra quinto, ida e volta. A volta é na casa de quem fez mais pontos, e o empate é dele. */
export interface ChavePlayoff { melhor: string; pior: string; /** Gols do melhor e do pior, em cada jogo. */ jogos: [number, number][] }
export interface Playoff { jogo: number; chaves: ChavePlayoff[] }
export function novoPlayoff(cs: readonly Clube[]): Playoff {
  const t = classificar(cs, 'B').map((c) => c.id);
  return { jogo: 0, chaves: [{ melhor: t[2]!, pior: t[5]!, jogos: [] }, { melhor: t[3]!, pior: t[4]!, jogos: [] }] };
}
export const soma = (k: ChavePlayoff): [number, number] => k.jogos.reduce<[number, number]>((s, j) => [s[0] + j[0], s[1] + j[1]], [0, 0]);
export const quemSobe = (k: ChavePlayoff) => { const [m, p] = soma(k); return m >= p ? k.melhor : k.pior; };
/** `meu`: gols do melhor e do pior na sua chave. */
export function passarPlayoff(q: Playoff, cs: readonly Clube[], rng: Rng, meu?: { chave: ChavePlayoff; jogo: [number, number] }): Playoff {
  return { jogo: q.jogo + 1, chaves: q.chaves.map((k) => {
    if (meu && k.melhor === meu.chave.melhor) return { ...k, jogos: [...k.jogos, meu.jogo] };
    const volta = q.jogo === 1, [x, y] = volta ? placar(de(cs, k.melhor), de(cs, k.pior), rng) : placar(de(cs, k.pior), de(cs, k.melhor), rng);
    return { ...k, jogos: [...k.jogos, volta ? [x, y] : [y, x]] };
  }) };
}
export function simularPlayoffs(cs: readonly Clube[], rng: Rng): string[] {
  let q = novoPlayoff(cs);
  while (q.jogo < 2) q = passarPlayoff(q, cs, rng);
  return q.chaves.map(quemSobe);
}

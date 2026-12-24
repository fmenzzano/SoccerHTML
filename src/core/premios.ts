/** Artilharia, notas do campeonato e quanto cada prêmio paga. */
import { PAISES, paisDe } from '../data/europa';
import type { Carreira } from './carreira';
import { classificar, pontos, type Clube, type Divisao } from './liga';
import { derivar } from './rng';

/** Prêmio do campeão, em cada divisão. Os outros são fatias dele. */
export const PREMIO: Record<Divisao, number> = { A: 60000, B: 9000, C: 4000 };
export const FATIA = { campeao: 1, vice: 0.5, terceiro: 0.3, acesso: 0.5, artilheiro: 0.4, melhor: 0.4 } as const;
export type TipoPremio = keyof typeof FATIA;
export interface Premio { tipo: TipoPremio; valor: number }
export const valorPremio = (tipo: TipoPremio, div: Divisao, clube: string) => Math.round((PREMIO[div] * FATIA[tipo] * PAISES[paisDe(clube)].salario) / 10) * 10;

/** `craque` é o número do jogador; quem é você vem com `eu`. */
export interface Lider { craque: number; id: string; v: number; eu: boolean }
/** Quem não joga ao menos metade das rodadas não concorre a melhor do campeonato. */
export const MINIMO_JOGOS = 0.5;

/** Seus números só no campeonato. Save antigo não separava as notas: divide pela média do ano. */
export function naLiga(c: Carreira): { jogos: number; gols: number; notas: number } {
  const t = c.temporada, gols = t.gols - (t.fora ?? 0), jogos = Math.min(t.jogos, c.rodada);
  return { gols, ...(t.liga ?? { jogos, notas: t.jogos ? (t.notas / t.jogos) * jogos : 0 }) };
}

/** Nota do goleador de um clube que o jogo não simula lance a lance: gols dele e campanha do time. */
export function notaDoCraque(k: Clube, ano: number): number {
  if (!k.j) return 0;
  let h = 0;
  for (const l of k.id) h = h * 31 + l.charCodeAt(0);
  const dia = (derivar(h, ano * 1000 + Math.abs(k.craque)) >>> 0) / 2 ** 32;
  return Math.round(Math.min(8.6, 5.7 + (pontos(k) / k.j) * 0.4 + (k.gols / k.j) * 0.9 + (dia - 0.5) * 0.5) * 100) / 100;
}

const ordenar = (l: Lider[]) => l.sort((a, b) => b.v - a.v || Number(b.eu) - Number(a.eu));
const daDivisao = (c: Carreira, div: Divisao) => c.clubes.filter((x) => x.div === div);
const souDaqui = (c: Carreira, div: Divisao) => c.clubes.find((x) => x.id === c.clube)?.div === div;
export function artilharia(c: Carreira, div: Divisao): Lider[] {
  return ordenar([...daDivisao(c, div).flatMap((x) => x.elenco.filter((j) => j[2] > 0).map((j) => ({ craque: j[0], id: x.id, v: j[2], eu: false }))), ...(souDaqui(c, div) ? [{ craque: 0, id: c.clube, v: naLiga(c).gols, eu: true }] : [])]);
}
/** Dá para concorrer a melhor do campeonato? */
export function concorre(c: Carreira): boolean { const { jogos } = naLiga(c); return jogos > 0 && jogos >= c.rodada * MINIMO_JOGOS; }
export function melhores(c: Carreira, div: Divisao): Lider[] {
  const { jogos, notas } = naLiga(c);
  return ordenar([...daDivisao(c, div).filter((x) => x.j > 0).map((x) => ({ craque: x.craque, id: x.id, v: notaDoCraque(x, c.ano), eu: false })), ...(souDaqui(c, div) && concorre(c) ? [{ craque: 0, id: c.clube, v: Math.round((notas / jogos) * 100) / 100, eu: true }] : [])]);
}

/** Chame antes de a tabela zerar. */
export function premiosDoAno(c: Carreira, div: Divisao, subiu: boolean): { premios: Premio[]; artilheiro: Lider; melhor: Lider } {
  const pos = classificar(c.clubes, div).findIndex((x) => x.id === c.clube) + 1, artilheiro = artilharia(c, div)[0]!, melhor = melhores(c, div)[0]!;
  const lugar: TipoPremio | null = pos === 1 ? 'campeao' : pos === 2 ? 'vice' : subiu ? 'acesso' : pos === 3 ? 'terceiro' : null;
  const tipos = [lugar, artilheiro.eu && artilheiro.v > 0 ? 'artilheiro' : null, melhor.eu ? 'melhor' : null].filter((x): x is TipoPremio => !!x);
  return { premios: tipos.map((tipo) => ({ tipo, valor: valorPremio(tipo, div, c.clube) })), artilheiro, melhor };
}

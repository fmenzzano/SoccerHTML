import { CLUBES, DIVISAO_INICIAL } from '../data/clubes';
import { CLUBES_EUROPA, PAISES, paisDe, type Pais } from '../data/europa';
import { creditar, elencoInicial, envelhecer, escolherCraque, quemMarca, type Jogador } from './elenco';
import type { Rng } from './rng';

export type Divisao = 'A' | 'B' | 'C';
export const DIVISOES: readonly Divisao[] = ['A', 'B', 'C'];
/** No Brasil são três; na Europa, duas. */
export const divisoesDe = (p: Pais) => DIVISOES.filter((d) => PAISES[p].ligas[d]);
/** Turno único. Na Série C, com 24 clubes, cada um enfrenta 19 dos 23 rivais. */
export const RODADAS = 19;
export const rodadasDe = (p: Pais) => PAISES[p].rodadas;
/** Quantos sobem e quantos caem entre uma divisão e a outra. */
export const VAGAS = 4;
/** Na Europa sobem e caem três, sem playoff. */
export const vagasDe = (p: Pais) => (p === 'BR' ? VAGAS : 3);
/** Na Série B, dois sobem direto e quatro disputam as outras duas vagas nos playoffs. */
export const sobeEm = (div: Divisao, pos: number, p: Pais = 'BR') => (p !== 'BR' ? div === 'B' && pos <= vagasDe(p) : div === 'B' ? pos <= 2 : div === 'C' && pos <= VAGAS);
export const playoffEm = (div: Divisao, pos: number, p: Pais = 'BR') => p === 'BR' && div === 'B' && pos >= 3 && pos <= 6;
export const caiEm = (div: Divisao, pos: number, total: number, p: Pais = 'BR') => (p === 'BR' ? div !== 'C' : div === 'A') && pos > total - vagasDe(p);

export interface Clube {
  id: string; div: Divisao; forca: number;
  j: number; v: number; e: number; d: number; gp: number; gc: number;
  /** Melhor jogador do clube e os gols dele na temporada. */
  craque: number; gols: number;
  elenco: Jogador[];
}

const novo = (id: string, div: Divisao, forca: number): Clube => { const c: Clube = { id, div, forca, ...zero(), craque: 0, elenco: elencoInicial(id, forca) }; escolherCraque(c); return c; };
export const novoMundo = (): Clube[] => CLUBES.map((c) => novo(c.id, DIVISAO_INICIAL[c.id]!, c.forca));
/** As duas divisões de um país europeu. */
export const novoPais = (p: Pais): Clube[] => (p === 'BR' ? novoMundo() : CLUBES_EUROPA[p].map((c) => novo(c.id, c.div, c.forca)));
const zero = () => ({ j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, gols: 0 });

export const pontos = (c: Clube) => c.v * 3 + c.e;
/** Quem já não pode ser alcançado; na última rodada, o primeiro colocado. */
export function campeaoCerto(cs: readonly Clube[], div: Divisao, rodadas: number): string | null {
  const [a, ...r] = classificar(cs, div);
  if (!a?.j) return null;
  return r.every((x) => (x.j >= rodadas && a.j >= rodadas) || pontos(a) > pontos(x) + 3 * Math.max(0, rodadas - x.j)) ? a.id : null;
}
/** Pontos, vitórias, saldo, gols pró e, por fim, a sigla. */
export function classificar(cs: readonly Clube[], div: Divisao): Clube[] {
  return cs.filter((c) => c.div === div).sort((a, b) => pontos(b) - pontos(a) || b.v - a.v || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || a.id.localeCompare(b.id));
}

/** Turno único pelo método do círculo: pares [mandante, visitante]. O mando inverte de um ano para o outro. */
export function rodada(ids: readonly string[], r: number, ano = 1): [string, string][] {
  const o = [...ids].sort(), n = o.length, volta = ano % 2 === 0, k = r % (n - 1);
  const giro = [o[0]!, ...o.slice(1).map((_, i) => o[1 + ((i + k) % (n - 1))]!)];
  return Array.from({ length: n / 2 }, (_, i) => {
    const a = giro[i]!, b = giro[n - 1 - i]!;
    const casa = (i === 0 ? k % 2 === 0 : i % 2 === 0) !== volta;
    return casa ? [a, b] : [b, a];
  });
}

/** `mandante` nulo é campo neutro: a vantagem é dividida. */
export function lambda(ataque: number, defesa: number, mandante: boolean | null): number {
  return Math.min(4.5, Math.max(0.2, 1.25 * Math.exp(0.035 * (ataque - defesa)) + (mandante === null ? 0.1 : mandante ? 0.2 : 0)));
}
export function poisson(l: number, rng: Rng): number {
  const lim = Math.exp(-l);
  let k = 0, p = rng.next();
  while (p > lim) { k++; p *= rng.next(); }
  return k;
}

export function lancarPlacar(a: Clube, b: Clube, ga: number, gb: number): void {
  a.j++; b.j++; a.gp += ga; a.gc += gb; b.gp += gb; b.gc += ga;
  if (ga > gb) { a.v++; b.d++; } else if (ga < gb) { b.v++; a.d++; } else { a.e++; b.e++; }
}

/** Reparte os gols do time entre quem joga nele. */
export function golsDoTime(c: Clube, gols: number, rng: Rng, espalha = 0): void {
  for (let i = 0; i < gols; i++) creditar(c, quemMarca(c, rng.inteiro(0, 2 ** 31), espalha));
}
export function simularJogo(a: Clube, b: Clube, rng: Rng): [number, number] {
  const ga = poisson(lambda(a.forca, b.forca, true), rng), gb = poisson(lambda(b.forca, a.forca, false), rng);
  lancarPlacar(a, b, ga, gb);
  golsDoTime(a, ga, rng); golsDoTime(b, gb, rng);
  return [ga, gb];
}

/** Leva a liga de um país, que corre sem você, até a rodada pedida. */
export function jogarAte(cs: Clube[], ate: number, ano: number, rng: Rng): void {
  const por = new Map(cs.map((c) => [c.id, c])), divs = divisoesDe(paisDe(cs[0]!.id)).map((d) => cs.filter((c) => c.div === d).map((c) => c.id));
  for (let r = cs[0]!.j; r < ate; r++) for (const ids of divs) for (const [a, b] of rodada(ids, r, ano)) simularJogo(por.get(a)!, por.get(b)!, rng);
}

/** Sobem quatro, caem quatro (três na Europa); forças oscilam e a tabela zera. `playoffs` são os dois que subiram no mata-mata da B. */
export function virarTemporada(cs: Clube[], rng: Rng, playoffs: readonly string[], p: Pais = 'BR'): { sobem: string[]; caem: string[]; campeoes: Record<Divisao, string | null> } {
  const t = { A: classificar(cs, 'A'), B: classificar(cs, 'B'), C: classificar(cs, 'C') };
  const sobem = [...t.B.filter((c, i) => sobeEm('B', i + 1, p) || playoffs.includes(c.id)), ...t.C.slice(0, VAGAS)], caem = [...t.A.slice(-vagasDe(p)), ...(p === 'BR' ? t.B.slice(-VAGAS) : [])];
  const campeoes = { A: t.A[0]!.id, B: t.B[0]!.id, C: t.C[0]?.id ?? null };
  // Antes de a tabela zerar: o overall responde ao que cada um fez no ano.
  envelhecer(cs, rng);
  for (const c of sobem) { c.div = c.div === 'B' ? 'A' : 'B'; c.forca += 5; }
  for (const c of caem) { c.div = c.div === 'A' ? 'B' : 'C'; c.forca -= 3; }
  const meio = { ...PAISES[p].meio, C: 42 }, base = p === 'BR' ? null : new Map(CLUBES_EUROPA[p].map((c) => [c.id, c]));
  for (const c of cs) {
    // Na Europa os gigantes seguem gigantes: metade do alvo é a força de origem.
    const b = base?.get(c.id), alvo = b && b.div === c.div ? (b.forca + meio[c.div]) / 2 : meio[c.div];
    c.forca = Math.round(Math.max(34, Math.min(p === 'BR' ? 90 : 93, c.forca + (alvo - c.forca) * 0.08 + rng.entre(-2.5, 2.5))));
    Object.assign(c, zero());
  }
  return { sobem: sobem.map((c) => c.id), caem: caem.map((c) => c.id), campeoes };
}

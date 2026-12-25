/** Libertadores com 32 clubes e Mundial de dois jogos. */
import { AMERICA, RESTO } from '../data/mundo';
import { baralhar, clubeDe, decidir, placar, type Confronto } from './copa';
import { classificar, type Clube } from './liga';
import type { Rng } from './rng';

export const FASES_LIB = ['Fase de grupos, 1º jogo', 'Fase de grupos, 2º jogo', 'Fase de grupos, 3º jogo', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'] as const;
export const DATAS_LIB = [1, 4, 7, 10, 13, 16, 18] as const;
/** Bicho: vitória na fase de grupos e cada classificação; o último é o da taça. */
export const BICHO_LIB = [1500, 1500, 1500, 6000, 12000, 25000, 90000] as const;
export const BICHO_MUNDIAL = [25000, 150000] as const;
export const GRUPOS = 3;
export const VAGAS_LIB = 6;
/** Vagas do Brasil em 2027. */
export const BRASIL_2027 = ['PAL', 'FLA', 'CRU', 'FLU', 'BAH', 'GRE', 'CAP', 'SAN'] as const;

export interface Liberta { fase: number; grupos: string[][]; /** Jogos de hoje, mandante primeiro. */ chaves: [string, string][]; resultados: Confronto[][] }
export interface Mundial { jogo: number; rivais: [string, string] }

/** Campeões da América e da Copa entram primeiro; o resto sai da tabela da Série A. São sempre oito, então os seis primeiros estão garantidos. */
export function vagasBrasil(cs: readonly Clube[], campeoes: readonly (string | null)[]): string[] {
  const l = [...new Set([...campeoes.filter((x): x is string => cs.some((c) => c.id === x)), ...classificar(cs, 'A').map((c) => c.id)])];
  return l.slice(0, 8);
}
export const JOGOS: [number, number][][] = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[2, 0], [3, 1]]];
const daRodada = (grupos: string[][], r: number): [string, string][] => grupos.flatMap((g) => JOGOS[r]!.map(([a, b]) => [g[a]!, g[b]!] as [string, string]));

/** Quatro potes por força; um brasileiro por grupo. */
export function novaLiberta(brasil: readonly string[], rng: Rng): Liberta {
  const br = baralhar([...brasil], rng), fora = [...AMERICA].sort((a, b) => b.forca - a.forca).map((c) => c.id), potes = [0, 1, 2].map((p) => baralhar(fora.slice(p * 8, p * 8 + 8), rng));
  const grupos = br.map((id, i) => baralhar([id, ...potes.map((p) => p[i]!)], rng));
  return { fase: 0, grupos, chaves: daRodada(grupos, 0), resultados: [] };
}
export interface LinhaGrupo { id: string; pontos: number; saldo: number; gols: number; jogos: number }
export const tabelaGrupo = (l: Liberta, g: readonly string[]) => pontuar(g, l.resultados.slice(0, GRUPOS).flat());
/** Tabela de quem disputou estes jogos. */
export function pontuar(g: readonly string[], jogos: readonly Confronto[]): LinhaGrupo[] {
  const t = g.map((id) => ({ id, pontos: 0, saldo: 0, gols: 0, jogos: 0 }));
  for (const x of jogos) for (const [eu, m, s] of [[x.a, x.ga, x.gb], [x.b, x.gb, x.ga]] as const) {
    const q = t.find((y) => y.id === eu);
    if (q) { q.jogos++; q.gols += m; q.saldo += m - s; q.pontos += m > s ? 3 : m === s ? 1 : 0; }
  }
  return t.sort((a, b) => b.pontos - a.pontos || b.saldo - a.saldo || b.gols - a.gols || a.id.localeCompare(b.id));
}
export const grupoDe = (l: Liberta, id: string) => l.grupos.find((g) => g.includes(id));
export const hojeNaLiberta = (l: Liberta, id: string) => l.chaves.find((x) => x.includes(id));

/** Primeiro recebe segundo de outro grupo, como na regra de 2027. */
function oitavas(l: Liberta, rng: Rng): [string, string][] {
  const t = l.grupos.map((g) => tabelaGrupo(l, g)), ordem = baralhar(l.grupos.map((_, i) => i), rng), passo = rng.inteiro(1, l.grupos.length - 1);
  return ordem.map((g, i) => [t[g]![0]!.id, t[ordem[(i + passo) % ordem.length]!]![1]!.id]);
}
export function passarLiberta(l: Liberta, cs: readonly Clube[], rng: Rng, meu?: Confronto): Liberta {
  const grupo = l.fase < GRUPOS;
  const r = l.chaves.map(([a, b]): Confronto => {
    if (meu && meu.a === a && meu.b === b) return meu;
    if (!grupo) return decidir(clubeDe(cs, a), clubeDe(cs, b), rng);
    const [ga, gb] = placar(clubeDe(cs, a), clubeDe(cs, b), rng);
    return { a, b, ga, gb, pen: null, passa: '' };
  });
  const n: Liberta = { ...l, fase: l.fase + 1, resultados: [...l.resultados, r], chaves: [] };
  if (n.fase < GRUPOS) n.chaves = daRodada(l.grupos, n.fase);
  else if (n.fase === GRUPOS) n.chaves = oitavas(n, rng);
  else if (r.length > 1) { const v = baralhar(r.map((x) => x.passa), rng); n.chaves = Array.from({ length: v.length / 2 }, (_, i) => [v[i * 2]!, v[i * 2 + 1]!]); }
  return n;
}
export const campeaoLib = (l: Liberta) => (l.fase >= FASES_LIB.length ? l.resultados.at(-1)![0]!.passa : null);
export const vivoNaLib = (l: Liberta, id: string) => campeaoLib(l) === id || !!hojeNaLiberta(l, id);
/** Mata-matas vencidos, com a passagem de grupo contando como o primeiro. */
export const fasesLib = (l: Liberta, id: string) => (l.fase < GRUPOS ? 0 : Number(l.grupos.some((g) => tabelaGrupo(l, g).slice(0, 2).some((x) => x.id === id))) + l.resultados.slice(GRUPOS).filter((r) => r.some((x) => x.passa === id)).length);

/** Semifinal contra outro continente e final contra o campeão do outro lado do Atlântico. */
export const novoMundial = (rng: Rng, final: string): Mundial => ({ jogo: 0, rivais: [RESTO[rng.inteiro(0, RESTO.length - 1)]!.id, final] });

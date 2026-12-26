/** Torneio de meio de ano: grupos de quatro e mata-mata em campo neutro. Serve à Copa América, à Copa do Mundo e à Copa do Mundo de Clubes. */
import { baralhar, type Confronto } from './copa';
import { elencoInicial, escolherCraque, tipico, type Jogador } from './elenco';
import { JOGOS, pontuar, type LinhaGrupo } from './liberta';
import { golsDoTime, lambda, poisson, type Clube } from './liga';
import type { Rng } from './rng';
import { JOGADORES, daBase, elencoDe, posicaoDe, type Setor } from '../data/jogadores';
import { BRASIL, SELECOES, VAGAS_COPA, selecao, type Confederacao, type Selecao } from '../data/selecoes';
import { AMERICA, ASTROS, RESTO } from '../data/mundo';
import { EUROPEUS, paisDe } from '../data/europa';

export type TipoTorneio = 'america' | 'copa' | 'clubes';
export interface Torneio {
  tipo: TipoTorneio; ano: number; fase: number;
  /** Quem você defende: a seleção, o seu clube, ou ninguém. */
  eu: string | null;
  /** Foi chamado para compor o grupo e começa no banco. */
  reserva: boolean;
  /** Você já viu a lista ou o aviso. */
  visto: boolean;
  times: Clube[]; grupos: string[][]; chaves: [string, string][]; resultados: Confronto[][];
  /** Seus números no torneio. */
  meus: { jogos: number; gols: number; assist: number };
}

/** Depois desta rodada o campeonato para, e o torneio começa. */
export const PAUSA = 12;
export const GRUPOS_T = 3;
/** Quanto cada gol já feito tira da chance do próximo: o artilheiro termina quase sempre com 6 a 12. */
const ESPALHA = 0.7;
const GRUPO = ['Fase de grupos, 1º jogo', 'Fase de grupos, 2º jogo', 'Fase de grupos, 3º jogo'], FINAIS = ['Quartas de final', 'Semifinal', 'Final'];
export const FASES_T: Record<TipoTorneio, readonly string[]> = { america: [...GRUPO, ...FINAIS], copa: [...GRUPO, 'Fase de 32', 'Oitavas de final', ...FINAIS], clubes: [...GRUPO, 'Oitavas de final', ...FINAIS] };
export const NOME_T: Record<TipoTorneio, string> = { america: 'Copa América', copa: 'Copa do Mundo', clubes: 'Copa do Mundo de Clubes' };
/** Como na vida real a partir de 2027: Copa América em 2028, Mundial de Clubes em 2029, Copa em 2030, e assim por diante. */
export const tipoDoAno = (ano: number): TipoTorneio | null => ([null, null, 'america', 'clubes'] as const)[ano % 4] ?? (ano % 4 === 0 ? 'copa' : null);
/** Bicho por vitória; o último é o da taça. */
export const BICHO_T: Record<TipoTorneio, readonly number[]> = {
  america: [6000, 6000, 6000, 20000, 45000, 160000],
  copa: [12000, 12000, 12000, 25000, 45000, 80000, 150000, 600000],
  clubes: [8000, 8000, 8000, 25000, 50000, 90000, 300000],
};

// ---------- Quem vai ----------

const PORTE: [Setor, number][] = [['G', 1], ['D', 4], ['M', 3], ['A', 3]], LISTA: [Setor, number][] = [['G', 3], ['D', 7], ['M', 6], ['A', 6]];
const NUMERO = new Map<string, number>();
// Há homônimos: o convocado é o melhor deles.
JOGADORES.forEach((j, i) => { const n = NUMERO.get(j.nome); if (n === undefined || JOGADORES[n - 1000]!.over < j.over) NUMERO.set(j.nome, 1000 + i); });
/** A seleção de hoje, com os jogadores vivos nos clubes: quem parou dá lugar a quem apareceu. O Brasil leva 22, e a vaga que falta pode ser sua. */
export function montarSelecao(s: Selecao, cs: readonly Clube[], rng: Rng): Jogador[] {
  const vivos = new Map<number, Jogador>();
  for (const c of cs) for (const j of c.elenco) vivos.set(j[0], [j[0], j[1], 0, j[3]]);
  const fixos = elencoDe(s.id).map((n): Jogador => [n, JOGADORES[n - 1000]!.over, 0, JOGADORES[n - 1000]!.idade]), listados = s.nomes.map((n) => NUMERO.get(n)!);
  // Garoto que nasceu em clube do país e cresceu também é chamado.
  const daqui = s.base === undefined || s.id !== `s${{ BR: 'BRA', ING: 'ING', ESP: 'ESP', ITA: 'ITA', ALE: 'ALE', FRA: 'FRA', POR: 'POR' }[s.base]}` ? [] as Jogador[] : cs.filter((c) => c.id[0] !== 'x' && !c.id.startsWith('EU:') && paisDe(c.id) === s.base).flatMap((c) => c.elenco.filter((j) => j[0] < 0).map((j): Jogador => [j[0], j[1], 0, j[3]]));
  const nomes = [...listados.flatMap((n) => { const j = vivos.get(n); return j ? [j] : []; }), ...fixos, ...daqui].sort((a, b) => b[1] - a[1]);
  const parados = listados.filter((n) => !vivos.has(n)).map((n): Jogador => [n, Math.min(tipico(s.forca), JOGADORES[n - 1000]!.over), 0, JOGADORES[n - 1000]!.idade]);
  return (s.id === BRASIL ? LISTA : PORTE).flatMap(([setor, quantos]) => {
    const l = nomes.filter((j) => posicaoDe(j[0]) === setor).slice(0, quantos);
    // Sem gente conhecida: garotos do país ou, onde o jogo não tem nomes próprios, os veteranos de sempre.
    if (l.length < quantos && !s.base) l.push(...parados.filter((j) => posicaoDe(j[0]) === setor).slice(0, quantos - l.length));
    while (s.base && l.length < quantos) { const n = daBase(s.base === 'BR' ? 'FLA' : `${s.base}.`, setor, rng); if (!l.some((j) => j[0] === n)) l.push([n, tipico(s.forca) - rng.inteiro(1, 5), 0, rng.inteiro(19, 27)]); }
    return l;
  });
}
const zerado = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, gols: 0, craque: 0 };
const comElenco = (id: string, forca: number, elenco: Jogador[]): Clube => { const k: Clube = { id, div: 'A', forca, ...zerado, elenco: elenco.length ? elenco : elencoInicial(id, forca) }; escolherCraque(k); return k; };

function quaisSelecoes(tipo: 'america' | 'copa', rng: Rng): Selecao[] {
  // Eliminatórias: quase sempre vão as mais fortes, com surpresa de vez em quando. O Brasil nunca faltou.
  const melhores = (conf: Confederacao, n: number) => SELECOES.filter((s) => s.conf === conf).map((s) => [s.id === BRASIL ? 999 : s.forca + rng.gauss() * 2.5, s] as const).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, s]) => s);
  return tipo === 'america' ? [...melhores('CONMEBOL', 10), ...melhores('CONCACAF', 6)] : (Object.keys(VAGAS_COPA) as Confederacao[]).flatMap((k) => melhores(k, VAGAS_COPA[k]));
}
/** 14 da Europa (até três por país), 9 da América do Sul (até cinco brasileiros) e 9 do resto do mundo. `campeoes` têm vaga certa. */
export function quaisClubes(cs: readonly Clube[], campeoes: readonly string[]): Clube[] {
  const de = (ids: ReadonlySet<string>) => cs.filter((c) => ids.has(c.id)), teto = (l: Clube[], n: number, por: (c: Clube) => string, max: number) => {
    const conta: Record<string, number> = {};
    return [...l].sort((a, b) => Number(campeoes.includes(b.id)) - Number(campeoes.includes(a.id)) || b.forca - a.forca).filter((c) => { const k = por(c); conta[k] = (conta[k] ?? 0) + 1; return campeoes.includes(c.id) || conta[k] <= max; }).slice(0, n);
  };
  const americanos = new Set(AMERICA.map((c) => c.id)), outros = new Set([...RESTO, ...ASTROS].filter((c) => !['xAJA', 'xCEL', 'xBSK'].includes(c.id)).map((c) => c.id));
  const europa = cs.filter((c) => c.id[3] === '.' && (EUROPEUS as readonly string[]).includes(c.id.slice(0, 3))), brasil = cs.filter((c) => c.id[0] !== 'x' && c.id[3] !== '.' && !c.id.startsWith('EU:'));
  return [...teto(europa, 14, (c) => paisDe(c.id), 3), ...teto([...brasil, ...de(americanos)], 9, (c) => (americanos.has(c.id) ? c.id : 'BR'), 5), ...de(outros)];
}

/** Potes por força. No grupo, no máximo dois europeus e um de cada outro continente, sempre que der. */
function sortear(times: Clube[], rng: Rng): string[][] {
  const n = times.length / 4, o = [...times].sort((a, b) => b.forca - a.forca).map((t) => t.id), conf = (id: string) => selecao(id)?.conf ?? (id[0] === 'x' ? id : paisDe(id));
  const batidas = (g: string[]) => { const c: Record<string, number> = {}; for (const id of g) c[conf(id)] = (c[conf(id)] ?? 0) + 1; return Object.entries(c).reduce((s, [k, v]) => s + Math.max(0, v - (k === 'UEFA' ? 2 : 1)), 0); };
  let melhor: string[][] = [], menos = Infinity;
  for (let k = 0; k < 60 && menos > 0; k++) {
    const potes = [0, 1, 2, 3].map((p) => baralhar(o.slice(p * n, p * n + n), rng)), g = Array.from({ length: n }, (_, i) => baralhar(potes.map((p) => p[i]!), rng)), b = g.reduce((s, x) => s + batidas(x), 0);
    if (b < menos) { melhor = g; menos = b; }
  }
  return melhor;
}
const daRodada = (grupos: string[][], r: number): [string, string][] => grupos.flatMap((g) => JOGOS[r]!.map(([a, b]) => [g[a]!, g[b]!] as [string, string]));

export function novoTorneio(tipo: TipoTorneio, ano: number, cs: readonly Clube[], campeoes: readonly string[], rng: Rng): Torneio {
  const times = tipo === 'clubes' ? quaisClubes(cs, campeoes).map((c) => comElenco(c.id, c.forca, c.elenco.map((j) => [j[0], j[1], 0, j[3]])))
    // Cada geração é uma: a força oscila de um torneio para o outro.
    : quaisSelecoes(tipo, rng).map((s) => comElenco(s.id, s.forca + (s.id === BRASIL ? 0 : rng.inteiro(-2, 2)), montarSelecao(s, cs, rng)));
  const grupos = sortear(times, rng);
  return { tipo, ano, fase: 0, eu: null, reserva: false, visto: false, times, grupos, chaves: daRodada(grupos, 0), resultados: [], meus: { jogos: 0, gols: 0, assist: 0 } };
}

// ---------- Andamento ----------

export const timeDe = (t: Torneio, id: string) => t.times.find((x) => x.id === id)!;
export const tabelaT = (t: Torneio, g: readonly string[]): LinhaGrupo[] => pontuar(g, t.resultados.slice(0, GRUPOS_T).flat());
export const grupoT = (t: Torneio, id: string) => t.grupos.find((g) => g.includes(id));
export const hojeT = (t: Torneio, id: string | null) => (id ? t.chaves.find((x) => x.includes(id)) : undefined);
/** Os três jogos de um time no grupo: os que já saíram, com o placar, e os que faltam. */
export function jogosNoGrupo(t: Torneio, id: string): { a: string; b: string; feito?: Confronto }[] {
  return Array.from({ length: GRUPOS_T }, (_, r) => {
    const [a, b] = daRodada(t.grupos, r).find((x) => x.includes(id)) ?? [], feito = t.resultados[r]?.find((x) => x.a === a && x.b === b);
    return a && b ? [{ a, b, ...(feito ? { feito } : {}) }] : [];
  }).flat();
}
export const campeaoT = (t: Torneio) => (t.fase >= FASES_T[t.tipo].length ? t.resultados.at(-1)![0]!.passa : null);
export const vivoT = (t: Torneio, id: string) => campeaoT(t) === id || !!hojeT(t, id);
/** Terceiros que também passam: só na Copa do Mundo, os oito melhores. */
const TERCEIROS: Record<TipoTorneio, number> = { america: 0, copa: 8, clubes: 0 };
const porCampanha = (a: LinhaGrupo, b: LinhaGrupo) => b.pontos - a.pontos || b.saldo - a.saldo || b.gols - a.gols || a.id.localeCompare(b.id);
export function classificadosT(t: Torneio): string[] {
  const l = t.grupos.map((g) => tabelaT(t, g)), lugar = (n: number) => l.map((g) => g[n]!).sort(porCampanha);
  return [...lugar(0), ...lugar(1), ...lugar(2).slice(0, TERCEIROS[t.tipo])].map((x) => x.id);
}
/** Melhor campanha contra a pior, sem repetir quem já se enfrentou no grupo. */
function primeiroMata(t: Torneio): [string, string][] {
  const o = classificadosT(t), m = o.length / 2, b = o.slice(m).reverse(), mesmo = (x: string, y: string) => grupoT(t, x) === grupoT(t, y);
  for (let i = 0; i < m; i++) if (mesmo(o[i]!, b[i]!)) { const k = b.findIndex((_, q) => q !== i && !mesmo(o[i]!, b[q]!) && !mesmo(o[q]!, b[i]!)); if (k >= 0) [b[i], b[k]] = [b[k]!, b[i]!]; }
  return o.slice(0, m).map((x, i) => [x, b[i]!]);
}
const PENAIS: [number, number][] = [[4, 3], [5, 4], [4, 2], [3, 1], [6, 5]];
export function passarT(t: Torneio, rng: Rng, meu?: Confronto): Torneio {
  const grupo = t.fase < GRUPOS_T;
  const r = t.chaves.map(([a, b]): Confronto => {
    if (meu && meu.a === a && meu.b === b) return meu;
    const x = timeDe(t, a), y = timeDe(t, b), ga = poisson(lambda(x.forca, y.forca, null), rng), gb = poisson(lambda(y.forca, x.forca, null), rng);
    golsDoTime(x, ga, rng, ESPALHA); golsDoTime(y, gb, rng, ESPALHA);
    if (grupo || ga !== gb) return { a, b, ga, gb, pen: null, passa: grupo ? '' : ga > gb ? a : b };
    const [v, p] = rng.escolher(PENAIS), primeiro = rng.next() < 0.5;
    return { a, b, ga, gb, pen: primeiro ? [v, p] : [p, v], passa: primeiro ? a : b };
  });
  const n: Torneio = { ...t, fase: t.fase + 1, resultados: [...t.resultados, r], chaves: [] };
  if (n.fase < GRUPOS_T) n.chaves = daRodada(t.grupos, n.fase);
  else if (n.fase === GRUPOS_T) n.chaves = primeiroMata(n);
  else if (r.length > 1) { const v = baralhar(r.map((x) => x.passa), rng); n.chaves = Array.from({ length: v.length / 2 }, (_, i) => [v[i * 2]!, v[i * 2 + 1]!]); }
  return n;
}
/** Sem você em campo, o resto corre até a taça. */
export function terminarT(t: Torneio, rng: Rng): Torneio { while (campeaoT(t) === null) t = passarT(t, rng); return t; }
/** Até onde foi, por extenso. */
export function paradaT(t: Torneio, id: string): string {
  if (campeaoT(t) === id) return 'campeão';
  const i = t.resultados.findLastIndex((r) => r.some((x) => x.a === id || x.b === id));
  return i < GRUPOS_T ? 'fase de grupos' : FASES_T[t.tipo][i]!.toLowerCase();
}
export interface Goleador { quem: number; id: string; gols: number; eu?: true }
export function artilheirosT(t: Torneio): Goleador[] {
  return [...t.times.flatMap((k) => k.elenco.filter((j) => j[2] > 0).map((j): Goleador => ({ quem: j[0], id: k.id, gols: j[2] }))), ...(t.eu && t.meus.gols ? [{ quem: 0, id: t.eu, gols: t.meus.gols, eu: true } as Goleador] : [])].sort((a, b) => b.gols - a.gols || Number(!!b.eu) - Number(!!a.eu) || a.quem - b.quem);
}

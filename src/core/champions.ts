/** Champions League: 36 clubes em uma tabela só, quatro jogos cada, e mata-mata com os dezesseis primeiros. */
import { EUROPEUS, OUTROS_CHAMPIONS, PAISES, paisDe, type PaisEuropeu } from '../data/europa';
import { baralhar, clubeDe, decidir, placar, type Confronto } from './copa';
import { pontuar } from './liberta';
import { classificar, type Clube } from './liga';
import type { Rng } from './rng';

export const FASES_CH = ['Fase de liga, 1º jogo', 'Fase de liga, 2º jogo', 'Fase de liga, 3º jogo', 'Fase de liga, 4º jogo', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'] as const;
export const DATAS_CH = [1, 4, 6, 9, 11, 13, 14, 16] as const;
/** Bicho por vitória na fase de liga e por classificação; o último é o da taça. */
export const BICHO_CH = [3000, 3000, 3000, 3000, 12000, 25000, 50000, 180000] as const;
export const LIGA_CH = 4;
export const PASSAM_CH = 16;

export interface Champions { fase: number; clubes: string[]; /** Os quatro jogos da fase de liga, mandante primeiro. */ agenda: [string, string][][]; chaves: [string, string][]; resultados: Confronto[][] }

/** Vagas por país. O campeão da Europa tem lugar garantido entre as do país dele. */
export function vagasEuropa(ligas: Record<PaisEuropeu, readonly Clube[]>, campeao: string | null): string[] {
  return EUROPEUS.flatMap((p) => [...new Set([...(campeao && paisDe(campeao) === p ? [campeao] : []), ...classificar(ligas[p], 'A').map((c) => c.id)])].slice(0, PAISES[p].vagas));
}

const mesmoPais = (a: string, b: string) => a[3] === '.' && b[3] === '.' && paisDe(a) === paisDe(b);
/** Um visitante para cada mandante, sem país repetido nem jogo repetido (caminhos aumentantes). */
function emparelhar(casa: string[], fora: string[], vistos: Set<string>, rng: Rng): [string, string][] {
  const pode = (a: string, b: string) => !mesmoPais(a, b) && !vistos.has([a, b].sort().join());
  const opcoes = new Map(casa.map((a) => [a, baralhar(fora.filter((b) => pode(a, b)), rng)])), de = new Map<string, string>();
  const achar = (a: string, visto: Set<string>): boolean => opcoes.get(a)!.some((b) => {
    if (visto.has(b)) return false;
    visto.add(b);
    const dono = de.get(b);
    if (dono !== undefined && !achar(dono, visto)) return false;
    de.set(b, a);
    return true;
  });
  const sobra = casa.filter((a) => !achar(a, new Set()));
  const livres = fora.filter((b) => !de.has(b));
  sobra.forEach((a, i) => de.set(livres[i]!, a));
  const pares = [...de].map(([b, a]) => [a, b] as [string, string]);
  for (const x of pares) vistos.add([...x].sort().join());
  return pares;
}

/** Dois jogos contra a metade mais forte e dois contra a outra; dois em casa e dois fora. */
export function novaChampions(vagas: readonly string[], cs: readonly Clube[], rng: Rng): Champions {
  const clubes = [...vagas, ...OUTROS_CHAMPIONS.map((c) => c.id)], forca = new Map(clubes.map((id) => [id, clubeDe(cs, id).forca]));
  const o = [...clubes].sort((a, b) => forca.get(b)! - forca.get(a)! || a.localeCompare(b)), m = o.length / 2, metades = [baralhar(o.slice(0, m), rng), baralhar(o.slice(m), rng)] as const;
  const vistos = new Set<string>(), q = m / 2;
  const dentro = (volta: boolean) => metades.flatMap((h) => { const a = h.slice(0, q), b = h.slice(q); return volta ? emparelhar(b, a, vistos, rng) : emparelhar(a, b, vistos, rng); });
  const agenda = [emparelhar(metades[0], metades[1], vistos, rng), dentro(false), emparelhar(metades[1], metades[0], vistos, rng), dentro(true)];
  return { fase: 0, clubes, agenda, chaves: agenda[0]!, resultados: [] };
}
export const tabelaCh = (q: Champions) => pontuar(q.clubes, q.resultados.slice(0, LIGA_CH).flat());
export const hojeNaChampions = (q: Champions, id: string) => q.chaves.find((x) => x.includes(id));

export function passarChampions(q: Champions, cs: readonly Clube[], rng: Rng, meu?: Confronto): Champions {
  const liga = q.fase < LIGA_CH;
  const r = q.chaves.map(([a, b]): Confronto => {
    if (meu && meu.a === a && meu.b === b) return meu;
    if (!liga) return decidir(clubeDe(cs, a), clubeDe(cs, b), rng);
    const [ga, gb] = placar(clubeDe(cs, a), clubeDe(cs, b), rng);
    return { a, b, ga, gb, pen: null, passa: '' };
  });
  const n: Champions = { ...q, fase: q.fase + 1, resultados: [...q.resultados, r], chaves: [] };
  if (n.fase < LIGA_CH) n.chaves = q.agenda[n.fase]!;
  // Primeiro contra décimo sexto, segundo contra décimo quinto: a campanha vale jogar em casa.
  else if (n.fase === LIGA_CH) { const t = tabelaCh(n).slice(0, PASSAM_CH).map((x) => x.id); n.chaves = t.slice(0, PASSAM_CH / 2).map((id, i) => [id, t[PASSAM_CH - 1 - i]!]); }
  else if (r.length > 1) { const v = baralhar(r.map((x) => x.passa), rng); n.chaves = Array.from({ length: v.length / 2 }, (_, i) => [v[i * 2]!, v[i * 2 + 1]!]); }
  return n;
}
export const campeaoCh = (q: Champions) => (q.fase >= FASES_CH.length ? q.resultados.at(-1)![0]!.passa : null);
export const vivoNaCh = (q: Champions, id: string) => campeaoCh(q) === id || !!hojeNaChampions(q, id);
/** Fases vencidas, com a passagem da fase de liga contando como a primeira. */
export const fasesCh = (q: Champions, id: string) => (q.fase < LIGA_CH ? 0 : Number(tabelaCh(q).slice(0, PASSAM_CH).some((x) => x.id === id)) + q.resultados.slice(LIGA_CH).filter((r) => r.some((x) => x.passa === id)).length);

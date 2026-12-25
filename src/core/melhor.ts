/** O melhor jogador do mundo: o que o jogador fez no ano pesa mais do que o overall. Copa do Mundo e Champions decidem. */
import { media, meuClube, todos, type Carreira } from './carreira';
import { campeaoCh, fasesCh } from './champions';
import { campeao } from './copa';
import { ranking } from './elenco';
import { fase } from './jornada';
import { campeaoLib, fasesLib } from './liberta';
import { classificar } from './liga';
import { naLiga } from './premios';
import { FASES_T, artilheirosT, campeaoT, type TipoTorneio } from './torneio';
import { LISTA_PAISES, paisDe, type Pais } from '../data/europa';

/** O que mais pesou no ano de alguém, para mostrar na lista. */
export type Feito = 'copa' | 'america' | 'clubes' | 'artCopa' | 'artAmerica' | 'artClubes' | 'champions' | 'liberta' | 'mundial' | 'liga' | 'artLiga' | 'taca';
/** `partes`: pontos de overall, de campeonato (gols, assistências e nota) e de taças. Save antigo não tem. */
export interface Candidato { craque: number; id: string; over: number; gols: number; v: number; eu: boolean; partes?: [number, number, number]; feitos?: Feito[] }
interface Pesos { taca: number; final: number; semi: number; gol: number; artilheiro: number }
export const MUNDO = {
  liga: { ING: 1, ESP: 0.97, ITA: 0.93, ALE: 0.93, FRA: 0.86, POR: 0.72, BR: 0.65 } as Record<Pais, number>,
  divisao: { A: 1, B: 0.4, C: 0.2 }, resto: 0.5,
  /** Cada ponto de overall acima de 70. */
  over: 1.5,
  /** Campeonato. Nota: cada ponto de média acima de 7. */
  gol: 0.8, assist: 0.25, golFora: 0.2, nota: 3, notaTeto: 4, artLiga: 5, campeao: 12, vice: 4, taca: 3,
  /** Por fase vencida; o último é o da taça. */
  champions: [0, 1, 3, 6, 11, 20], liberta: [0, 0.5, 1, 2.5, 5, 10], mundial: 4,
  torneio: {
    copa: { taca: 30, final: 11, semi: 5, gol: 2, artilheiro: 18 }, america: { taca: 11, final: 4, semi: 2, gol: 0.8, artilheiro: 5 }, clubes: { taca: 9, final: 3, semi: 1, gol: 0.6, artilheiro: 4 },
  } as Record<TipoTorneio, Pesos>,
  /** Dinheiro e fama por lugar no pódio. */
  premio: [300000, 90000, 45000], fama: [15, 8, 5], lista: 10,
};
const ART: Record<TipoTorneio, Feito> = { copa: 'artCopa', america: 'artAmerica', clubes: 'artClubes' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Todos os que disputam, do primeiro ao último. Chame antes de a tabela zerar. */
export function corrida(c: Carreira): Candidato[] {
  const cs = todos(c), casa = new Set([...c.clubes, ...Object.values(c.fora).flat()].map((k) => k.id));
  const peso = new Map(cs.map((k) => [k.id, casa.has(k.id) ? MUNDO.liga[paisDe(k.id)] * MUNDO.divisao[k.div] : MUNDO.resto]));
  /** Taças do clube, iguais para todo o elenco, e o maior goleador de cada país. */
  const doClube = new Map<string, [number, Feito[]]>(), goleador = new Map<Pais, number>();
  const soma = (m: Map<string, [number, Feito[]]>, id: string, v: number, f?: Feito) => { const x = m.get(id) ?? [0, []]; m.set(id, [x[0] + v, f ? [...x[1], f] : x[1]]); };
  for (const p of LISTA_PAISES) {
    const l = classificar(p === paisDe(c.clube) ? c.clubes : c.fora[p]!, 'A');
    if (!l[0]?.j) continue;
    soma(doClube, l[0].id, MUNDO.campeao * MUNDO.liga[p], 'liga'); for (const k of l.slice(1, 3)) soma(doClube, k.id, MUNDO.vice * MUNDO.liga[p]);
    goleador.set(p, Math.max(1, ...l.flatMap((k) => k.elenco.map((j) => j[2])), l.some((k) => k.id === c.clube) ? naLiga(c).gols : 0));
  }
  const daEuropa = campeaoCh(c.champions), daAmerica = campeaoLib(c.liberta), daCopa = campeao(c.copa);
  for (const k of cs) {
    const a = MUNDO.champions[fasesCh(c.champions, k.id)]!, b = MUNDO.liberta[fasesLib(c.liberta, k.id)]!;
    if (a) soma(doClube, k.id, a, daEuropa === k.id ? 'champions' : undefined); if (b) soma(doClube, k.id, b, daAmerica === k.id ? 'liberta' : undefined);
  }
  if (daCopa) soma(doClube, daCopa, MUNDO.taca * peso.get(daCopa)!, 'taca');
  // O torneio do meio do ano vale para quem jogou por aquele time; `eu` guarda o seu.
  const noTor = new Map<string, [number, Feito[]]>(), t = c.torneio?.ano === c.ano ? c.torneio : null;
  if (t) {
    const w = MUNDO.torneio[t.tipo], n = FASES_T[t.tipo].length, final = t.resultados[n - 1]?.[0], semi = t.resultados[n - 2] ?? [], ganhou = campeaoT(t);
    const vale = (id: string) => (id === ganhou ? w.taca : final && (final.a === id || final.b === id) ? w.final : semi.some((x) => x.a === id || x.b === id) ? w.semi : 0);
    for (const k of t.times) { const v = vale(k.id); for (const j of k.elenco) { if (v) soma(noTor, String(j[0]), v, k.id === ganhou ? t.tipo : undefined); if (j[2]) soma(noTor, String(j[0]), j[2] * w.gol); } }
    if (t.eu && t.meus.jogos) { soma(noTor, 'eu', vale(t.eu) * Math.min(1, t.meus.jogos / 3) + t.meus.gols * w.gol, t.eu === ganhou ? t.tipo : undefined); }
    // Artilheiro só depois da final.
    if (ganhou) { const l = artilheirosT(t), teto = l[0]?.gols; for (const x of l) if (x.gols === teto) soma(noTor, x.eu ? 'eu' : String(x.quem), w.artilheiro, ART[t.tipo]); }
  }
  const montar = (craque: number, id: string, over: number, gols: number, campo: number, eu: boolean): Candidato => {
    const k = peso.get(id)!, [a, fa] = doClube.get(id) ?? [0, []], [b, fb] = noTor.get(eu ? 'eu' : String(craque)) ?? [0, []], art = casa.has(id) && gols > 0 && goleador.get(paisDe(id)) === gols && k === MUNDO.liga[paisDe(id)];
    const partes: [number, number, number] = [r1((over - 70) * MUNDO.over), r1((gols * MUNDO.gol + (art ? MUNDO.artLiga : 0)) * k + campo), r1(a + b)];
    return { craque, id, over, gols, v: r1(partes[0] + partes[1] + partes[2]), eu, partes, feitos: [...fb, ...fa, ...(art ? ['artLiga' as const] : [])] };
  };
  const l = ranking(cs).filter((x) => x.over >= 72).map((x) => montar(x.craque, x.id, x.over, x.gols, 0, false));
  const { gols, notas, jogos } = naLiga(c), k = peso.get(c.clube)!, s = c.temporada, nota = jogos >= 3 ? Math.max(0, Math.min(MUNDO.notaTeto, (notas / jogos - 7) * MUNDO.nota)) : 0;
  // Gol de copa conta metade; o do torneio já entrou acima.
  const fora = Math.max(0, (s.fora ?? 0) - (t?.eu ? t.meus.gols : 0));
  if (s.mundial) soma(doClube, c.clube, MUNDO.mundial, 'mundial');
  l.push(montar(0, meuClube(c).id, media(c.ficha) + fase(c), gols, (s.assist * MUNDO.assist + nota + fora * MUNDO.golFora) * k, true));
  return l.sort((a, b) => b.v - a.v || Number(a.eu) - Number(b.eu) || a.craque - b.craque);
}

/** O melhor jogador do mundo: futebol, gols e taças do ano, com o peso de cada liga. */
import { media, meuClube, todos, type Carreira } from './carreira';
import { fasesCh } from './champions';
import { ranking } from './elenco';
import { fase } from './jornada';
import { fasesLib } from './liberta';
import { classificar } from './liga';
import { naLiga } from './premios';
import { campeaoT, timeDe } from './torneio';
import { LISTA_PAISES, paisDe, type Pais } from '../data/europa';

export interface Candidato { craque: number; id: string; over: number; gols: number; v: number; eu: boolean }
export const MUNDO = {
  liga: { ING: 1, ESP: 0.97, ITA: 0.93, ALE: 0.93, FRA: 0.86, POR: 0.72, BR: 0.65 } as Record<Pais, number>,
  divisao: { A: 1, B: 0.5, C: 0.3 }, resto: 0.6,
  over: 2.2, gol: 1.1, /** Cada ponto de nota média acima de 7 no campeonato; o goleador dos outros já vem no overall. */ nota: 7, notaTeto: 14, campeao: 9, vice: 4, champions: 3, liberta: 1.6, mundial: 5, copa: 12, america: 5, clubes: 6,
  /** Dinheiro e fama por lugar no pódio. */
  premio: [300000, 90000, 45000], fama: [15, 8, 5], lista: 10,
};
/** Todos os que disputam, do primeiro ao último. Chame antes de a tabela zerar. */
export function corrida(c: Carreira): Candidato[] {
  const cs = todos(c), extra = new Map<string, number>(), taca = new Map<number, number>(), casa = new Set([...c.clubes, ...Object.values(c.fora).flat()].map((k) => k.id));
  for (const p of LISTA_PAISES) {
    const l = classificar(p === paisDe(c.clube) ? c.clubes : c.fora[p]!, 'A');
    if (l[0]?.j) { extra.set(l[0].id, MUNDO.campeao * MUNDO.liga[p]); for (const k of l.slice(1, 3)) extra.set(k.id, MUNDO.vice * MUNDO.liga[p]); }
  }
  const t = c.torneio, foi = t && t.ano === c.ano ? campeaoT(t) : null, venceu = foi ? MUNDO[t!.tipo] : 0;
  if (foi) for (const j of timeDe(t!, foi).elenco) taca.set(j[0], venceu);
  const peso = new Map(cs.map((k) => [k.id, casa.has(k.id) ? MUNDO.liga[paisDe(k.id)] * MUNDO.divisao[k.div] : MUNDO.resto]));
  for (const k of cs) extra.set(k.id, (extra.get(k.id) ?? 0) + fasesCh(c.champions, k.id) * MUNDO.champions + fasesLib(c.liberta, k.id) * MUNDO.liberta);
  const vale = (id: string, over: number, gols: number, mais: number) => Math.round(((over - 70) * MUNDO.over + gols * MUNDO.gol * peso.get(id)! + (extra.get(id) ?? 0) + mais) * 10) / 10;
  const l: Candidato[] = ranking(cs).filter((x) => x.over >= 72).map((x) => ({ craque: x.craque, id: x.id, over: x.over, gols: x.gols, v: vale(x.id, x.over, x.gols, taca.get(x.craque) ?? 0), eu: false }));
  const over = media(c.ficha) + fase(c), { gols, notas, jogos } = naLiga(c), nota = jogos >= 3 ? Math.max(0, Math.min(MUNDO.notaTeto, (notas / jogos - 7) * MUNDO.nota)) * peso.get(c.clube)! : 0;
  l.push({ craque: 0, id: meuClube(c).id, over, gols, v: vale(c.clube, over, gols, nota + (t && foi === t.eu ? venceu : 0) + (c.temporada.mundial ? MUNDO.mundial : 0)), eu: true });
  return l.sort((a, b) => b.v - a.v || Number(a.eu) - Number(b.eu) || a.craque - b.craque);
}

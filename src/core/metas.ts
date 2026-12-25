/** O que a diretoria cobra em cada temporada. Craque paga pela fama: quanto mais entregou no ano passado, mais pedem. */
import { meuClube, rodadasDaLiga, type Carreira } from './carreira';
import { campanha } from './copa';
import { fasesCh, vivoNaCh } from './champions';
import { fasesLib, vivoNaLib } from './liberta';
import { exige } from './nivel';
import { classificar } from './liga';
import { paisDe } from '../data/europa';

export type TipoMeta = 'liga' | 'copa' | 'liberta' | 'champions' | 'gols';
export interface Meta { tipo: TipoMeta; alvo: number }
export interface Metas { ano: number; clube: string; lista: Meta[]; /** Gols e assistências que você já tinha quando combinaram. */ desde: number }
export interface MetaFeita extends Meta { v: number; ok: boolean }

export const META = {
  /** Salários por meta cumprida, e o extra por cumprir as três. */
  premio: 4, todas: 6,
  /** Cada meta perdida custa isto com o técnico e com a torcida. */
  moral: 7, torcida: 5,
  /** Quanto do ano passado a diretoria espera de novo. */
  repete: 0.7, teto: 2,
};
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const participou = (c: Carreira) => c.temporada.gols + c.temporada.assist;
const media = (c: Carreira) => Object.values(c.ficha).reduce((s, v) => s + v, 0) / 7;

export function novasMetas(c: Carreira): Metas {
  const eu = meuClube(c), lugar = (l: { id: string; forca: number }[]) => l.filter((x) => x.forca > eu.forca).length + 1;
  const daDiv = c.clubes.filter((x) => x.div === eu.div), n = daDiv.length;
  // Com um astro no time, espera-se mais do que a força do elenco diz.
  const liga = lim(lugar(daDiv) - 1 - Math.floor(c.fama / 35), 1, n - 4), fases = (r: number, l: [number, number][]) => l.find(([ate]) => r <= ate)?.[1] ?? 1;
  const naLib = c.liberta.grupos.flat().includes(c.clube) && vivoNaLib(c.liberta, c.clube), naCh = c.champions.clubes.includes(c.clube) && vivoNaCh(c.champions, c.clube), naCopa = campanha(c.copa, c.clube).vivo, mundo = [...c.clubes, ...Object.values(c.fora).flat(), ...c.resto];
  const rivais = (ids: string[]) => lugar(mundo.filter((x) => ids.includes(x.id)));
  const taca: Meta | null = naCh ? { tipo: 'champions', alvo: fases(rivais(c.champions.clubes), [[2, 5], [5, 4], [9, 3], [18, 2]]) }
    : naLib ? { tipo: 'liberta', alvo: fases(rivais(c.liberta.grupos.flat()), [[2, 5], [5, 4], [9, 3], [16, 2]]) }
      : naCopa ? { tipo: 'copa', alvo: fases(lugar(c.clubes), [[2, 6], [5, 5], [10, 4], [20, 3], [36, 2]]) } : null;
  const h = c.historico.at(-1), antes = h && h.jogos >= 8 ? ((h.gols + h.assist) / h.jogos) * META.repete : 0;
  const porJogo = lim(Math.max(antes, 0.55 + (media(c) - exige(eu.forca)) * 0.03), 0.4, META.teto), restam = Math.max(3, rodadasDaLiga(c) - c.rodada + 3);
  return { ano: c.ano, clube: c.clube, desde: participou(c), lista: [{ tipo: 'liga', alvo: liga }, ...(taca ? [taca] : []), { tipo: 'gols', alvo: Math.max(3, Math.round(porJogo * restam)) }] };
}
/** Como cada meta está hoje. Chame antes de a tabela zerar. */
export function andamento(c: Carreira): MetaFeita[] {
  const q = c.metas;
  if (!q) return [];
  const eu = meuClube(c), pos = classificar(c.clubes, eu.div).indexOf(eu) + 1;
  return q.lista.map((m) => {
    const v = m.tipo === 'liga' ? pos : m.tipo === 'gols' ? participou(c) - q.desde : m.tipo === 'copa' ? campanha(c.copa, c.clube).venceu : m.tipo === 'liberta' ? fasesLib(c.liberta, c.clube) : fasesCh(c.champions, c.clube);
    return { ...m, v, ok: m.tipo === 'liga' ? eu.j > 0 && v <= m.alvo : v >= m.alvo };
  });
}
export const premioMetas = (c: Carreira, l: readonly MetaFeita[]) => { const n = l.filter((m) => m.ok).length; return Math.round((c.salario * (n * META.premio + (n && n === l.length ? META.todas : 0))) / 10) * 10; };
export function metasValidas(c: Carreira): Metas {
  const q = c.metas;
  return q && q.ano === c.ano && q.clube === c.clube && paisDe(q.clube) && Array.isArray(q.lista) && q.lista.length > 0 && q.lista.every((m) => m && ['liga', 'copa', 'liberta', 'champions', 'gols'].includes(m.tipo) && Number.isFinite(m.alvo)) && Number.isFinite(q.desde) ? q : novasMetas(c);
}

/** Convocação: quem entra na lista do Brasil, e quem disputa o Mundial de Clubes. */
import { meuClube, todos, type Carreira } from './carreira';
import { paisDe } from '../data/europa';
import { BRASIL } from '../data/selecoes';
import { vistoPeloMercado } from './jornada';
import { Rng, derivar } from './rng';
import { somar } from './conquistas';
import { PAUSA, hojeT, novoTorneio, terminarT, tipoDoAno, type TipoTorneio } from './torneio';

/** Nível que o técnico do Brasil pede para começar jogando. Até `MARGEM` abaixo, vai para o banco. */
export const PEDE: Record<'america' | 'copa', number> = { america: 71, copa: 73 };
export const MARGEM = 4;
/** Gol na segunda divisão convence menos. */
export function pesoDaLiga(c: Carreira): number {
  const k = meuClube(c);
  return k.div === 'C' ? -6 : k.div === 'B' ? -3 : paisDe(c.clube) !== 'BR' && k.forca >= 80 ? 1 : 0;
}
export const nivelSelecao = (c: Carreira) => vistoPeloMercado(c) + pesoDaLiga(c);
export type Lista = 'titular' | 'reserva' | 'fora';
export function listaDe(c: Carreira, tipo: 'america' | 'copa'): Lista {
  const d = nivelSelecao(c) - PEDE[tipo];
  return d >= 0 ? 'titular' : d >= -MARGEM ? 'reserva' : 'fora';
}
/** O próximo torneio de seleções: em quantos anos, contando este se ainda der tempo. */
export function proximoDaSelecao(c: Carreira): { tipo: 'america' | 'copa'; anos: number } {
  for (let k = c.rodada < PAUSA ? 0 : 1; ; k++) { const t = tipoDoAno(c.ano + k); if (t && t !== 'clubes') return { tipo: t, anos: k }; }
}
/** Campeões continentais desde o último Mundial de Clubes, pelo clube de agora. */
const vagaDeCampeao = (c: Carreira) => c.historico.some((h) => h.ano >= c.ano - 4 && h.clube === c.clube && (h.liberta || h.champions));

/** O campeonato para. Se você não está no torneio, ele corre inteiro e fica só a notícia. */
export function abrirTorneio(c: Carreira): void {
  const tipo = tipoDoAno(c.ano);
  if (!tipo || c.torneio?.ano === c.ano) return;
  const rng = new Rng(derivar(c.seed, 23000 + c.ano)), t = novoTorneio(tipo, c.ano, todos(c), vagaDeCampeao(c) ? [c.clube] : [], rng);
  if (tipo === 'clubes') t.eu = t.times.some((k) => k.id === c.clube) ? c.clube : null;
  else {
    const l = listaDe(c, tipo);
    if (l !== 'fora') { t.eu = BRASIL; t.reserva = l === 'reserva'; somar(c, 'convocacoes'); }
  }
  c.torneio = t.eu ? t : terminarT(t, rng);
  c.noticia = tipo === 'clubes' ? { tipo: t.eu ? 'torVai' : 'torSem', torneio: tipo } : { tipo: t.eu ? 'convocado' : 'naoConvocado', torneio: tipo };
}
/** Ainda há jogo seu no torneio deste ano? */
export const noTorneio = (c: Carreira): boolean => !!c.torneio && c.torneio.ano === c.ano && c.rodada === PAUSA && !!hojeT(c.torneio, c.torneio.eu);
export const pelaSelecao = (c: Carreira): boolean => noTorneio(c) && c.torneio!.eu === BRASIL;
/** O clube está no Mundial de Clubes: ninguém troca de camisa no meio. */
export const presoNoTorneio = (c: Carreira): boolean => noTorneio(c) && c.torneio!.tipo === 'clubes';
export type { TipoTorneio };

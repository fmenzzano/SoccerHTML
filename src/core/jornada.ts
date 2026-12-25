/** O caminho do jogador: próximos passos e o que cada clube exige. */
import { PARA_DEZ, PARA_FAIXA, media, meuClube, type Carreira } from './carreira';
import { FASES, campanha } from './copa';
import { fasesLib, grupoDe, vivoNaLib } from './liberta';
import { fasesCh, vivoNaCh } from './champions';
import { classificar, vagasDe, type Clube } from './liga';
import { PAISES, paisDe } from '../data/europa';
import { VIDA } from './vida';
import { exige } from './nivel';
import { MARGEM, PEDE, nivelSelecao, proximoDaSelecao } from './selecao';
import { NOME_T } from './torneio';

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export { exige };
/** Fase boa vale até 4 de overall aos olhos do mercado; fase ruim tira. */
export function fase(c: Carreira): number {
  const t = c.temporada, nota = t.jogos >= 3 ? t.notas / t.jogos : c.historico.at(-1)?.media ?? 6.5;
  return Math.round(lim((nota - 6.5) * 2.5, -4, 4));
}
export const overall = (c: Carreira) => media(c.ficha);
export const vistoPeloMercado = (c: Carreira) => overall(c) + fase(c);

/** `reserva`: pode aceitar, mas para brigar por posição. */
export type Interesse = 'meu' | 'titular' | 'reserva' | 'longe';
export function interesse(c: Carreira, k: Clube): { tipo: Interesse; pede: number; falta: number } {
  const pede = exige(k.forca), d = vistoPeloMercado(c) - pede;
  return { tipo: k.id === c.clube ? 'meu' : d >= 1 ? 'titular' : d >= -4 ? 'reserva' : 'longe', pede, falta: Math.max(0, -4 - d) };
}

export interface Item { nome: string; v: number; meta: number; feito: boolean }
export interface Passo { id: string; titulo: string; ganha: string; itens: Item[]; feito: boolean }
const item = (nome: string, v: number, meta: number): Item => ({ nome, v: Math.max(0, Math.floor(v)), meta, feito: v >= meta });

export function passos(c: Carreira): Passo[] {
  const eu = meuClube(c), pos = classificar(c.clubes, eu.div).indexOf(eu) + 1, p = paisDe(c.clube), br = p === 'BR', VAGAS = vagasDe(p), daqui = c.historico.filter((h) => paisDe(h.clube) === p);
  const jaFora = c.passaporte.some((x) => x !== 'BR'), naCh = c.champions.clubes.includes(c.clube);
  const para = (q: typeof PARA_DEZ) => [item('Jogos no clube', c.jogosClube, q.jogos), item('Confiança do técnico', c.moral, q.moral), item('Amizade do elenco', c.elenco, q.elenco)];
  // Posição vira "quanto falta": 1 quando já está na zona.
  const zona = (n: number, nome: string): Item => ({ nome: `${nome} (hoje ${pos}º)`, v: Math.min(n, Math.max(0, n * 2 - pos)), meta: n, feito: eu.j > 0 && pos <= n });
  const subir = (titulo: string, feito: boolean): Passo => ({ id: `sobe${titulo.at(-1)}`, titulo, ganha: 'Rivais mais fortes, salário e prêmios maiores.', itens: [eu.div === 'B' && br ? zona(6, 'Ficar entre os 6 primeiros') : zona(VAGAS, `Terminar entre os ${VAGAS} primeiros`)], feito });
  const dentro = !!grupoDe(c.liberta, c.clube), copa = campanha(c.copa, c.clube);
  const sel = proximoDaSelecao(c), quando = sel.anos === 0 ? 'neste ano' : sel.anos === 1 ? 'no ano que vem' : `daqui a ${sel.anos} anos`, m = c.marcas;
  return [
    ...(c.reserva ? [{ id: 'titular', titulo: 'Virar titular', ganha: 'Começa jogando e recebe o salário inteiro.', itens: [item('Confiança do técnico', c.moral, VIDA.titularMoral)], feito: false }] : []),
    { id: 'dez', titulo: 'Vestir a camisa 10', ganha: 'Faltas e pênaltis do time passam a ser seus.', itens: para(PARA_DEZ), feito: c.dez },
    { id: 'faixa', titulo: 'Virar capitão', ganha: 'Manda o companheiro correr e anima o time no jogo.', itens: para(PARA_FAIXA), feito: c.capitao },
    ...(eu.div === 'C' ? [subir('Subir para a Série B', false)] : []),
    { ...subir(br ? 'Chegar à Série A' : 'Chegar à 1ª divisão', eu.div === 'A'), id: 'sobeA', ...(eu.div === 'B' && br ? { ganha: 'Os dois primeiros sobem direto. Do 3º ao 6º, playoffs.' } : {}) },
    { id: 'copa', titulo: `Ganhar a ${PAISES[p].copa}`, ganha: copa.vivo ? 'São seis jogos de mata-mata. Empatou, pênaltis.' : 'Seu clube caiu neste ano. No próximo tem mais.', itens: [item('Fases vencidas neste ano', copa.venceu, FASES.length)], feito: !!c.temporada.copa || daqui.some((h) => h.copa) },
    { id: 'campeao', titulo: `Ser campeão ${PAISES[p].gentilico}`, ganha: 'O maior título do país e um lugar na história.', itens: [eu.div === 'A' ? zona(1, `Terminar em 1º na ${br ? 'Série A' : '1ª divisão'}`) : item(`Jogar a ${br ? 'Série A' : '1ª divisão'}`, 0, 1)], feito: daqui.some((h) => h.titulo && h.div === 'A') },
    { id: 'selecao', titulo: 'Ser convocado para a seleção', ganha: `A próxima é a ${NOME_T[sel.tipo]}, ${quando}. A lista sai na rodada 12.`, itens: [item('Seu nível para o técnico do Brasil', nivelSelecao(c), PEDE[sel.tipo] - MARGEM)], feito: !!m.convocacoes },
    ...(br ? [{ id: 'europa', titulo: 'Jogar na Europa', ganha: 'Boa fase e fama trazem propostas. Você também pode se oferecer em Clubes.', itens: [item('Overall para um clube médio de lá', overall(c), 60)], feito: jaFora }] : []),
    { id: 'lista', titulo: 'Entrar na lista dos 10 melhores do mundo', ganha: 'O que você faz no ano pesa mais que o overall: Copa do Mundo, Champions, gols e nota. Veja a corrida em Tabela, Ranking.', itens: [item('Overall para disputar', overall(c), 78)], feito: !!m.listaMundo },
    ...(!br ? [{ id: 'champions', titulo: 'Ganhar a Champions League', ganha: !naCh ? `Vaga para os ${PAISES[p].vagas} primeiros da 1ª divisão.` : vivoNaCh(c.champions, c.clube) ? 'Vocês estão nela. Fase de liga, oitavas, quartas, semifinal e final.' : 'Vocês caíram neste ano. É buscar a vaga de novo.', itens: [item('Estar na Champions', Number(naCh), 1), item('Fases vencidas neste ano', fasesCh(c.champions, c.clube), 5)], feito: !!c.temporada.champions || c.historico.some((h) => h.champions) }] : [{ id: 'liberta', titulo: 'Ganhar a Libertadores', ganha: !dentro ? 'Vaga para os seis primeiros da Série A e o campeão da Copa do Brasil.' : vivoNaLib(c.liberta, c.clube) ? 'Vocês estão nela. Grupo, oitavas, quartas, semifinal e final.' : 'Vocês caíram neste ano. É buscar a vaga de novo.', itens: [item('Estar na Libertadores', Number(dentro), 1), item('Fases vencidas neste ano', fasesLib(c.liberta, c.clube), 5)], feito: !!c.temporada.liberta || c.historico.some((h) => h.liberta) }]),
    { id: 'mundial', titulo: 'Ganhar o Mundial', ganha: `Dois jogos no fim do ano, só para o campeão da ${br ? 'América' : 'Europa'}.`, itens: [item(`Ser campeão da ${br ? 'Libertadores' : 'Champions'} no ano`, Number(!!(br ? c.temporada.liberta : c.temporada.champions)), 1)], feito: !!c.temporada.mundial || c.historico.some((h) => h.mundial) },
    { id: 'melhormundo', titulo: 'Ser o melhor do mundo', ganha: 'O maior prêmio que um jogador recebe.', itens: [item('Vezes na lista dos 10', m.listaMundo ?? 0, 1), item('Prêmio de melhor do mundo', m.melhorMundo ?? 0, 1)], feito: !!m.melhorMundo },
    { id: 'copaamerica', titulo: 'Ganhar a Copa América', ganha: 'Pela seleção, de quatro em quatro anos. São seis jogos.', itens: [item('Convocações', m.convocacoes ?? 0, 1), item('Taças', m.copasAmerica ?? 0, 1)], feito: !!m.copasAmerica },
    { id: 'copamundo', titulo: 'Ganhar a Copa do Mundo', ganha: 'O maior título que existe. São oito jogos, e os melhores do planeta no caminho.', itens: [item('Convocações', m.convocacoes ?? 0, 1), item('Taças', m.copasMundo ?? 0, 1)], feito: !!m.copasMundo },
  ];
}
export const proximoPasso = (c: Carreira) => passos(c).find((p) => !p.feito) ?? null;

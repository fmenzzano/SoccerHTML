/** Tudo o que não é preciso para jogar, num lugar só. Quem quer explorar vem aqui. */
import * as V from '../core/vida';
import { avisos } from '../core/avisos';
import { CONQUISTAS } from '../core/conquistas';
import { Icone } from './Icone';
import * as C from './carreira';
import * as P from './pratica';
import * as L from './loja';

export function Mais() {
  const c = L.useLoja((s) => s.salvo.carreira)!, novos = avisos(c), livres = V.livres(c);
  const grupos: [string, [string, string, string, () => void, C.Aba | null][]][] = [
    ['Futebol', [
      ['Tabela', 'tabela', 'Campeonatos e artilharia', () => C.irAba('tabela'), 'tabela'],
      ['Ranking', 'estrela', 'Os melhores do mundo', () => C.irAba('tabela', 'ranking'), null],
      ['Troféus', 'taca', `${c.conquistas.length} de ${CONQUISTAS.length} conquistas`, () => C.irAba('trofeus'), null],
      ['Lances', 'apito', 'Praticar sem valer', () => P.abrirSituacoes('casa'), null]]],
    ['Fora de campo', [
      ['Sua semana', 'agenda', livres ? `${livres} ${livres === 1 ? 'espaço livre' : 'espaços livres'}` : 'Tudo feito', () => C.irAba('semana'), null],
      ['Loja', 'loja', 'Chuteiras, itens e bens', () => C.irAba('loja'), 'loja'],
      ['Perfil', 'pessoa', 'Visual, números e dribles', () => C.irAba('perfil'), null],
      ['Salvar', 'nuvem', 'Levar para outro aparelho', C.abrirConta, null]]],
  ];
  return <div className="mais-tela">{grupos.map(([titulo, l]) => <section key={titulo}><h2>{titulo}</h2><div>{l.map(([nome, icone, texto, ir, aba]) => (
    <button key={nome} onClick={ir}><Icone nome={icone} /><b>{nome}</b><small>{texto}</small>{aba && novos.some((a) => a.aba === aba) && <u aria-label="novidade" />}</button>))}</div></section>)}</div>;
}
/** Abas que moram dentro de "Mais" ou de outra, para a barra de baixo saber onde você está. */
export const MORA: Partial<Record<C.Aba, C.Aba>> = { proximo: 'inicio', tabela: 'mais', loja: 'mais', perfil: 'mais', semana: 'mais', vida: 'mais', atividade: 'mais', trofeus: 'mais', visual: 'mais', situacoes: 'mais' };

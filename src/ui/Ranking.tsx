/** Todos os jogadores do mundo, pelo overall. */
import { useMemo, useState } from 'react';
import * as K from '../core/carreira';
import { ranking, type Posto } from '../core/elenco';
import { fase } from '../core/jornada';
import { corrida } from '../core/melhor';
import { PAISES, type Pais } from '../data/europa';
import { clubeBase } from '../data/clubes';
import { SETORES, nomeJogador, type Setor } from '../data/jogadores';
import { Escudo } from './Escudo';
import { feitosDe } from './Metas';

type Onde = 'mundo' | 'clube' | Pais;
const LISTA = Object.keys(PAISES) as Pais[], PASSO = 50;
/** A corrida do ano: futebol, gols e taças. */
function Corrida({ c }: { c: K.Carreira }) {
  const l = useMemo(() => corrida(c), [c]), meu = l.findIndex((x) => x.eu), vai = l.slice(0, 10).map((x, i) => [x, i] as const);
  if (meu >= 10) vai.push([l[meu]!, meu]);
  const eu = l[meu]!, sinal = (v: number) => Math.round(v);
  return <><p>O que você faz no ano decide: ganhar a Copa do Mundo ou a Champions e ser artilheiro da Copa são o que mais pesa. Depois vêm gols, nota e título no campeonato. O overall ajuda, mas sozinho não basta.</p>
    <ul className="conta-mundo" aria-label="Seus pontos">{([['Overall', eu.partes![0]], ['Campeonato', eu.partes![1]], ['Taças', eu.partes![2]]] as const).map(([k, v]) => <li key={k}><b>{sinal(v)}</b>{k}</li>)}</ul>
    <ol className="artilharia lideres ranking">{vai.map(([x, i]) => <li key={x.craque} className={x.eu ? 'eu' : ''}><i>{i + 1}</i><Escudo id={x.id} tam={26} /><span>{x.eu ? c.nome : nomeJogador(x.craque)}<small>{clubeBase(x.id).nome}, overall {x.over}, {x.gols} {x.gols === 1 ? 'gol' : 'gols'}</small>{feitosDe(x) && <small className="feito">{feitosDe(x)}</small>}</span><b>{Math.max(0, Math.round(x.v))}</b></li>)}</ol></>;
}
export function Ranking({ c }: { c: K.Carreira }) {
  const [ver, setVer] = useState<'overall' | 'mundo'>('overall');
  return <><div className="grupo"><button aria-pressed={ver === 'overall'} onClick={() => setVer('overall')}><b>Overall</b></button><button aria-pressed={ver === 'mundo'} onClick={() => setVer('mundo')}><b>Melhor do mundo</b></button></div>{ver === 'overall' ? <PorOverall c={c} /> : <Corrida c={c} />}</>;
}
function PorOverall({ c }: { c: K.Carreira }) {
  const [onde, setOnde] = useState<Onde>('mundo'), [setor, setSetor] = useState<Setor | 'todos'>('todos'), [ate, setAte] = useState(PASSO);
  const muda = Math.max(-3, Math.min(3, fase(c))), over = K.media(c.ficha) + muda, aqui = K.meuPais(c), mostraEu = (onde === 'mundo' || onde === 'clube' || onde === aqui) && (setor === 'todos' || setor === 'M');
  const lista = useMemo(() => ranking(onde === 'mundo' ? K.todos(c) : onde === 'clube' ? [K.meuClube(c)] : onde === aqui ? c.clubes : c.fora[onde]!).filter((x) => setor === 'todos' || x.setor === setor), [c, onde, setor, aqui]);
  // No empate, você fica atrás: quem já estava lá tem a preferência.
  const meu = lista.filter((x) => x.over >= over).length;
  const eu = <li key="eu" className="eu"><i>{meu + 1}</i><Escudo id={c.clube} tam={26} /><span>{c.nome}<small>{clubeBase(c.clube).nome}, {c.idade} anos</small></span><b>{over}{muda !== 0 && <sup className={muda > 0 ? 'sobe' : 'desce'} aria-label={muda > 0 ? `subiu ${muda}` : `caiu ${-muda}`}>{muda > 0 ? '▲' : '▼'}{Math.abs(muda)}</sup>}</b></li>;
  const linha = (x: Posto, i: number) => <li key={x.craque}><i>{i + 1 + (mostraEu && i >= meu ? 1 : 0)}</i><Escudo id={x.id} tam={26} /><span>{nomeJogador(x.craque)}<small>{clubeBase(x.id).nome}, {SETORES[x.setor].toLowerCase()}, {x.idade} anos{x.gols > 0 && `, ${x.gols} ${x.gols === 1 ? 'gol' : 'gols'}`}</small></span><b>{x.over}{x.muda !== 0 && <sup className={x.muda > 0 ? 'sobe' : 'desce'} aria-label={x.muda > 0 ? `subiu ${x.muda}` : `caiu ${-x.muda}`}>{x.muda > 0 ? '▲' : '▼'}{Math.abs(x.muda)}</sup>}</b></li>;
  const l = lista.slice(0, ate).map(linha);
  if (mostraEu) { if (meu < ate) l.splice(meu, 0, eu); else l.push(eu); }
  const mudar = (f: () => void) => { f(); setAte(PASSO); };
  return (
    <>
      <p>Quem faz mais gols do que se espera sobe um pouco, e quem some cai. A seta mostra quanto mudou neste ano.</p>
      <div className="filtros">
        <label><span>Onde</span><select value={onde} onChange={(e) => mudar(() => setOnde(e.target.value as Onde))}><option value="mundo">Mundo todo</option><option value="clube">{clubeBase(c.clube).nome}</option>{LISTA.map((p) => <option key={p} value={p}>{PAISES[p].nome}</option>)}</select></label>
        <label><span>Posição</span><select value={setor} onChange={(e) => mudar(() => setSetor(e.target.value as Setor | 'todos'))}><option value="todos">Todas</option>{(['A', 'M', 'D', 'G'] as const).map((s) => <option key={s} value={s}>{SETORES[s]}</option>)}</select></label>
      </div>
      {!!c.mudancas?.length && onde === 'mundo' && setor === 'todos' && <details className="mercado-bola"><summary>Mudaram de clube na última janela</summary><ul>{c.mudancas.map(([q, de, para]) => <li key={q}><b>{nomeJogador(q)}</b><small><Escudo id={de} tam={18} />{clubeBase(de).nome} → <Escudo id={para} tam={18} />{clubeBase(para).nome}</small></li>)}</ul></details>}
      <ol className="artilharia lideres ranking">{l}</ol>
      {ate < lista.length && ate < 300 && <button className="secundario" onClick={() => setAte(ate + PASSO)}>Ver mais 50</button>}
    </>
  );
}

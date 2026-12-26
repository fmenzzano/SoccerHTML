/** Seleção e torneios do meio do ano: a convocação, os critérios do técnico, grupos, chaves e artilharia. */
import { useEffect, useRef, useState } from 'react';
import * as K from '../core/carreira';
import type { Confronto } from '../core/copa';
import { fase, overall } from '../core/jornada';
import { MARGEM, PEDE, listaDe, nivelSelecao, pesoDaLiga, proximoDaSelecao } from '../core/selecao';
import { FASES_T, GRUPOS_T, NOME_T, artilheirosT, campeaoT, grupoT, hojeT, jogosNoGrupo, paradaT, tabelaT, timeDe, vivoT, type Torneio } from '../core/torneio';
import { clubeBase, deQuem } from '../data/clubes';
import { SETORES, nomeJogador, posicaoDe } from '../data/jogadores';
import { BRASIL } from '../data/selecoes';
import { Falta } from './Barras';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import * as C from './carreira';
import * as L from './loja';

/** Um confronto em uma linha. */
export function Duelo({ a, b, meio, passa, eu }: { a: string; b: string; meio: string; passa?: string; eu: string }) {
  return <li className={a === eu || b === eu ? 'eu' : ''}><span className={passa && passa !== a ? 'fora' : ''}>{clubeBase(a).nome}<Escudo id={a} tam={20} /></span><b>{meio}</b><span className={passa && passa !== b ? 'fora' : ''}><Escudo id={b} tam={20} />{clubeBase(b).nome}</span></li>;
}
export const placarDe = (x: Confronto) => (x.pen ? `${x.ga} (${x.pen[0]}) x (${x.pen[1]}) ${x.gb}` : `${x.ga} x ${x.gb}`);

// ---------- Depois do jogo ----------

export function tituloTorneio(r: K.PosJogo): string {
  const t = r.torneio!, f = r.fase ?? 0;
  if (r.passou && f === FASES_T[t].length - 1) return t === 'america' ? 'Campeões da América!' : 'Campeões do mundo!';
  return f < GRUPOS_T ? (r.passou ? 'Passaram de fase!' : 'Fora no grupo') : r.passou ? 'Classificados!' : 'Eliminados';
}
export function depoisDoTorneio(c: K.Carreira, r: K.PosJogo) {
  const t = c.torneio!, nome = NOME_T[t.tipo], f = r.fase ?? 0;
  if (r.passou === undefined) return <>{t.tipo === 'clubes' ? 'Vocês estão' : 'O Brasil está'} em <b>{tabelaT(t, grupoT(t, t.eu!)!).findIndex((x) => x.id === t.eu) + 1}º</b> no grupo</>;
  if (!r.passou) return <>A {nome} acaba aqui. Campeão: <b>{clubeBase(campeaoT(t)!).nome}</b></>;
  return f === FASES_T[t.tipo].length - 1 ? 'Não existe noite maior do que esta.' : <>Próxima parada: <b>{FASES_T[t.tipo][f + 1]!.toLowerCase()}</b></>;
}

// ---------- A lista ----------

/** O que o técnico do Brasil olha, com o quanto falta. */
function Criterios({ c, tipo }: { c: K.Carreira; tipo: 'america' | 'copa' }) {
  const f = fase(c), liga = pesoDaLiga(c), n = Math.round(nivelSelecao(c)), pede = PEDE[tipo], l = listaDe(c, tipo);
  return <>
    <Falta nome={`Reserva: nível ${pede - MARGEM}`} v={Math.min(n, pede - MARGEM)} meta={pede - MARGEM} feito={l !== 'fora'} />
    <Falta nome={`Titular: nível ${pede}`} v={Math.min(n, pede)} meta={pede} feito={l === 'titular'} />
    <p className="conta-selecao">Seu nível hoje é <b>{n}</b>: overall <b>{Math.round(overall(c))}</b>{f !== 0 && <>, fase <b>{f > 0 ? `+${f}` : f}</b></>}{liga !== 0 && <>, {liga < 0 ? 'divisão menor' : 'clube grande da Europa'} <b>{liga > 0 ? `+${liga}` : liga}</b></>}</p>
  </>;
}

/** Abre no Início quando a lista sai: você está nela, ou fica sabendo o que faltou e quem ganhou. */
export function Convocacao({ c }: { c: K.Carreira }) {
  const t = c.torneio!, ref = useRef<HTMLDialogElement>(null), clubes = t.tipo === 'clubes', nome = NOME_T[t.tipo];
  useEffect(() => { ref.current?.showModal(); }, []);
  const time = timeDe(t, t.eu ?? BRASIL), grupo = t.eu ? grupoT(t, t.eu)! : [], dono = campeaoT(t);
  const lista = !clubes && t.eu ? (['G', 'D', 'M', 'A'] as const).map((s) => [s, time.elenco.filter((j) => posicaoDe(j[0]) === s)] as const) : [];
  return (
    <dialog ref={ref} className="convocacao" onCancel={(e) => { e.preventDefault(); C.verTorneio(); }} aria-label={nome}>
      <header><Escudo id={clubes ? c.clube : BRASIL} tam={64} /><div><small>{nome}</small><h2>{clubes ? (t.eu ? 'Vocês estão nela!' : 'Seu clube ficou fora') : t.eu ? 'Você foi convocado!' : 'Você ficou fora da lista'}</h2></div></header>
      <div className="corpo">
        {t.eu ? <>
          <p>{clubes ? 'Trinta e dois clubes do mundo. O campeonato para até vocês saírem ou erguerem a taça.' : t.reserva ? 'Você começa no banco. Entre e jogue bem: nota 7,5 ou mais vale a vaga de titular.' : 'Titular do Brasil. O campeonato para até a seleção sair ou erguer a taça.'}</p>
          <h3>Grupo {letra(t, grupo)}</h3>
          <ul className="rivais-grupo">{grupo.map((id) => <li key={id} className={id === t.eu ? 'eu' : ''}><Escudo id={id} tam={30} /><span>{clubeBase(id).nome}</span><b>{timeDe(t, id).forca}</b></li>)}</ul>
          {lista.length > 0 && <><h3>Os convocados</h3>{lista.map(([s, l]) => <p key={s} className="nomes-lista"><b>{SETORES[s]}</b>{s === 'A' && <mark>{c.nome}</mark>}{s === 'A' && ', '}{l.map((j) => nomeJogador(j[0])).join(', ')}</p>)}</>}
        </> : <>
          <p>{dono === (clubes ? c.clube : BRASIL) ? 'O Brasil foi campeão sem você.' : clubes ? <>Campeão: <b>{clubeBase(dono!).nome}</b>. A vaga vem com título continental ou com um time entre os mais fortes.</> : <>O Brasil parou: <b>{paradaT(t, BRASIL)}</b>. Campeão: <b>{clubeBase(dono!).nome}</b>.</>}</p>
          {t.tipo !== 'clubes' && <><h3>O que o técnico pediu</h3><Criterios c={c} tipo={t.tipo} /></>}
        </>}
      </div>
      <button className="principal" onClick={C.verTorneio}>{t.eu ? 'Vamos' : 'Continuar'}</button>
    </dialog>
  );
}
const letra = (t: Torneio, g: readonly string[]) => 'ABCDEFGHIJKL'[t.grupos.findIndex((x) => x[0] === g[0])]!;

// ---------- Na Carreira ----------

export function Selecao() {
  const c = L.useLoja((s) => s.salvo.carreira)!, p = proximoDaSelecao(c), m = c.marcas, t = c.torneio;
  return (
    <>
      <section className="copa-topo"><Escudo id={BRASIL} tam={52} /><div><h2>{NOME_T[p.tipo]}</h2><p>{p.anos === 0 ? 'É neste ano. A lista sai depois da rodada 12.' : p.anos === 1 ? 'É no ano que vem.' : `Daqui a ${p.anos} anos.`}</p></div></section>
      <section className="criterios"><h2>O que o técnico olha</h2><Criterios c={c} tipo={p.tipo} /></section>
      {!!m.jogosSelecao && <section><h2>Você pela seleção</h2><ul className="placas"><li><b>{m.jogosSelecao}</b>{m.jogosSelecao === 1 ? 'jogo' : 'jogos'}</li><li><b>{m.golsSelecao ?? 0}</b>{m.golsSelecao === 1 ? 'gol' : 'gols'}</li><li><b>{(m.copasAmerica ?? 0) + (m.copasMundo ?? 0)}</b>taças</li></ul></section>}
      {t && <TorneioNaTela t={t} key={`${t.ano}${t.fase}`} nome={c.nome} />}
    </>
  );
}
export function TorneioNaTela({ t, nome }: { t: Torneio; nome: string }) {
  const meu = t.eu ?? (t.tipo === 'clubes' ? '' : BRASIL), fases = FASES_T[t.tipo], paginas = ['Fase de grupos', ...fases.slice(GRUPOS_T)], hoje = Math.max(0, Math.min(t.fase - GRUPOS_T + 1, paginas.length - 1));
  const [ver, setVer] = useState(hoje), jogos = t.resultados[GRUPOS_T - 1 + ver], dono = campeaoT(t), g0 = meu ? grupoT(t, meu) : undefined, minha = t.fase >= GRUPOS_T ? hojeT(t, meu) : undefined;
  const noGrupo = meu ? jogosNoGrupo(t, meu) : [], mata = t.resultados.slice(GRUPOS_T).flatMap((r) => r.filter((x) => x.a === meu || x.b === meu)), gols = artilheirosT(t).slice(0, 5);
  const grupos = t.grupos.map((g) => ({ g, l: letra(t, g) })).sort((a, b) => Number(b.g === g0) - Number(a.g === g0));
  return (
    <>
      <section className="copa-topo"><Icone nome="taca" /><div><h2>{NOME_T[t.tipo]}, ano {t.ano}</h2><p>{dono ? `Campeão: ${clubeBase(dono).nome}.${meu && dono !== meu && g0 ? ` ${meu === BRASIL ? 'O Brasil' : 'Seu clube'} parou: ${paradaT(t, meu)}.` : ''}` : vivoT(t, meu) ? `${fases[t.fase]}: é o próximo jogo.` : ''}</p></div></section>
      {noGrupo.length > 0 && <><h2>Caminho {deQuem(clubeBase(meu).nome)}</h2><ul className="chaves">{noGrupo.map((x, i) => <Duelo key={`g${i}`} a={x.a} b={x.b} meio={x.feito ? placarDe(x.feito) : 'x'} eu={meu} />)}{mata.map((x, i) => <Duelo key={i} a={x.a} b={x.b} meio={placarDe(x)} {...(x.passa ? { passa: x.passa } : {})} eu={meu} />)}{minha && <Duelo a={minha[0]} b={minha[1]} meio="x" eu={meu} />}</ul></>}
      {gols.length > 0 && <><h2>Artilharia</h2><ol className="artilharia lideres">{gols.map((x, i) => <li key={`${x.id}${x.quem}`} className={x.eu ? 'eu' : ''}><i>{i + 1}</i><Escudo id={x.id} tam={22} /><span>{x.eu ? nome : nomeJogador(x.quem)}<small>{clubeBase(x.id).nome}</small></span><b>{x.gols}</b></li>)}</ol></>}
      <div className="passa-fase"><button onClick={() => setVer(ver - 1)} disabled={ver === 0} aria-label="Fase anterior">‹</button><h2>{paginas[ver]}</h2><button onClick={() => setVer(ver + 1)} disabled={ver >= paginas.length - 1} aria-label="Próxima fase">›</button></div>
      {ver === 0 ? <ul className="grupos">{grupos.map(({ g, l }) => <li key={l} className={g === g0 ? 'meu-grupo' : ''}><h3>Grupo {l}<small>pontos, saldo</small></h3>{tabelaT(t, g).map((x, i) => <p key={x.id} className={i < 2 ? 'passa' : ''}><Escudo id={x.id} tam={18} /><span>{clubeBase(x.id).nome}</span><b>{x.pontos}</b><em>{x.saldo}</em></p>)}</li>)}</ul>
        : ver > hoje ? <p>Os confrontos saem depois: {paginas[hoje]!.toLowerCase()} vem antes.</p>
        : <ul className="chaves" key={ver}>{jogos ? jogos.map((x) => <Duelo key={x.a} a={x.a} b={x.b} meio={placarDe(x)} passa={x.passa} eu={meu} />) : t.chaves.map(([a, b]) => <Duelo key={a} a={a} b={b} meio="x" eu={meu} />)}</ul>}
    </>
  );
}

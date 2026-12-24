/** Perfil do jogador e o caminho dele: próximos passos, clubes possíveis e contrato. */
import { Repertorio } from './Repertorio';
import { useEffect, useState } from 'react';
import { avisos } from '../core/avisos';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { barraDe, caminhoOverall } from '../core/treino';
import { exige, fase, interesse, overall, passos, proximoPasso, type Interesse } from '../core/jornada';
import { classificar, divisoesDe, type Divisao } from '../core/liga';
import { PAISES, divisao, paisDe, type Pais } from '../data/europa';
import { Paises } from './Paises';
import { Foto } from './Visual';
import { CONQUISTAS } from '../core/conquistas';
import { artigo, clubeBase } from '../data/clubes';
import { nomeJogador, SETORES, posicaoDe } from '../data/jogadores';
import { overDe } from '../core/elenco';
import { DICA_ATRIBUTO, NOME_ATRIBUTO, dinheiro } from '../data/textos';
import { Patrocinio } from './Atleta';
import { Falta } from './Barras';
import { Camisa } from './Camisa';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import { Reuniao } from './Reuniao';
import * as C from './carreira';
import * as L from './loja';

const useMinha = () => L.useLoja((s) => s.salvo.carreira)!;

export function Perfil() {
  const c = useMinha(), aberto = C.useCarreira((x) => x.explica), e = K.emCampo(c, 100), t = K.totais(c), s = c.temporada, v = 2 * Math.PI * 44, o = caminhoOverall(c.ficha), mais = K.maisOverall(c);
  return (
    <>
      <button className="abre-visual" onClick={() => C.irAba('visual')} aria-label="Mudar visual"><Foto c={c} /><b>Mudar visual</b></button>
      <section className="perfil-topo">
        <Camisa clube={c.clube} nome={c.nome} numero={c.dez ? 10 : C.NUMERO_NOVATO} capitao={c.capitao} />
        <button className="anel" aria-expanded={aberto} onClick={() => C.explicarOverall(!aberto)}><svg viewBox="0 0 104 104" role="img" aria-label={`Overall ${o.hoje}. ${Math.round(o.quanto * 100)}% do caminho até ${o.hoje + 1}`}><circle cx="52" cy="52" r="44" /><circle className="cheio" cx="52" cy="52" r="44" strokeDasharray={`${o.quanto * v} ${v}`} /></svg><b>{o.hoje}{mais > 0 && <sup>+{mais}</sup>}</b><span>Overall</span></button>
      </section>
      {aberto ? <section className="como-sobe"><h2>Como sobe o overall</h2>
        <p>Ele é a média dos seus sete atributos. {o.faltam === 1 ? 'Falta 1 ponto' : `Faltam ${o.faltam} pontos`} de atributo para chegar a <b>{o.hoje + 1}</b>.</p>
        <ul><li><b>Treinando</b>Cada atributo tem o seu treino.</li><li><b>Jogando</b>Gol melhora finalização e força. Falta, a curva. Passe, drible e pênalti, o atributo deles.</li><li><b>Com pontos livres</b>Boas notas dão pontos para pôr onde quiser.</li><li><b>Com itens</b>Chuteira e itens de performance somam por cima, no número verde. Os clubes olham só o seu overall.</li></ul>
        <button className="principal" onClick={() => C.irAba('treinos')}>Ver treinos</button></section>
        : <button className="texto como-link" onClick={() => C.explicarOverall()}>Como sobe o overall?</button>}
      <div className={`saldo ${c.pontos ? 'tem-ponto' : ''}`}><b>{c.pontos}</b> {c.pontos === 1 ? 'ponto livre' : 'pontos livres'}<i className="prox-ponto" role="img" aria-label={`Próximo ponto livre: ${Math.round((c.xp / K.XP_PONTO) * 100)}%`}><s style={{ width: `${(c.xp / K.XP_PONTO) * 100}%` }} /></i></div>
      <ul className="atributos">{K.ATRIBUTOS.map((k) => {
        const custo = K.custoPonto(c.ficha[k]), bonus = e[k] - c.ficha[k], cheio = c.ficha[k] >= 95;
        return (
          <li key={k}><div><b>{NOME_ATRIBUTO[k]}</b><small>{DICA_ATRIBUTO[k]}</small><i role="img" aria-label={`Até o próximo: ${Math.round((c.progresso[k] / barraDe(c.ficha[k])) * 100)}%`}><s style={{ width: `${(c.progresso[k] / barraDe(c.ficha[k])) * 100}%` }} /></i></div>
            <strong>{c.ficha[k]}{bonus !== 0 && <small className={bonus > 0 ? 'mais' : 'menos'}>{bonus > 0 ? '+' : ''}{bonus}</small>}</strong>
            <button disabled={cheio || c.pontos < custo} onClick={() => C.evoluir(k)} aria-label={`Subir ${NOME_ATRIBUTO[k]}, custa ${custo}`}>{cheio ? 'Máx.' : `+1`}{!cheio && custo > 1 && <small>{custo} pts</small>}</button></li>
        );
      })}</ul>
      <button className="botao-semana" onClick={() => C.irAba('treinos')}><Icone nome="chuteira" /><span><b>Treinar</b>Escolha o atributo que quer melhorar</span></button>
      <button className="botao-semana" onClick={() => C.irAba('tabela', 'ranking')}><Icone nome="estrela" /><span><b>Ranking de jogadores</b>Os melhores do mundo e o seu lugar</span></button>
      <button className="botao-semana" onClick={() => C.irAba('trofeus')}><Icone nome="taca" /><span><b>Sala de troféus</b>{c.conquistas.length} de {CONQUISTAS.length} conquistas</span></button>
      <button className="botao-semana" onClick={() => C.abrirConta()}><Icone nome="nuvem" /><span><b>Salvar em arquivo</b>Levar a carreira para outro aparelho</span></button>
      <section><h2>Seus dribles</h2><Repertorio a={K.emCampo(c, 100)} /></section>
      <section><h2>Números</h2>
        <dl><div><dt>Nesta temporada</dt><dd>{s.gols} gols, {s.assist} assist. em {s.jogos}</dd></div><div><dt>Na carreira</dt><dd>{t.gols} gols, {t.assist} assist. em {t.jogos}</dd></div><div><dt>Títulos</dt><dd>{t.titulos}</dd></div></dl>
      </section>
      {c.historico.length > 0 && <Historico h={c.historico} />}
    </>
  );
}
export function Historico({ h }: { h: K.Temporada[] }) {
  return <section><h2>Temporadas</h2><ul className="historico">{[...h].reverse().map((x) => <li key={x.ano}><Escudo id={x.clube} tam={22} /><span><b>{x.pos}º na {divisao(paisDe(x.clube), x.div)}{paisDe(x.clube) !== 'BR' && `, ${PAISES[paisDe(x.clube)].nome}`}</b>{x.gols} gols, {x.assist} assist., nota {x.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</span>{(x.titulo || x.copa || x.liberta || x.champions || x.mundial || x.artilheiro || x.melhor) && <em className="tacas-ano"><Icone nome="taca" /><small>{[x.titulo && divisao(paisDe(x.clube), x.div), x.copa && 'Copa', x.liberta && 'América', x.champions && 'Champions', x.mundial && 'Mundial', x.artilheiro && 'Artilheiro', x.melhor && 'Melhor jogador'].filter(Boolean).join(', ')}</small></em>}</li>)}</ul></section>;
}

/** O passo da vez, na tela inicial. */
export function CartaoPasso() {
  const p = proximoPasso(useMinha());
  if (!p) return null;
  return <button className="passo-card" onClick={() => C.irAba('jornada')}><small>Próximo passo</small><b>{p.titulo}</b>{p.itens.map((i) => <Falta key={i.nome} {...i} />)}</button>;
}

const SECOES = [['passos', 'Passos'], ['clubes', 'Clubes'], ['contrato', 'Contrato']] as const;
export function Jornada() {
  const c = useMinha(), abre = C.useCarreira((x) => x.secao), [s, setS] = useState<(typeof SECOES)[number][0]>(SECOES.find(([k]) => k === abre)?.[0] ?? 'passos'), novos = avisos(c);
  useEffect(() => { C.marcarVisto('jornada', s); }, [s]);
  return (
    <>
      {c.propostas.map((p, i) => <Proposta key={p.clube} p={p} i={i} />)}
      <div className="grupo tres">{SECOES.map(([k, n]) => <button key={k} aria-pressed={s === k} onClick={() => setS(k)}><b>{n}</b>{novos.some((a) => a.aba === 'jornada' && a.secao === k) && <u aria-label="novidade" />}</button>)}</div>
      <div className="secao" key={s}>{s === 'passos' ? <Passos /> : s === 'clubes' ? <Clubes /> : <Contrato />}</div>
    </>
  );
}

const NO_PAIS: Record<Pais, string> = { BR: 'no Brasil', ING: 'na Inglaterra', ESP: 'na Espanha', ITA: 'na Itália', ALE: 'na Alemanha', FRA: 'na França', POR: 'em Portugal' };
function Proposta({ p, i }: { p: K.Proposta; i: number }) {
  const c = useMinha(), [conf, setConf] = useState(false), b = clubeBase(p.clube), k = K.acharClube(c, p.clube)!, pais = paisDe(p.clube), muda = pais !== K.meuPais(c), d = p.salario - c.salario;
  return (
    <section className="oferta"><div><Escudo id={p.clube} tam={52} /><p><small>{p.pedida ? 'Aceitou seu pedido' : 'Proposta'}</small><b>{b.nome}</b>{divisao(pais, k.div)}{muda && `, ${PAISES[pais].nome}`}, {p.reserva ? 'para brigar por posição' : 'como titular'}</p></div>
      <p>{dinheiro(p.salario)} por jogo{d !== 0 && <em className={d > 0 ? 'mais' : 'menos'}>{dinheiro(Math.abs(d))} a {d > 0 ? 'mais' : 'menos'}</em>}</p>
      {conf ? <><p>{muda && `Você passa a jogar ${NO_PAIS[pais]}. `}Mudar de clube zera a relação com técnico, elenco e torcida.</p><div className="grupo"><button onClick={() => setConf(false)}><b>Voltar</b></button><button aria-pressed onClick={() => C.aceitar(i)}><b>Assinar</b></button></div></>
        : <div className="grupo"><button onClick={() => C.recusar(i)}><b>Recusar</b></button><button aria-pressed onClick={() => setConf(true)}><b>Aceitar</b></button></div>}
    </section>
  );
}

function Passos() {
  const l = passos(useMinha()), vez = l.findIndex((p) => !p.feito);
  return <ol className="caminho">{l.map((p, i) => <li key={p.id} className={p.feito ? 'cumprido' : i === vez ? 'da-vez' : ''}><i aria-hidden="true">{p.feito ? '✓' : i + 1}</i><div><b>{p.titulo}</b><small>{p.ganha}</small>{!p.feito && p.itens.map((x) => <Falta key={x.nome} {...x} />)}</div></li>)}</ol>;
}

const DIZ: Record<Interesse, string> = { meu: 'Seu clube', titular: 'Quer você', reserva: 'Pode aceitar', longe: 'Longe ainda' };
function Clubes() {
  const c = useMinha(), [pais, setPais] = useState<Pais>(K.meuPais(c)), [div, setDiv] = useState<Divisao>(K.meuClube(c).div), clubes = pais === K.meuPais(c) ? c.clubes : c.fora[pais]!, [aberto, setAberto] = useState(''), f = fase(c), espera = c.proxCandidatura - c.rodada;
  return (
    <>
      <p className="explica">Seu overall é <b>{overall(c)}</b>{f !== 0 && <>, e a fase {f > 0 ? 'boa soma' : 'ruim tira'} <b>{Math.abs(f)}</b></>}. Cada clube pede um mínimo. Toque para se oferecer.</p>
      {c.candidatura && <p className="recado-pedido">Pedido feito {artigo(clubeBase(c.candidatura).nome) === 'a' ? 'à' : 'ao'} {clubeBase(c.candidatura).nome}. A resposta vem depois do próximo jogo.</p>}
      <Paises valor={pais} mudar={(p) => { setPais(p); setAberto(''); if (!PAISES[p].ligas[div]) setDiv('B'); }} />
      <div className={`grupo ${pais === 'BR' ? 'tres' : ''}`}>{divisoesDe(pais).map((d) => <button key={d} aria-pressed={d === div} onClick={() => setDiv(d)}><b>{divisao(pais, d)}</b></button>)}</div>
      <ul className="mercado">{classificar(clubes, div).toSorted((a, b) => b.forca - a.forca).map((k) => {
        const q = interesse(c, k), b = clubeBase(k.id), sel = aberto === k.id, tem = c.propostas.some((p) => p.clube === k.id);
        return (
          <li key={k.id} className={`${q.tipo} ${sel ? 'aberto' : ''}`}><button aria-expanded={sel} onClick={() => setAberto(sel ? '' : k.id)}><Escudo id={k.id} tam={30} /><span><b>{b.nome}</b><small>{DIZ[q.tipo]}</small></span><em>{exige(k.forca)}</em></button>
            {sel && <div><ul className="destaques">{[...k.elenco].sort((x, y) => overDe(k, y) - overDe(k, x)).slice(0, 4).map((j) => <li key={j[0]}><b>{overDe(k, j)}</b>{nomeJogador(j[0])}<small>{SETORES[posicaoDe(j[0])]}</small></li>)}</ul>{q.tipo === 'meu' ? <p>Você já joga aqui.</p> : q.tipo === 'longe' ? <p>Faltam {q.falta} de overall para eles ouvirem você.</p> : <>
              <p>{q.tipo === 'titular' ? 'Aceitam você como titular.' : 'Podem dizer não. Se aceitarem, você começa no banco até convencer o técnico.'} O técnico de agora não vai gostar do pedido.</p>
              <button className="secundario" disabled={!!c.playoff || !!c.mundial || !!c.candidatura || espera > 0 || tem || !K.janelaAberta(c, k.id)} onClick={() => { setAberto(''); C.pedir(k.id); }}>{c.playoff || c.mundial ? 'Só depois da decisão' : tem ? 'Já fez proposta' : !K.janelaAberta(c, k.id) ? 'Outro país, só na próxima temporada' : c.candidatura ? 'Espere a resposta do outro pedido' : espera > 0 ? `Novo pedido daqui a ${espera} ${espera === 1 ? 'jogo' : 'jogos'}` : 'Pedir para jogar aqui'}</button></>}</div>}</li>
        );
      })}</ul>
    </>
  );
}

function Contrato() {
  const c = useMinha(), reuniao = C.useCarreira((s) => s.reuniao), falta = c.proxAumento - c.rodada, prox = V.custoSemana(c);
  return (
    <>
      <Patrocinio />
      <section><h2>Contrato</h2>
        <dl><div><dt>Clube</dt><dd>{clubeBase(c.clube).nome}</dd></div><div><dt>Salário por jogo</dt><dd>{dinheiro(c.salario)}</dd></div><div><dt>Cada gol</dt><dd>{dinheiro(K.valeGol(c))}</dd></div><div><dt>Cada assistência</dt><dd>{dinheiro(K.valeAssist(c))}</dd></div>{prox > 0 && <div><dt>Contas da casa e do carro, por jogo</dt><dd>{dinheiro(prox)}</dd></div>}<div><dt>Jogos no clube</dt><dd>{c.jogosClube}</dd></div></dl>
        <button className="secundario" disabled={falta > 0} onClick={C.aumento}>{falta > 0 ? `Aumento: converse daqui a ${falta} ${falta === 1 ? 'jogo' : 'jogos'}` : 'Pedir aumento'}</button>
        {reuniao && <Reuniao />}
      </section>
    </>
  );
}

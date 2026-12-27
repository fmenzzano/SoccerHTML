import { useEffect, useLayoutEffect, useState } from 'react';
import { CAMPO } from '../core/campo';
import { CANTOS, NOME_MAX, VERSAO, modoDaSala } from '../core/duelo';
import { placarPenaltis, vezDe, type Disputa } from '../core/partida';
import { parelhos } from '../core/amistoso';
import { clubeBase } from '../data/clubes';
import { JogoOnline, Vestiario } from './Amistoso';
import { Escudo } from './Escudo';
import { TimeEscolhido, Times } from './Times';
import { Icone } from './Icone';
import * as L from './loja';
import * as O from './duelo';

export function TelaOnline() {
  const { etapa, desafio } = O.useOnline();
  if (etapa === 'campo') return <JogoOnline />;
  return <div className="folha online" data-etapa={etapa} data-versao={VERSAO}>
    {etapa === 'nome' ? <Nome /> : etapa === 'saguao' ? <Saguao /> : etapa === 'sala' ? <Sala /> : etapa === 'vestiario' ? <Vestiario /> : etapa === 'fim' ? <Fim /> : null}
    {desafio && etapa === 'saguao' && <div className="cobre" role="alertdialog" aria-label="Desafio"><div>
      <h2>{desafio.nome} te desafiou {modoDaSala(desafio.sala) === 'amistoso' ? 'para um amistoso' : 'nos pênaltis'}</h2>
      <button className="principal" onClick={() => O.responder(true)}>Aceitar</button>
      <button className="secundario" onClick={() => O.responder(false)}>Agora não</button>
    </div></div>}
  </div>;
}

function Nome() {
  const { nome, sala, recado, conferindo } = O.useOnline(), [n, setN] = useState(nome);
  return <>
    <h1>{sala ? (modoDaSala(sala) === 'amistoso' ? 'Você foi convidado para um amistoso' : 'Você foi convidado para os pênaltis') : 'Jogar online'}</h1>
    <form onSubmit={(e) => { e.preventDefault(); void O.definirNome(n); }}>
      <label className="campo"><span>Seu nome de usuário</span><input value={n} maxLength={NOME_MAX} autoCapitalize="none" spellCheck={false} autoComplete="off" onChange={(e) => setN(e.target.value)} /></label>
      {recado && <p className="recado-online" role="status">{recado}</p>}
      <p>É só seu: ninguém mais pode usar o mesmo. De 3 a 16 letras ou números.</p>
      <button className="principal" disabled={n.trim().length < 3 || conferindo}>{conferindo ? 'Conferindo…' : sala ? 'Entrar na sala' : 'Entrar'}</button>
    </form>
    {!sala && <section><h2>Só quer treinar?</h2><button className="secundario" onClick={O.jogarMaquina}>Jogar contra a máquina</button></section>}
    <div className="fim-folha"><button className="texto" onClick={O.sairDoOnline}>Voltar ao menu</button></div>
  </>;
}

function Saguao() {
  const { nome, presentes, ligado, recado, modo } = O.useOnline();
  return <>
    <h1>Jogar online</h1>
    <p className="eu-online">Você é <b>{nome}</b><button className="texto" onClick={O.trocarNome}>Mudar</button></p>
    {recado && <p className="recado-online" role="status">{recado}</p>}
    <section>
      <div className="grupo modos" role="group" aria-label="O que jogar">{([['amistoso', 'Amistoso', 'Dois tempos, com tática'], ['penaltis', 'Pênaltis', 'Só as cobranças']] as const).map(([m, n, d]) => <button key={m} aria-pressed={modo === m} onClick={() => O.definirModo(m)}><b>{n}</b><small>{d}</small></button>)}</div>
      <button className="principal" onClick={O.criarSala}>Convidar um amigo</button>
      <button className="secundario" onClick={O.jogarMaquina}>Jogar contra a máquina</button>
    </section>
    <section>
      <h2>Quem está online</h2>
      {!ligado ? <p role="status">Conectando…</p> : presentes.length === 0 ? <p>Ninguém por aqui agora. Convide um amigo pelo WhatsApp.</p>
        : <ul className="presentes">{presentes.map((p) => <li key={p.aba} className="linha-clube"><span><b>{p.nome}</b>{p.ocupado ? 'Jogando' : 'Livre'}</span>{!p.ocupado && <button className="secundario" onClick={() => O.desafiar(p)}>Desafiar</button>}</li>)}</ul>}
    </section>
    <div className="fim-folha"><button className="texto" onClick={O.sairDoOnline}>Voltar ao menu</button></div>
  </>;
}

function Sala() {
  const s = O.useOnline(), { ele, chamei, cheia, versao, ligado, clube, pronto, feito } = s, amistoso = O.eAmistoso(), [trocando, setTrocando] = useState(false);
  const [copiou, setCopiou] = useState(false), estou = pronto > feito.jogo;
  if (cheia || versao) return <>
    <h1>{cheia ? 'Essa sala já está cheia' : 'Versões diferentes'}</h1>
    <p>{cheia ? 'Já tem dois jogando nela. Crie outra e mande o convite.' : 'Um dos celulares está com o jogo antigo. Recarregue a página nos dois.'}</p>
    <div className="fim-folha">{versao && <button className="principal" onClick={() => location.reload()}>Recarregar</button>}<button className="secundario" onClick={O.sairDaSala}>Sair da sala</button></div>
  </>;
  const link = O.linkDaSala(), convite = `${amistoso ? 'Bora jogar um amistoso comigo?' : 'Bora bater pênalti comigo?'} Entra aqui: ${link}`;
  // Quem confirma primeiro manda na força; o outro escolhe entre os parecidos.
  const manda = amistoso && ele && !estou && ele.pronto > feito.jogo ? ele : null, forca = manda ? clubeBase(manda.clube).forca : 0, serve = !manda || parelhos(clubeBase(clube).forca, forca);
  // Entrou o adversário: a primeira coisa é escolher o time.
  if ((trocando || (ele && !s.escolheu)) && !estou) return <><h1>Escolha seu time</h1>
    {ele && !s.maquina && <p>Contra <b>{ele.nome}</b>{s.escolheu || manda ? '' : '. Quem tocar em Pronto primeiro joga com o time que quiser; o outro pega um de força parecida.'}</p>}
    <Times key={manda?.clube ?? ''} valor={clube} serve={manda ? (c) => parelhos(c.forca, forca) : undefined} aviso={manda ? `${manda.nome} vai de ${clubeBase(manda.clube).nome}, força ${forca}. Aqui estão os times de força parecida.` : undefined} escolher={(id) => { O.definirClube(id); setTrocando(false); }} />
    <div className="preso">{serve ? <button className="secundario" onClick={() => { O.definirClube(clube); setTrocando(false); }}>Ficar com {clubeBase(clube).nome}</button> : <button className="texto" onClick={O.sairDaSala}>Sair da sala</button>}</div></>;
  const copiar = async () => { try { await navigator.clipboard.writeText(link); setCopiou(true); } catch { setCopiou(false); prompt('Copie o link:', link); } };
  return <>
    <h1>{s.maquina ? 'Você contra a máquina' : ele ? 'Tudo certo para começar' : chamei ? `Esperando ${chamei}` : 'Convide e espere aqui'}</h1>
    <section className="duelo-sala">
      <div><Escudo id={clube} tam={64} /><b>{s.nome}</b><Time id={clube} /><em className={estou ? 'ok' : ''}>{estou ? 'Pronto' : 'Escolhendo'}</em></div>
      <i>x</i>
      {ele ? <div><Escudo id={ele.clube} tam={64} /><b>{ele.nome}</b><Time id={ele.clube} /><em className={ele.pronto > feito.jogo ? 'ok' : ''}>{ele.pronto > feito.jogo ? 'Pronto' : 'Escolhendo'}</em></div>
        : <div className="vazio"><span className="pulsa" aria-hidden="true">?</span><b>{chamei || 'Seu amigo'}</b><em>Ainda não entrou</em></div>}
    </section>
    {s.recado && !serve && <p className="recado-online" role="status">{s.recado}</p>}
    {!ligado && <p role="status">Conectando…</p>}
    {!ele && !chamei && <section>
      <a className="principal zap" href={`https://wa.me/?text=${encodeURIComponent(convite)}`} target="_blank" rel="noreferrer">Convidar pelo WhatsApp</a>
      <button className="secundario" onClick={() => void copiar()}>{copiou ? 'Link copiado' : 'Copiar o link'}</button>
      <p>Pode ir ao WhatsApp e voltar. A sala continua aqui.</p>
    </section>}
    {s.maquina && <div className="grupo tres" role="group" aria-label="Nível da máquina">{([['iniciante', 'Fácil'], ['medio', 'Médio'], ['experiente', 'Difícil']] as const).map(([k, n]) => <button key={k} aria-pressed={s.maquina === k} onClick={() => O.definirNivel(k)}><b>{n}</b></button>)}</div>}
    {ele && <TimeEscolhido id={clube} trocar={estou ? null : () => setTrocando(true)} />}
    {!serve && <p role="status">{manda!.nome} vai de {clubeBase(manda!.clube).nome}, força {forca}. Troque por um time de força parecida.</p>}
    <p>{amistoso ? 'Os dois recebem os mesmos lances: corrida, drible, falta e lançamento, na mesma posição. O craque da carreira fica de fora e a habilidade é igual. Empatou, pênaltis.' : 'Cinco cobranças para cada um. Você bate com o dedo e, quando o outro bate, escolhe o canto do goleiro. A habilidade é igual para os dois.'}</p>
    <div className="fim-folha">
      {ele && <button className="principal" disabled={!serve} onClick={() => O.ficarPronto(!estou)}>{s.maquina ? 'Jogar' : estou ? <>Esperando {ele.nome}<small>Toque para mudar o time</small></> : 'Pronto'}</button>}
      <button className="texto" onClick={O.sairDaSala}>Sair da sala</button>
    </div>
    {feito.jogo > 0 && <Queda />}
  </>;
}

/** Time e overall dele, igual ao do começo do jogo. */
export function Time({ id }: { id: string }) { const c = clubeBase(id); return <small className="time-over">{c.nome}<strong>{c.forca}</strong></small>; }

const SEM_JOGOS: O.Jogo[] = [];
function Fim() {
  const s = O.useOnline(), ele = s.ele!, d = O.disputa(), bateram = d.nos.length > 0, ganhei = O.venceu(), r = O.retrospecto(ele.pessoa), amistoso = O.eAmistoso(), pen = placarPenaltis(d), [a, b] = amistoso ? O.golsJa() : pen;
  const pedi = s.pronto > s.feito.jogo, pediu = ele.pronto > s.feito.jogo, jogos = r?.jogos ?? SEM_JOGOS;
  return <>
    <h1>{ganhei ? 'Você venceu!' : `${ele.nome} venceu`}</h1>
    <section className={`duelo-sala final ${ganhei ? 'ganhou' : ''}`}>
      <div><Escudo id={s.clube} tam={64} /><b>{s.nome}</b><Time id={s.clube} /></div><strong>{a} x {b}</strong><div><Escudo id={ele.clube} tam={64} /><b>{ele.nome}</b><Time id={ele.clube} /></div>
      {amistoso && bateram && <p>{pen[0]} x {pen[1]} nos pênaltis</p>}
    </section>
    {bateram && <Bolinhas d={d} acabou />}
    {r && <section className="retrospecto"><h2>{s.maquina ? 'Você contra a máquina' : 'Entre vocês dois'}</h2><p><b>{r.v}</b> {r.v === 1 ? 'vitória sua' : 'vitórias suas'}, <b>{r.d}</b> {s.maquina ? 'da máquina' : `de ${ele.nome}`}</p>
      {jogos.length > 1 && <ul className="jogos-online">{jogos.slice(0, 5).map((j, i) => <li key={i} className={j.ganhei ? 'ganhei' : ''}><Escudo id={j.clubes[0]} tam={26} /><b>{j.gols[0]} x {j.gols[1]}</b><Escudo id={j.clubes[1]} tam={26} /><span>{j.modo === 'penaltis' ? 'Pênaltis' : j.pen ? `Amistoso, ${j.pen[0]} x ${j.pen[1]} nos pênaltis` : 'Amistoso'}</span></li>)}</ul>}</section>}
    <div className="fim-folha">
      {ele.saiu ? <p role="status">{ele.nome} saiu da sala.</p> : <>
        {pediu && !pedi && <p role="status"><b>{ele.nome} quer revanche!</b></p>}
        <button className="principal" disabled={pedi} onClick={() => O.ficarPronto()}>{pedi ? `Esperando ${ele.nome}` : 'Revanche'}</button>
        {!pedi && <button className="secundario" onClick={O.trocarTime}>Trocar de time</button>}</>}
      <button className={ele.saiu ? 'principal' : 'texto'} onClick={O.sairDaSala}>Sair da sala</button>
    </div>
  </>;
}

function Bolinhas({ d, acabou = false }: { d: Disputa; acabou?: boolean }) {
  const s = O.useOnline(), vez = vezDe(d), casas = Math.max(5, d.nos.length + (vez === 'nos' && !acabou ? 1 : 0), d.eles.length + (vez === 'eles' && !acabou ? 1 : 0));
  return <div className="penaltis online-penaltis" role="status">{([['nos', s.nome], ['eles', s.ele?.nome ?? '']] as const).map(([q, nome]) => {
    const l = d[q].slice(-5 - Math.max(0, casas - 5)), pula = Math.max(0, casas - 7);
    return <p key={q} aria-label={`${nome}: ${d[q].filter(Boolean).length} convertidos`}><b>{nome}</b>{Array.from({ length: casas - pula }, (_, k) => { const i = k + pula; return <i key={i} className={`${l[i] === undefined ? '' : l[i] ? 'foi' : 'perdeu'} ${!acabou && q === vez && i === d[q].length ? 'agora' : ''}`} />; })}<strong>{d[q].filter(Boolean).length}</strong></p>;
  })}</div>;
}

export function useAgora(ms = 250): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

/** Alguém caiu, saiu ou quer sair: cobre a tela até resolver. */
export function Queda({ saindo = false, ficar }: { saindo?: boolean; ficar?: () => void }) {
  const s = O.useOnline(), agora = useAgora(), ele = s.ele, espera = s.sumiu === null ? 0 : Math.max(0, Math.min(O.ESPERA, O.ESPERA - Math.floor((agora - s.sumiu) / 1000)));
  if (!ele || !(ele.saiu || saindo || s.sumiu !== null || !s.ligado)) return null;
  return <div className="cobre" role="alertdialog" aria-label="Aviso"><div>
    {saindo && !ele.saiu ? <><h2>Sair da partida?</h2><p>{ele.nome} vai ficar sem adversário e este jogo não conta.</p><button className="principal" onClick={ficar}>Continuar jogando</button><button className="secundario" onClick={O.sairDaSala}>Sair</button></>
      : ele.saiu ? <><h2>{ele.nome} saiu</h2><p>Este jogo não conta.</p><button className="principal" onClick={O.sairDaSala}>Voltar</button></>
        : !s.ligado ? <><h2>Sua conexão caiu</h2><p>Reconectando… O jogo continua de onde parou.</p><button className="texto" onClick={O.sairDaSala}>Sair da partida</button></>
          : <><h2>{ele.nome} caiu</h2><p>{espera ? `Esperando voltar: ${espera} s` : 'Já passou um minuto. Você pode encerrar ou esperar mais.'}</p>{!espera && <button className="principal" onClick={O.sairDaSala}>Encerrar a partida</button>}</>}
  </div></div>;
}

/** Por cima do campo durante a cobrança. */
export function CampoOnline() {
  const s = O.useOnline(), fase = L.useLoja((l) => l.fase), resultado = L.useLoja((l) => l.resultado), agora = useAgora();
  const [saindo, setSaindo] = useState(false);
  const { vez: v, ele } = s;
  useEffect(() => { if (fase !== 'fim' || !resultado) return; const t = setTimeout(L.proximo, 500); return () => clearTimeout(t); }, [fase, resultado]);
  if (!v || !ele) return null;
  const mirando = fase === 'mira' || fase === 'entrada', escolhi = s.canto?.jogo === s.feito.jogo && s.canto.i === v.i, decidi = v.bato ? !!s.mirado : escolhi;
  const falta = Math.max(0, Math.ceil((s.prazo - agora) / 1000));
  return <>
    <header className="topo topo-online"><Bolinhas d={O.disputaVista()} /><button className="redondo" onClick={() => setSaindo(true)} aria-label="Sair da partida"><Icone nome="x" /></button></header>
    {mirando && <div className="contexto online-contexto">
      <strong>{v.bato ? 'Você bate' : 'Você defende'}</strong>
      <span role="status">{decidi ? (v.bato ? `Esperando ${ele.nome} escolher o canto…` : `Esperando ${ele.nome} bater…`) : v.bato ? 'Arraste da bola até o canto do gol' : 'Escolha onde o goleiro vai pular'}</span>
      {!decidi && <i className={`tempo ${falta <= 4 ? 'acaba' : ''}`} aria-label={`${falta} segundos`}>{falta}</i>}
    </div>}
    {mirando && !v.bato && <Cantos escolhido={escolhi ? s.canto!.canto : null} />}
    {!(resultado && !ele.saiu && !saindo) && <Queda saindo={saindo} ficar={() => setSaindo(false)} />}
  </>;
}

/** As seis áreas do gol, desenhadas onde a câmera mostra. */
function Cantos({ escolhido }: { escolhido: number | null }) {
  const [q, setQ] = useState<{ x: number; y: number; l: number; a: number }[]>([]);
  useLayoutEffect(() => {
    const medir = () => {
      const p = L.obterPalco();
      if (!p) return;
      const w = CAMPO.meiaLargura / 3, h = CAMPO.golAltura / 2;
      setQ(CANTOS.map((_, i) => {
        const cx = ((i % 3) - 1) * w * 2, cy = i < 3 ? h / 2 : h * 1.5, a = p.telaDe(cx - w, cy - h / 2, 0), b = p.telaDe(cx + w, cy + h / 2, 0);
        return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), l: Math.abs(a.x - b.x), a: Math.abs(a.y - b.y) };
      }));
    };
    medir();
    const t = setInterval(medir, 300);
    return () => clearInterval(t);
  }, []);
  const LADO = ['esquerda', 'meio', 'direita'];
  return <div className="cantos" role="group" aria-label="Canto do goleiro">{q.map((r, i) => <button key={i} data-canto={i} disabled={escolhido !== null} className={escolhido === i ? 'foi' : ''} aria-label={`${LADO[i % 3]}, ${i < 3 ? 'embaixo' : 'no alto'}`}
    style={{ left: r.x, top: r.y, width: r.l, height: r.a }} onClick={() => O.escolherCanto(i)}><Icone nome="luva" /></button>)}</div>;
}

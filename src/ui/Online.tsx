import { useEffect, useLayoutEffect, useState } from 'react';
import { CAMPO } from '../core/campo';
import { CANTOS, NOME_MAX, VERSAO, venci } from '../core/duelo';
import { placarPenaltis, vezDe, type Disputa } from '../core/partida';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import * as L from './loja';
import * as O from './duelo';

export function TelaOnline() {
  const { etapa, desafio } = O.useOnline();
  return <div className="folha online" data-etapa={etapa} data-versao={VERSAO}>
    {etapa === 'nome' ? <Nome /> : etapa === 'saguao' ? <Saguao /> : etapa === 'sala' ? <Sala /> : <Fim />}
    {desafio && etapa === 'saguao' && <div className="cobre" role="alertdialog" aria-label="Desafio"><div>
      <h2>{desafio.nome} te desafiou nos pênaltis</h2>
      <button className="principal" onClick={() => O.responder(true)}>Aceitar</button>
      <button className="secundario" onClick={() => O.responder(false)}>Agora não</button>
    </div></div>}
  </div>;
}

function Nome() {
  const { nome, sala } = O.useOnline(), [n, setN] = useState(nome);
  return <>
    <h1>{sala ? 'Você foi convidado para os pênaltis' : 'Jogar online'}</h1>
    <form onSubmit={(e) => { e.preventDefault(); O.definirNome(n); }}>
      <label className="campo"><span>Seu apelido</span><input value={n} maxLength={NOME_MAX} autoComplete="off" onChange={(e) => setN(e.target.value)} /></label>
      <p>Quem abrir o online vê esse apelido. Não precisa de conta.</p>
      <button className="principal" disabled={!n.trim()}>{sala ? 'Entrar na sala' : 'Entrar'}</button>
    </form>
    <div className="fim-folha"><button className="texto" onClick={O.sairDoOnline}>Voltar ao menu</button></div>
  </>;
}

function Saguao() {
  const { nome, presentes, ligado, recado } = O.useOnline();
  return <>
    <h1>Jogar online</h1>
    <p className="eu-online">Você é <b>{nome}</b><button className="texto" onClick={O.trocarNome}>Mudar</button></p>
    {recado && <p className="recado-online" role="status">{recado}</p>}
    <section>
      <button className="principal" onClick={O.criarSala}>Convidar um amigo<small>Pênaltis, um contra o outro</small></button>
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
  const s = O.useOnline(), { ele, chamei, cheia, versao, ligado, clube, pronto, feito } = s;
  const [copiou, setCopiou] = useState(false), estou = pronto > feito.jogo;
  if (cheia || versao) return <>
    <h1>{cheia ? 'Essa sala já está cheia' : 'Versões diferentes'}</h1>
    <p>{cheia ? 'Já tem dois jogando nela. Crie outra e mande o convite.' : 'Um dos celulares está com o jogo antigo. Recarregue a página nos dois.'}</p>
    <div className="fim-folha">{versao && <button className="principal" onClick={() => location.reload()}>Recarregar</button>}<button className="secundario" onClick={O.sairDaSala}>Sair da sala</button></div>
  </>;
  const link = O.linkDaSala(), convite = `Bora bater pênalti comigo? Entra aqui: ${link}`;
  const copiar = async () => { try { await navigator.clipboard.writeText(link); setCopiou(true); } catch { setCopiou(false); prompt('Copie o link:', link); } };
  return <>
    <h1>{ele ? 'Tudo certo para começar' : chamei ? `Esperando ${chamei}` : 'Convide e espere aqui'}</h1>
    <section className="duelo-sala">
      <div><Escudo id={clube} tam={64} /><b>{s.nome}</b><em className={estou ? 'ok' : ''}>{estou ? 'Pronto' : 'Escolhendo'}</em></div>
      <i>x</i>
      {ele ? <div><Escudo id={ele.clube} tam={64} /><b>{ele.nome}</b><em className={ele.pronto > feito.jogo ? 'ok' : ''}>{ele.pronto > feito.jogo ? 'Pronto' : 'Escolhendo'}</em></div>
        : <div className="vazio"><span className="pulsa" aria-hidden="true">?</span><b>{chamei || 'Seu amigo'}</b><em>Ainda não entrou</em></div>}
    </section>
    {!ligado && <p role="status">Conectando…</p>}
    {!ele && !chamei && <section>
      <a className="principal zap" href={`https://wa.me/?text=${encodeURIComponent(convite)}`} target="_blank" rel="noreferrer">Convidar pelo WhatsApp</a>
      <button className="secundario" onClick={() => void copiar()}>{copiou ? 'Link copiado' : 'Copiar o link'}</button>
      <p>Pode ir ao WhatsApp e voltar. A sala continua aqui.</p>
    </section>}
    <label className="campo"><span>Seu time</span>
      <select value={clube} disabled={estou} onChange={(e) => O.definirClube(e.target.value)}>{O.GRUPOS_CLUBES.map(([g, l]) => <optgroup key={g} label={g}>{l.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</optgroup>)}</select></label>
    <p>Cinco cobranças para cada um. Você bate com o dedo e, quando o outro bate, escolhe o canto do goleiro. A habilidade é igual para os dois.</p>
    <div className="fim-folha">
      {ele && <button className="principal" onClick={() => O.ficarPronto(!estou)}>{estou ? <>Esperando {ele.nome}<small>Toque para mudar o time</small></> : 'Pronto'}</button>}
      <button className="texto" onClick={O.sairDaSala}>Sair da sala</button>
    </div>
  </>;
}

function Fim() {
  const s = O.useOnline(), ele = s.ele!, d = O.disputa(), [a, b] = placarPenaltis(d), ganhei = venci(d), r = O.retrospecto(ele.pessoa);
  const pedi = s.pronto > s.feito.jogo, pediu = ele.pronto > s.feito.jogo;
  return <>
    <h1>{ganhei ? 'Você venceu!' : `${ele.nome} venceu`}</h1>
    <section className={`duelo-sala final ${ganhei ? 'ganhou' : ''}`}>
      <div><Escudo id={s.clube} tam={64} /><b>{s.nome}</b></div><strong>{a} x {b}</strong><div><Escudo id={ele.clube} tam={64} /><b>{ele.nome}</b></div>
    </section>
    <Bolinhas d={d} acabou />
    {r && <section className="retrospecto"><h2>Entre vocês dois</h2><p><b>{r.v}</b> {r.v === 1 ? 'vitória sua' : 'vitórias suas'}, <b>{r.d}</b> de {ele.nome}</p></section>}
    <div className="fim-folha">
      {ele.saiu ? <p role="status">{ele.nome} saiu da sala.</p> : <>
        {pediu && !pedi && <p role="status"><b>{ele.nome} quer revanche!</b></p>}
        <button className="principal" disabled={pedi} onClick={() => O.ficarPronto()}>{pedi ? `Esperando ${ele.nome}` : 'Revanche'}</button></>}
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

function useAgora(ms = 250): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

/** Por cima do campo durante a cobrança. */
export function CampoOnline() {
  const s = O.useOnline(), fase = L.useLoja((l) => l.fase), resultado = L.useLoja((l) => l.resultado), agora = useAgora();
  const [saindo, setSaindo] = useState(false);
  const { vez: v, ele } = s;
  useEffect(() => { if (fase !== 'fim' || !resultado) return; const t = setTimeout(L.proximo, 500); return () => clearTimeout(t); }, [fase, resultado]);
  if (!v || !ele) return null;
  const mirando = fase === 'mira' || fase === 'entrada', escolhi = s.canto?.jogo === s.feito.jogo && s.canto.i === v.i, decidi = v.bato ? !!s.mirado : escolhi;
  const falta = Math.max(0, Math.ceil((s.prazo - agora) / 1000)), espera = s.sumiu === null ? 0 : Math.max(0, Math.min(O.ESPERA, O.ESPERA - Math.floor((agora - s.sumiu) / 1000)));
  return <>
    <header className="topo topo-online"><Bolinhas d={O.disputaVista()} /><button className="redondo" onClick={() => setSaindo(true)} aria-label="Sair da partida"><Icone nome="x" /></button></header>
    {mirando && <div className="contexto online-contexto">
      <strong>{v.bato ? 'Você bate' : 'Você defende'}</strong>
      <span role="status">{decidi ? (v.bato ? `Esperando ${ele.nome} escolher o canto…` : `Esperando ${ele.nome} bater…`) : v.bato ? 'Arraste da bola até o canto do gol' : 'Escolha onde o goleiro vai pular'}</span>
      {!decidi && <i className={`tempo ${falta <= 4 ? 'acaba' : ''}`} aria-label={`${falta} segundos`}>{falta}</i>}
    </div>}
    {mirando && !v.bato && <Cantos escolhido={escolhi ? s.canto!.canto : null} />}
    {(ele.saiu || saindo || s.sumiu !== null || !s.ligado) && !(resultado && !ele.saiu && !saindo) && <div className="cobre" role="alertdialog" aria-label="Aviso"><div>
      {saindo ? <><h2>Sair da partida?</h2><p>{ele.nome} vai ficar sem adversário e este jogo não conta.</p><button className="principal" onClick={() => setSaindo(false)}>Continuar jogando</button><button className="secundario" onClick={O.sairDaSala}>Sair</button></>
        : ele.saiu ? <><h2>{ele.nome} saiu</h2><p>Este jogo não conta.</p><button className="principal" onClick={O.sairDaSala}>Voltar</button></>
          : !s.ligado ? <><h2>Sua conexão caiu</h2><p>Reconectando… O jogo continua de onde parou.</p><button className="texto" onClick={O.sairDaSala}>Sair da partida</button></>
            : <><h2>{ele.nome} caiu</h2><p>{espera ? `Esperando voltar: ${espera} s` : `Já passou um minuto. Você pode encerrar ou esperar mais.`}</p>{!espera && <button className="principal" onClick={O.sairDaSala}>Encerrar a partida</button>}</>}
    </div></div>}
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
  // Quem defende está atrás do gol: a direita de quem bate é a esquerda dele.
  const LADO = ['direita', 'meio', 'esquerda'];
  return <div className="cantos" role="group" aria-label="Canto do goleiro">{q.map((r, i) => <button key={i} data-canto={i} disabled={escolhido !== null} className={escolhido === i ? 'foi' : ''} aria-label={`${LADO[i % 3]}, ${i < 3 ? 'embaixo' : 'no alto'}`}
    style={{ left: r.x, top: r.y, width: r.l, height: r.a }} onClick={() => O.escolherCanto(i)}><Icone nome="luva" /></button>)}</div>;
}

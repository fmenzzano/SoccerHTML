import { useEffect, useMemo, useRef, useState } from 'react';
import { T } from '../config/tuning';
import { TATICAS, partidaDe, pendente, situacaoDe, vence, type Tatica } from '../core/amistoso';
import { clubeBase } from '../data/clubes';
import { elencoDe, nomeJogador } from '../data/jogadores';
import { textoLinha } from '../data/textos';
import { som, vibrar } from '../audio/som';
import { Campinho } from './Campinho';
import { coresRival } from './carreira';
import * as O from './duelo';
import { Escudo } from './Escudo';
import { Icone } from './Icone';
import * as L from './loja';
import { ATE_A_REDE } from './jogada';
import { Queda, Time, useAgora } from './Online';
import { GolNaTv } from './Telas';

export const NOME_TATICA: Record<Tatica, string> = { defesa: 'Defesa', meio: 'Meio', ataque: 'Ataque' };
const DIZ: Record<Tatica, [string, string]> = {
  defesa: ['Jogo fechado: menos lances para os dois', 'Contra Ataque, seus lances vêm mais limpos'],
  meio: ['Jogo equilibrado', 'Contra Defesa, seus lances vêm mais limpos'],
  ataque: ['Jogo aberto: mais lances para os dois', 'Contra Meio, seus lances vêm mais limpos'],
};

const craque = (clube: string) => nomeJogador(O.estrela(clube));
const useCena = () => { const s = O.useOnline(); return useMemo(() => (void s, O.cena()), [s]); };

/** Antes do jogo e no intervalo. */
export function Vestiario() {
  const s = O.useOnline(), agora = useAgora(), ele = s.ele!, [minha, sua] = O.taticasDoTempo(), falta = Math.max(0, Math.ceil((s.prazo - agora) / 1000)), c = useCena(), p = partidaDe(c), antes = s.feito.taticas[0];
  return <>
    <h1>{s.min >= 45 ? 'Intervalo' : 'Como seu time joga?'}</h1>
    <section className="duelo-sala final"><div><Escudo id={s.clube} tam={56} /><b>{s.nome}</b><Time id={s.clube} /></div>{s.min >= 45 ? <strong>{p.nos} x {p.eles}</strong> : <i>x</i>}<div><Escudo id={ele.clube} tam={56} /><b>{ele.nome}</b><Time id={ele.clube} /></div></section>
    {s.min >= 45 && antes && <p>No primeiro tempo, você jogou no <b>{NOME_TATICA[antes]}</b> e {ele.nome} no <b>{NOME_TATICA[ele.feito.taticas[0]!]}</b>. Dá para mudar agora.</p>}
    <div className="taticas" role="group" aria-label="Tática">{TATICAS.map((t) => <button key={t} aria-pressed={minha === t} disabled={!!minha} onClick={() => O.escolherTatica(t)}><b>{NOME_TATICA[t]}</b><span>{DIZ[t][0]}</span><small>{DIZ[t][1]}</small></button>)}</div>
    <p role="status" className="espera-tatica">{minha ? `Esperando ${ele.nome} escolher…` : <>{sua ? `${ele.nome} já escolheu. ` : ''}{ele.nome} só vê sua escolha quando a bola rolar. <b>{falta} s</b></>}</p>
    <Queda />
  </>;
}

export function JogoOnline() {
  const s = O.useOnline(), c = useCena(), p = useMemo(() => partidaDe(c), [c]), calmo = L.useLoja((l) => l.salvo.opcoes.reduzir);
  const ele = s.ele!, l = pendente(c), minha = !!l && l.lado === c.lado, eco = s.feito.lances.length + ele.feito.lances.length, [saindo, setSaindo] = useState(false);
  // Só o gol do outro é encenado aqui: o meu eu acabei de ver em campo.
  const golDele = p.linhas.findLast((x) => x.gol)?.tipo === 'golDeles' ? p.eles : 0, [vistos, setVistos] = useState(p.eles), suspense = golDele > vistos, [tv, setTv] = useState(0);
  const chegou = useRef(p.eles), min = s.min, ultima = p.linhas.at(-1), frase = ultima?.min === min;
  useEffect(() => {
    if (!suspense) return;
    const t = setTimeout(() => { setVistos(p.eles); setTv(p.eles); som.gol(); vibrar(60); }, ATE_A_REDE);
    return () => clearTimeout(t);
  }, [suspense, p.eles]);
  useEffect(() => { if (!tv) return; const t = setTimeout(() => setTv(0), 2300); return () => clearTimeout(t); }, [tv]);
  const parado = suspense || !!tv, caiu = s.sumiu !== null || !s.ligado || ele.saiu;
  useEffect(() => {
    if (parado || caiu) return;
    if (l) { if (!minha) return; const t = setTimeout(O.abrirLance, 1100); return () => clearTimeout(t); }
    const t = setTimeout(min === 45 || min === 90 ? O.fecharTempo : O.minuto, min === 45 ? 1700 : min === 90 ? 2400 : frase ? 1150 : 170);
    return () => clearTimeout(t);
    // `eco` faz o relógio voltar a andar quando o lance do outro chega.
  }, [min, parado, caiu, l, minha, frase, eco]);
  const sit = useMemo(() => (l && minha ? situacaoDe(l) : null), [l, minha]);
  const eu = clubeBase(s.clube), el = clubeBase(ele.clube), [c2, r2] = coresRival(eu, el), eles = p.eles - (suspense ? 1 : 0), lados = [[eu, p.nos], [el, eles]] as const;
  const time = elencoDe(s.clube), colega = (n: number) => nomeJogador(time[n % Math.min(5, time.length)]!), [a, b] = O.taticasDoTempo(), v = a && b ? vence(a, b) : 0;
  const linhas = suspense ? p.linhas.filter((x) => x !== p.linhas.findLast((q) => q.gol)) : p.linhas;
  return <div className="partida amistoso">
    <header><div className="placar-tv"><Escudo id={eu.id} tam={34} /><b>{eu.sigla}</b><strong key={`a${p.nos}`}>{p.nos}</strong><i>{p.min}'</i><strong key={`b${eles}`} className={eles > chegou.current ? 'vira' : ''}>{eles}</strong><b>{el.sigla}</b><Escudo id={el.id} tam={34} /></div>
      <p className="nomes-online"><b>{s.nome}<i>{eu.forca}</i></b><b><i>{el.forca}</i>{ele.nome}</b></p></header>
    <div className="campo"><Campinho p={p} sit={sit} c1={eu.c1} r1={eu.c2} c2={c2} r2={r2} pele={O.PELE} cabelo="#1d1712" rapido={false} calmo={calmo} eco={eco} />
      {!!tv && <GolNaTv lados={lados} de={el} nosso={false} quem={craque(ele.clube)} />}
      {l && !parado && (minha ? <div className="sua-vez" role="status">É com você!</div> : <div className="vez-dele" role="status"><b>{ele.nome}</b> está com a bola…</div>)}</div>
    <ol className="narracao" aria-live="polite">{linhas.slice(-14).reverse().map((x, i) => <li key={linhas.length - i} className={`${x.quem} ${x.gol ? 'gol-linha' : ''}`}><i>{x.min}'</i>{textoLinha(x.tipo, x.texto, { eu: craque(s.clube), nos: eu.nome, eles: el.nome, colega: colega(x.min), rival: craque(ele.clube), time: x.quem === 'nos' ? eu.nome : el.nome, nome: x.quem === 'eles' ? craque(ele.clube) : colega(x.min + 1) })}</li>)}</ol>
    <footer>{a && b && <p className="taticas-agora"><span>Você: <b>{NOME_TATICA[a]}</b></span><span>{ele.nome}: <b>{NOME_TATICA[b]}</b></span>{v !== 0 && <em>{v > 0 ? 'Seus lances vêm um pouco mais limpos' : `Os lances de ${ele.nome} vêm um pouco mais limpos`}</em>}</p>}
      <button className="texto" onClick={() => setSaindo(true)}>Sair da partida</button></footer>
    <Queda saindo={saindo} ficar={() => setSaindo(false)} />
  </div>;
}

/** No alto do campo 3D, durante o meu lance. */
export function PlacarAmistoso() {
  const s = O.useOnline(), c = useCena(), agora = useAgora(), fase = L.useLoja((l) => l.fase);
  if (!s.ele) return null;
  const p = partidaDe(c), falta = Math.max(0, Math.ceil((s.prazo - agora) / 1000));
  return <div className="chapa lance"><span>{clubeBase(s.clube).sigla}</span><b>{p.nos}</b><b>{p.eles}</b><span>{clubeBase(s.ele.clube).sigla}</span><i>{p.min}'</i>{(fase === 'mira' || fase === 'entrada') && falta <= T.amistoso.jogar - 10 && <em className="conta" aria-label={`${falta} segundos`}><Icone nome="apito" />{falta}</em>}</div>;
}

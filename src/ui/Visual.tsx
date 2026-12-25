import { useState } from 'react';
import * as K from '../core/carreira';
import { comprarAcessorio, luxo, mudarPele, mudarVisual, podeNamorar } from '../core/aparencia';
import { ACESSORIOS, BRINCOS, CABECAS, CAMISAS, COMPANHIAS, CORES_CABELO, IDADE_NAMORO, LUXOS, MANGAS, METAIS, NOMES_METAL, NOMES_OLHO, OLHOS, ORDEM_PELES, PELES, PULSOS, SOBRANCELHAS, TATUAGENS, TIPOS_BARBA, TIPOS_CORTE, type Acessorio, type Aparencia, type Luxo } from '../data/aparencia';
import { chuteira } from '../data/chuteiras';
import { Busto, Par, Pessoa } from './Avatar';
import { Desenho, ITEM } from './Bem';
import { Compra } from './Compra';
import { dinheiro } from '../data/textos';
import * as C from './carreira';
import * as L from './loja';

export const roupa = (c: K.Carreira) => ({ pele: c.pele, a: c.aparencia, usa: c.usa, clube: c.clube, chuteira: chuteira(c.calcada).cor, numero: c.dez ? 10 : C.NUMERO_NOVATO });

/** A vida do jogador em um quadro: casa, carro, companhia e o que comprou. */
export function Foto({ c }: { c: K.Carreira }) {
  const tem = (k: Luxo) => c.usa.includes(k), par = c.aparencia.companhia;
  return (
    <svg className="foto-vida" viewBox="0 0 360 250" role="img" aria-label={`Foto de ${c.nome}`}>
      <path d="M0 0H360V250H0Z" fill="#8fd0ee" />{!tem('jato') && <circle cx="318" cy="40" r="19" fill="#ffe27a" />}
      <path d="M30 40q8-12 19-5 9-10 18 1 12 0 10 9H26q-3-3 4-5zM196 66q7-9 15-4 8-7 14 2 9 0 8 7h-38q-4-2 1-5z" fill="#fff" opacity=".85" />
      {tem('jato') && <g transform="translate(246 -2) scale(1.08) rotate(-6 50 35)">{ITEM.jato}</g>}
      {tem('helicoptero') && <g transform="translate(4 2) scale(.82)">{ITEM.helicoptero}</g>}
      <path d="M0 150Q90 138 180 148T360 144V250H0Z" fill="#57b26a" />
      <g transform="translate(12 50) scale(1.1)"><Desenho tipo="casa" n={c.casa} /></g>
      <path d="M0 208Q180 196 360 206V250H0Z" fill="#c9b48a" /><path d="M0 208Q180 196 360 206" fill="none" stroke="#101a2b" strokeWidth="2" />
      <g transform={`translate(${c.carro ? 166 : 160} 116) scale(.96)`}><Desenho tipo="carro" n={c.carro} /></g>
      {par !== 'ninguem' && <g transform="translate(152 50) scale(.94)"><Par quem={par} /></g>}
      <ellipse cx="124" cy="240" rx="40" ry="5" fill="#101a2b" opacity=".25" /><g transform="translate(72 36) scale(1.040)"><Pessoa {...roupa(c)} /></g>
      {tem('caramelo') && <g transform="translate(6 190) scale(.8)">{ITEM.caramelo}</g>}
    </svg>
  );
}

type Campo = Exclude<keyof Aparencia, 'cor' | 'metal' | 'olhos'>;
const GRUPOS: { nome: string; campos: [Campo, string, Record<string, string>][] }[] = [
  { nome: 'Cabelo', campos: Object.entries(TIPOS_CORTE).map(([n, v]) => ['corte', n, v]) },
  { nome: 'Rosto', campos: [['sobrancelha', 'Sobrancelha', SOBRANCELHAS], ...Object.entries(TIPOS_BARBA).map(([n, v]) => ['barba', `Barba ${n.toLowerCase()}`, v] as [Campo, string, Record<string, string>])] },
  { nome: 'Acessórios', campos: [['cabeca', 'Na cabeça', CABECAS], ['brinco', 'Brinco', BRINCOS], ['pulso', 'Nas mãos', PULSOS], ['tatuagem', 'Tatuagem', TATUAGENS]] },
  { nome: 'Uniforme', campos: [['camisa', 'Camisa', CAMISAS], ['manga', 'Manga', MANGAS]] },
  { nome: 'Vida', campos: [['companhia', 'Companhia', COMPANHIAS]] },
];
const JANELA: Partial<Record<Campo, string>> = { barba: '24 14 52 76', brinco: '14 22 44 44', pulso: '4 88 92 42', sobrancelha: '28 16 44 44', tatuagem: '6 46 88 112', camisa: '8 52 84 100', manga: '8 52 84 100' };
const acessorio = (v: string): Acessorio | null => (Object.hasOwn(ACESSORIOS, v) ? (v as Acessorio) : null);

export function Visual() {
  const c = L.useLoja((s) => s.salvo.carreira)!, [g, setG] = useState(0), [quer, setQuer] = useState<{ k: Acessorio; nome: string; m: Partial<Aparencia> } | null>(null);
  const q = GRUPOS[g]!, a = c.aparencia, r = roupa(c), mudar = (m: Partial<Aparencia>) => C.viver((x) => mudarVisual(x, m), '');
  const inteiro = q.nome === 'Uniforme' || q.nome === 'Acessórios';
  return (
    <>
      <div className={`provador ${inteiro ? 'inteiro' : ''}`}>{q.nome === 'Vida' ? <Foto c={c} /> : inteiro ? <svg viewBox="-10 -14 120 216" aria-hidden="true"><Pessoa {...r} /></svg> : <Busto {...r} />}</div>
      <div className="grupo cinco abas-visual">{GRUPOS.map((x, i) => <button key={x.nome} aria-pressed={i === g} onClick={() => setG(i)}><b>{x.nome}</b></button>)}</div>
      {q.nome === 'Rosto' && <section><h2>Tom de pele</h2><div className="tons">{ORDEM_PELES.map((i, n) => <button key={i} aria-pressed={c.pele === i} aria-label={`Tom ${n + 1}`} style={{ background: PELES[i] }} onClick={() => C.viver((x) => mudarPele(x, i), '')} />)}</div><h2>Cor dos olhos</h2><div className="tons">{(Object.keys(OLHOS) as (keyof typeof OLHOS)[]).map((k) => <button key={k} aria-pressed={a.olhos === k} aria-label={`Olhos: ${NOMES_OLHO[k]}`} style={{ background: OLHOS[k] }} onClick={() => mudar({ olhos: k })} />)}</div></section>}
      {q.nome === 'Cabelo' && <section><h2>Cor do cabelo e da barba</h2><div className="tons cabelos">{CORES_CABELO.map(([n, cor], i) => <button key={n} aria-pressed={a.cor === i} aria-label={n} style={{ background: cor }} onClick={() => mudar({ cor: i })} />)}</div></section>}
      {q.campos.map(([k, titulo, opcoes]) => k === 'companhia' ? <section key={titulo}><h2>{titulo}</h2><p>{c.namoro ? `${c.namoro.nome} aparece na foto com você.` : podeNamorar(c) ? 'Por enquanto, você está sozinho na foto.' : `Namoro só a partir dos ${IDADE_NAMORO} anos. Você tem ${c.idade}.`}</p><button className="secundario" onClick={() => C.irAba('vida')}>Estilo de vida e namoro</button></section>
        : <section key={titulo}><h2>{titulo}</h2><div className="vitrine">{Object.entries(opcoes).map(([v, n]) => {
          const ac = acessorio(v), falta = ac && !c.acessorios.includes(ac) ? ac : null, m = { [k]: v } as Partial<Aparencia>;
          return <button key={v} aria-pressed={a[k] === v} aria-label={falta ? `${n}, ${dinheiro(ACESSORIOS[falta])}` : n} onClick={() => (falta ? setQuer({ k: falta, nome: n, m }) : mudar(m))}>
            <svg viewBox={titulo === 'Longo' || titulo === 'Afro' ? '12 -12 76 90' : JANELA[k] ?? '19 -11 62 74'} aria-hidden="true"><Pessoa {...r} usa={[]} a={{ ...a, ...(k === 'cabeca' || k === 'brinco' ? { corte: a.corte } : { cabeca: 'nada' }), ...m }} /></svg><span>{n}</span>{falta && <em>{dinheiro(ACESSORIOS[falta])}</em>}</button>; })}</div>{k === 'brinco' && a.brinco !== 'sem' && <><h2>Cor do brinco</h2><div className="tons cabelos">{(Object.keys(METAIS) as (keyof typeof METAIS)[]).map((v) => <button key={v} aria-pressed={a.metal === v} aria-label={NOMES_METAL[v]} style={{ background: METAIS[v] }} onClick={() => mudar({ metal: v })} />)}</div></>}</section>)}
      {q.nome === 'Vida' && <section><h2>O que aparece na foto</h2>{c.luxos.length ? <div className="paises">{c.luxos.map((k) => <button key={k} aria-pressed={c.usa.includes(k)} onClick={() => C.viver((x) => luxo(x, k), '')}>{LUXOS[k].nome}</button>)}</div> : <><p>Você ainda não tem itens de luxo.</p><button className="secundario" onClick={() => C.irAba('loja')}>Ver a loja</button></>}</section>}
      <p>{q.nome === 'Vida' ? 'Casa e carro em uso aparecem sozinhos.' : q.nome === 'Acessórios' ? `Você tem ${dinheiro(c.dinheiro)}. Comprou uma vez, é seu para sempre.` : 'Aparece na foto e também em campo.'}</p>
      <button className="secundario" onClick={() => C.irAba('vida')}>Voltar para a sua vida</button>
      {quer && <Compra nome={quer.nome} preco={ACESSORIOS[quer.k]} saldo={c.dinheiro} foto={<svg className="prova" viewBox="4 -14 92 150" aria-hidden="true"><Pessoa {...r} a={{ ...a, ...quer.m }} /></svg>} linhas={['Só muda o visual: não mexe na habilidade.', 'É seu para sempre.']} pronto="já está com você." comprar={() => C.viver((x) => comprarAcessorio(x, quer.k, quer.m), '')} fechar={() => setQuer(null)} />}
    </>
  );
}

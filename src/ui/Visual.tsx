import { useState } from 'react';
import * as K from '../core/carreira';
import { luxo, mudarVisual, podeNamorar } from '../core/aparencia';
import { BARBAS, BRINCOS, CABECAS, CAMISAS, COMPANHIAS, CORES_CABELO, CORTES, IDADE_NAMORO, LUXOS, MANGAS, type Aparencia, type Luxo } from '../data/aparencia';
import { chuteira } from '../data/chuteiras';
import { Busto, Par, Pessoa } from './Avatar';
import { Desenho, ITEM } from './Bem';
import * as C from './carreira';
import * as L from './loja';

const roupa = (c: K.Carreira) => ({ pele: c.pele, a: c.aparencia, usa: c.usa, clube: c.clube, chuteira: chuteira(c.calcada).cor, numero: c.dez ? 10 : C.NUMERO_NOVATO });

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

type Campo = Exclude<keyof Aparencia, 'cor'>;
const GRUPOS: { nome: string; campos: [Campo, string, Record<string, string>][] }[] = [
  { nome: 'Cabelo', campos: [['corte', 'Corte', CORTES]] },
  { nome: 'Rosto', campos: [['barba', 'Barba', BARBAS], ['brinco', 'Brinco', BRINCOS], ['cabeca', 'Na cabeça', CABECAS]] },
  { nome: 'Uniforme', campos: [['camisa', 'Camisa', CAMISAS], ['manga', 'Manga', MANGAS]] },
  { nome: 'Vida', campos: [['companhia', 'Companhia', COMPANHIAS]] },
];
export function Visual() {
  const c = L.useLoja((s) => s.salvo.carreira)!, [g, setG] = useState(0), q = GRUPOS[g]!, a = c.aparencia, mudar = (m: Partial<Aparencia>) => C.viver((x) => mudarVisual(x, m), '');
  return (
    <>
      <div className={`provador ${q.nome === 'Uniforme' ? 'inteiro' : ''}`}>{q.nome === 'Vida' ? <Foto c={c} /> : q.nome === 'Uniforme' ? <svg viewBox="-10 -10 120 212" aria-hidden="true"><Pessoa {...roupa(c)} /></svg> : <Busto {...roupa(c)} />}</div>
      <div className="grupo quatro">{GRUPOS.map((x, i) => <button key={x.nome} aria-pressed={i === g} onClick={() => setG(i)}><b>{x.nome}</b></button>)}</div>
      {q.campos.map(([k, titulo, opcoes]) => k === 'companhia' && !podeNamorar(c) ? <section key={k}><h2>{titulo}</h2><p>Namoro só a partir dos {IDADE_NAMORO} anos. Você tem {c.idade}.</p></section>
        : <section key={k}><h2>{titulo}</h2><div className="paises">{Object.entries(opcoes).map(([v, n]) => <button key={v} aria-pressed={a[k] === v} onClick={() => mudar({ [k]: v })}>{n}</button>)}</div></section>)}
      {q.nome === 'Cabelo' && <section><h2>Cor do cabelo e da barba</h2><div className="tons cabelos">{CORES_CABELO.map(([n, cor], i) => <button key={n} aria-pressed={a.cor === i} aria-label={n} style={{ background: cor }} onClick={() => mudar({ cor: i })} />)}</div></section>}
      {q.nome === 'Vida' && <section><h2>O que aparece na foto</h2>{c.luxos.length ? <div className="paises">{c.luxos.map((k) => <button key={k} aria-pressed={c.usa.includes(k)} onClick={() => C.viver((x) => luxo(x, k), '')}>{LUXOS[k].nome}</button>)}</div> : <><p>Você ainda não tem itens de luxo.</p><button className="secundario" onClick={() => C.irAba('loja')}>Ver a loja</button></>}</section>}
      <p>{q.nome === 'Vida' ? 'Casa e carro em uso aparecem sozinhos.' : 'Aparece na foto e também em campo.'}</p>
      <button className="secundario" onClick={() => C.irAba('perfil')}>Voltar ao perfil</button>
    </>
  );
}

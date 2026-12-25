/** Seção Performance da loja: o que recupera a perna e o que faz render mais por alguns jogos. */
import { useState } from 'react';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { LIMITE, desacostuma, rendeAgora, contratar, faltaPara, itemDe, somaDo, travaItem } from '../core/desempenho';
import { PERFORMANCE, type Performance } from '../data/desempenho';
import { REMEDIOS, type Remedio } from '../data/vida';
import { NOME_ATRIBUTO, dinheiro } from '../data/textos';
import { Barra } from './Barras';
import { Compra } from './Compra';
import { Icone } from './Icone';
import * as C from './carreira';
import * as L from './loja';

const jogos = (n: number) => `${n} ${n === 1 ? 'jogo' : 'jogos'}`;
const efeito = (q: Performance, k = 1): string[] => [...(q.todos ? [`+${Math.round(q.todos * k)} em tudo`] : []), ...Object.entries(q.bonus ?? {}).map(([k, v]) => `${NOME_ATRIBUTO[k as K.Atributo]} +${v}`), ...(q.energia ? [`Energia +${q.energia}`] : [])];
/** Quanto o item soma na média dos sete atributos. */
const noOverall = (q: Performance, k = 1) => Math.round(k * Object.values(somaDo(q)).reduce((a, b) => a + b, 0) / K.ATRIBUTOS.length);

export function Remedios({ c }: { c: K.Carreira }) {
  return <div className="remedios">{(Object.keys(REMEDIOS) as Remedio[]).map((id) => { const r = REMEDIOS[id], usado = c.semana.remedios.includes(id); return (
    <button key={id} disabled={usado || c.dinheiro < r.preco || V.descansado(c) >= 100} onClick={() => C.viver((x) => V.tomar(x, id), `${r.nome}: corpo novo.`)}><Icone nome={id === 'isotonico' ? 'garrafa' : 'cruz'} /><span><b>{r.nome}</b><small>{usado ? 'Já usou' : V.descansado(c) >= 100 ? 'Energia cheia' : `+${r.energia}%, ${dinheiro(r.preco)}`}</small></span></button>); })}</div>;
}

/** Na tela do próximo jogo: o que está valendo, ou o atalho para a loja. */
export function EfeitosAtivos({ c }: { c: K.Carreira }) {
  const l = c.efeitos ?? [];
  return <button className="botao-semana" onClick={() => C.irAba('loja', 'performance')}><Icone nome="fogo" /><span><b>{l.length ? `Você rende +${K.maisOverall(c)} neste jogo` : 'Performance'}</b>{l.length ? l.map((e) => `${itemDe(e.id)!.nome}: ${jogos(e.jogos)}`).join(', ') : 'Itens para render mais no jogo'}</span></button>;
}

export function Desempenho() {
  const c = L.useLoja((s) => s.salvo.carreira)!, [quer, setQuer] = useState<Performance | null>(null), ativos = c.efeitos ?? [], corpo = rendeAgora(c, 'suica');
  return (
    <>
      <p className="explica">Seu overall é <b>{K.media(c.ficha)}</b>. Em campo você rende <b>+{Math.max(0, K.maisOverall(c))}</b>, contando a chuteira.</p>
      <section><h2>Recuperar a perna</h2><Barra v={K.energiaHoje(c)} baixo={V.VIDA.bancoEnergia} rotulo="Energia para o próximo jogo" /><Remedios c={c} /></section>
      <section><h2>Render mais</h2>
        <p>Valem só nos jogos em que você entra em campo. No máximo {LIMITE} ao mesmo tempo.</p>
        {corpo < 1 && <p className="recado">Seu corpo acostumou: as preparações que somam em tudo rendem {Math.round(corpo * 100)}% agora. Melhora em {jogos(desacostuma(c))} sem contratar outra. Guarde para a hora da decisão.</p>}
        <ul className="performance">{PERFORMANCE.map((q) => {
          const t = travaItem(c, q.id), a = ativos.find((e) => e.id === q.id), f = faltaPara(c, q.id), k = a ? a.rende ?? 1 : rendeAgora(c, q.id);
          return (
            <li key={q.id} className={a ? 'usa' : ''}><strong>+{noOverall(q, k)}<small>overall</small></strong>
              <div><b>{q.nome}</b><small>{q.frase}</small><p><em>{jogos(q.jogos)}</em>{efeito(q, k).map((x) => <em key={x} className="mais">{x}</em>)}</p></div>
              <button disabled={!!t} onClick={() => setQuer(q)}>{a ? `Faltam ${a.jogos}` : t === 'espera' ? `Volta em ${jogos(f)}` : t === 'limite' ? `Já tem ${LIMITE}` : dinheiro(q.preco)}</button></li>);
        })}</ul></section>
      {quer && <Compra nome={quer.nome} preco={quer.preco} saldo={c.dinheiro} foto={<span className="foto"><Icone nome="fogo" /></span>} linhas={[efeito(quer, rendeAgora(c, quer.id)).join(', '), `Vale por ${jogos(quer.jogos)}. Dá para repetir ${jogos(quer.espera)} depois da compra.`]} pronto="já está valendo." comprar={() => C.viver((x) => contratar(x, quer.id), '')} fechar={() => setQuer(null)} />}
    </>
  );
}

/** Janela de transferências: a tela entre uma temporada e outra. */
import { useState } from 'react';
import * as K from '../core/carreira';
import * as J from '../core/janela';
import { classificar } from '../core/liga';
import { interesse } from '../core/jornada';
import { PAISES, divisao, paisDe, type Pais } from '../data/europa';
import { clubeBase } from '../data/clubes';
import { dinheiro } from '../data/textos';
import { Ensina } from './Metas';
import { Escudo } from './Escudo';
import { Paises } from './Paises';
import * as C from './carreira';
import * as L from './loja';

const DISSE = { sim: 'Eles toparam pagar mais!', nao: 'Eles mantiveram a oferta.', saiu: 'Eles desistiram do negócio.' } as const;
const onde = (c: K.Carreira, id: string) => { const p = paisDe(id); return `${divisao(p, K.acharClube(c, id)!.div)}${p !== K.meuPais(c) ? `, ${PAISES[p].nome}` : ''}`; };

export function Janela() {
  const c = L.useLoja((s) => s.salvo.carreira)!, j = c.janela, [aba, setAba] = useState<'ofertas' | 'procurar'>('ofertas'), [recado, setRecado] = useState(''), [conf, setConf] = useState(''), [sair, setSair] = useState(false);
  if (!j) return null;
  const eu = clubeBase(c.clube), mais = j.renova > c.salario;
  return (
    <div className="folha janela">
      <header><small>Fim de temporada</small><h1>Janela de transferências</h1><p>Fique, negocie ou mude de clube. Nada fecha antes de você assinar.</p></header>
      <section className="oferta fica"><div><Escudo id={c.clube} tam={48} /><p><small>Seu clube quer renovar</small><b>{eu.nome}</b>{onde(c, c.clube)}</p></div>
        <p>{dinheiro(j.renova)} por jogo{mais && <em className="mais">{dinheiro(j.renova - c.salario)} a mais</em>}</p>
        <div className="grupo"><button disabled={j.pediuMais} onClick={() => setRecado(C.pedirMais() === 'sim' ? 'O presidente subiu a oferta de renovação.' : 'O presidente não mexeu na oferta. O técnico achou ruim.')}><b>{j.pediuMais ? 'Já pediu' : 'Pedir mais'}</b></button><button aria-pressed onClick={C.renovar}><b>Renovar</b></button></div></section>
      <p className="recado" role="status">{recado || (c.propostas.length ? `${c.propostas.length === 1 ? 'Um clube quer' : `${c.propostas.length} clubes querem`} você.` : 'Ninguém bateu à porta ainda. Procure um clube.')}</p>
      <div className="grupo"><button aria-pressed={aba === 'ofertas'} onClick={() => setAba('ofertas')}><b>Propostas ({c.propostas.length})</b></button><button aria-pressed={aba === 'procurar'} onClick={() => setAba('procurar')}><b>Procurar clube</b></button></div>
      {aba === 'procurar' ? <Procurar c={c} j={j} avisar={(sim, nome) => { setRecado(sim ? `${nome}: proposta na mesa.` : `${nome}: não desta vez.`); if (sim) setAba('ofertas'); }} /> : c.propostas.length === 0 ? <p className="vazio">Sem propostas por enquanto. Em "Procurar clube" você fala com até {J.JANELA.pedidos} deles.</p>
        : c.propostas.map((p, i) => { const b = clubeBase(p.clube), d = p.salario - c.salario, ja = j.negociou.includes(p.clube); return (
          <section className="oferta" key={p.clube}><div><Escudo id={p.clube} tam={48} /><p><small>{p.pedida ? 'Aceitou conversar' : 'Proposta'}</small><b>{b.nome}</b>{onde(c, p.clube)}, {p.reserva ? 'para brigar por posição' : 'como titular'}</p></div>
            <p>{dinheiro(p.salario)} por jogo{d !== 0 && <em className={d > 0 ? 'mais' : 'menos'}>{dinheiro(Math.abs(d))} a {d > 0 ? 'mais' : 'menos'}</em>}</p>
            {!!p.luvas && <p>Luvas na assinatura: <b>{dinheiro(p.luvas)}</b></p>}<Ensina c={c} id={p.clube} />
            {conf === p.clube ? <><p>Técnico, elenco e torcida começam do zero lá.</p><div className="grupo"><button onClick={() => setConf('')}><b>Voltar</b></button><button aria-pressed onClick={() => C.assinarCom(i)}><b>Assinar</b></button></div></>
              : <div className="grupo"><button disabled={ja} onClick={() => setRecado(`${b.nome}: ${DISSE[C.negociar(i)]}`)}><b>{ja ? 'Já negociou' : 'Pedir mais'}</b></button><button aria-pressed onClick={() => setConf(p.clube)}><b>Aceitar</b></button></div>}</section>); })}
      <div className="fim-folha">{sair ? <><p>Seu contrato segue como está, {dinheiro(c.salario)} por jogo, e as propostas acabam.</p><div className="grupo"><button onClick={() => setSair(false)}><b>Voltar</b></button><button aria-pressed onClick={C.sairDaJanela}><b>Fechar janela</b></button></div></> : <button className="texto" onClick={() => setSair(true)}>Seguir sem assinar nada</button>}</div>
    </div>
  );
}

function Procurar({ c, j, avisar }: { c: K.Carreira; j: J.Janela; avisar: (sim: boolean, nome: string) => void }) {
  const [pais, setPais] = useState<Pais>(K.meuPais(c)), cs = pais === K.meuPais(c) ? c.clubes : c.fora[pais]!;
  // Só quem ouviria você, do mais forte para o mais fraco.
  const l = (['A', 'B', 'C'] as const).flatMap((d) => classificar(cs, d)).filter((k) => k.id !== c.clube && ['titular', 'reserva'].includes(interesse(c, k).tipo)).sort((a, b) => b.forca - a.forca).slice(0, 12);
  return (
    <><p>{j.pedidos ? `Você ainda pode falar com ${j.pedidos} ${j.pedidos === 1 ? 'clube' : 'clubes'}. A resposta sai na hora.` : 'Você já falou com todos os clubes que podia nesta janela.'}</p>
      <Paises valor={pais} mudar={setPais} />
      {l.length === 0 && <p className="vazio">Nenhum clube daqui ouviria você ainda. Tente outro país.</p>}
      <ul className="procura">{l.map((k) => { const r = j.respostas.find((x) => x.clube === k.id), tem = c.propostas.some((p) => p.clube === k.id), nome = clubeBase(k.id).nome; return (
        <li key={k.id}><Escudo id={k.id} tam={30} /><span><b>{nome}</b><small>{interesse(c, k).tipo === 'titular' ? 'Aceita você como titular' : 'Pode aceitar, na reserva'}</small></span>
          <button disabled={!J.podeProcurar(c, k.id)} onClick={() => { C.procurar(k.id); avisar(!!C.atual()!.janela?.respostas.at(-1)?.sim, nome); }}>{tem ? 'Na mesa' : r ? 'Disse não' : 'Procurar'}</button></li>); })}</ul></>
  );
}

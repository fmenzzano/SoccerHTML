import { useState } from 'react';
import { CLUBES, DIVISAO_INICIAL, clubeBase, type ClubeBase } from '../data/clubes';
import { CLUBES_EUROPA, LISTA_PAISES, PAISES, divisao, paisDe, type Pais } from '../data/europa';
import { Escudo } from './Escudo';
import { Paises } from './Paises';

const doPais = (p: Pais): ClubeBase[] => (p === 'BR' ? CLUBES : CLUBES_EUROPA[p]);
const divDe = (id: string): string => DIVISAO_INICIAL[id] ?? CLUBES_EUROPA[paisDe(id) as 'ING'].find((c) => c.id === id)!.div;

/** Escolha de time por país e divisão, como no mercado. `serve` tira os times que não valem agora. */
export function Times({ valor, escolher, serve = () => true, aviso }: { valor: string; escolher: (id: string) => void; serve?: (c: ClubeBase) => boolean; aviso?: string }) {
  const comecar = (p: Pais, d?: string) => { const l = doPais(p).filter(serve); return d && l.some((c) => divDe(c.id) === d) ? d : l[0] ? divDe(l[0].id) : d ?? 'A'; };
  const primeiro = doPais(paisDe(valor)).some(serve) ? paisDe(valor) : LISTA_PAISES.find((p) => doPais(p).some(serve)) ?? 'BR';
  const [pais, setPais] = useState<Pais>(primeiro), [div, setDiv] = useState(() => comecar(primeiro, divDe(valor)));
  const lista = doPais(pais).filter((c) => divDe(c.id) === div && serve(c)).sort((a, b) => b.forca - a.forca);
  return <div className="times">
    {aviso && <p className="recado-pedido">{aviso}</p>}
    <Paises valor={pais} mudar={(p) => { setPais(p); setDiv(comecar(p, div)); }} />
    <div className={`grupo ${pais === 'BR' ? 'tres' : ''}`}>{Object.keys(PAISES[pais].ligas).map((d) => <button type="button" key={d} aria-pressed={d === div} onClick={() => setDiv(d)}><b>{divisao(pais, d)}</b></button>)}</div>
    {lista.length ? <ul className="mercado">{lista.map((c) => <li key={c.id} className={c.id === valor ? 'meu' : ''}><button type="button" aria-pressed={c.id === valor} onClick={() => escolher(c.id)}><Escudo id={c.id} tam={30} /><span><b>{c.nome}</b><small>{c.cidade}</small></span><em>{c.forca}</em></button></li>)}</ul>
      : <p>Nenhum time dessa divisão tem força parecida. Veja outra divisão ou país.</p>}
  </div>;
}

export function TimeEscolhido({ id, trocar }: { id: string; trocar: (() => void) | null }) {
  const c = clubeBase(id), p = paisDe(id);
  return <section className="time-escolhido linha-clube"><Escudo id={id} tam={44} /><span><b>{c.nome}</b>{divisao(p, divDe(id))}, força {c.forca}</span>{trocar && <button className="secundario" onClick={trocar}>Trocar</button>}</section>;
}

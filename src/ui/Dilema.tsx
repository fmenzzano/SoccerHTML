import { useEffect, useRef, useState } from 'react';
import { APARENCIA, type Aparencia } from '../data/aparencia';
import type { QuemDilema } from '../data/dilemas';
import { clubeBase } from '../data/clubes';
import { chuteira } from '../data/chuteiras';
import { dinheiro } from '../data/textos';
import { dilemaDe, saidaDe, type Mudou } from '../core/dilemas';
import { som } from '../audio/som';
import { Pessoa } from './Avatar';
import * as C from './carreira';
import * as L from './loja';

const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
/** Quem procura você: aparência, pele e roupa. Colega e técnico vestem o clube. */
const QUEM: Record<QuemDilema, { a: Partial<Aparencia>; pele: number; roupa?: string; rotulo: string }> = {
  amigos: { a: { cor: 0, cabeca: 'bandana' }, pele: 3, roupa: '#ff5a36', rotulo: 'Seus amigos' },
  torcida: { a: { cor: 1 }, pele: 1, rotulo: 'A torcida' },
  tecnico: { a: { cor: 0, barba: 'cheia' }, pele: 1, roupa: '#3a4152', rotulo: 'No clube' },
  imprensa: { a: { cor: 1 }, pele: 0, roupa: '#8d5bd1', rotulo: 'Fora do clube' },
  elenco: { a: { cor: 0 }, pele: 4, rotulo: 'No vestiário' },
  familia: { a: { cor: 0 }, pele: 2, roupa: '#14b8a6', rotulo: 'Sua família' },
};
const NOMES: [keyof Mudou, string][] = [['energia', 'Energia'], ['moral', 'Técnico'], ['elenco', 'Elenco'], ['torcida', 'Torcida'], ['fama', 'Fama'], ['xp', 'Experiência'], ['dinheiro', 'Dinheiro']];

function Fundo({ quem }: { quem: QuemDilema }) {
  if (quem === 'amigos') return <><path d="M0 0H300V170H0Z" fill="#2b2f6b" /><path d="M0 128H300V170H0Z" fill="#1c4a3a" /><path d="M0 30Q75 58 150 30T300 30" fill="none" stroke="#101a2b" strokeWidth="2" />{[30, 75, 120, 180, 225, 270].map((x, i) => <circle key={x} cx={x} cy={i % 3 === 1 ? 50 : 42} r="5" fill={['#ffc91f', '#ff5a36', '#7fe0d2'][i % 3]} {...T} strokeWidth="1.6" />)}
    <g><path d="M126 118h48l-7 18h-34z" fill="#3a4152" {...T} /><path d="M135 136l-6 22M165 136l6 22" {...T} fill="none" /><path d="M130 114h12M148 114h14" stroke="#c4552d" strokeWidth="7" strokeLinecap="round" /><path d="M140 102q-4-7 1-13M156 102q-4-7 1-13" fill="none" stroke="#fff6e0" strokeWidth="2.4" opacity=".7" strokeLinecap="round" /></g></>;
  if (quem === 'torcida') return <><path d="M0 0H300V170H0Z" fill="#8fd0ee" /><path d="M0 34H300V128H0Z" fill="#24478a" />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i % 13) * 24 + (i > 12 ? 18 : 6)} cy={i > 12 ? 84 : 58} r="9" fill={['#ffc91f', '#fff6e0', '#ff5a36', '#7fe0d2'][(i * 7) % 4]} {...T} strokeWidth="1.6" />)}<path d="M0 104H300V170H0Z" fill="#7f8a9c" /><path d="M0 104H300M0 118H300" {...T} fill="none" /></>;
  if (quem === 'imprensa') return <><path d="M0 0H300V170H0Z" fill="#173163" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={(i % 6) * 50 + 6} y={i > 5 ? 62 : 16} width="38" height="28" rx="4" fill={i % 2 ? '#24478a' : '#fff6e0'} opacity=".8" />)}<path d="M0 134H300V170H0Z" fill="#101a2b" /></>;
  if (quem === 'familia') return <><path d="M0 0H300V170H0Z" fill="#f2c48a" /><path d="M0 134H300V170H0Z" fill="#8f5526" /><path d="M118 22h64v54h-64z" fill="#8fd0ee" {...T} /><path d="M150 22v54M118 49h64" {...T} fill="none" /><path d="M108 18h84" {...T} strokeWidth="5" /></>;
  return <><path d="M0 0H300V170H0Z" fill="#24478a" /><path d="M0 134H300V170H0Z" fill="#173163" />{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><path d={`M${i * 50 + 3} 12h44v110h-44z`} fill={i % 2 ? '#1d9f90' : '#14b8a6'} {...T} strokeWidth="1.8" /><path d={`M${i * 50 + 13} 24h24M${i * 50 + 13} 31h24`} {...T} strokeWidth="1.8" /></g>)}</>;
}

/** Aparece do nada no Início. A consequência já está gravada quando o suspense começa. */
export function Dilema() {
  const c = L.useLoja((s) => s.salvo.carreira)!, a = c.dilema!, d = dilemaDe(a.id)!, ref = useRef<HTMLDialogElement>(null), saida = saidaDe(a), [suspense, setSuspense] = useState(false), viu = !!saida && !suspense, k = clubeBase(c.clube), q = QUEM[d.quem];
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  useEffect(() => {
    if (!suspense) return;
    const t = setTimeout(() => { setSuspense(false); if (saidaDe(C.atual()!.dilema!)?.bom) som.ponto(4); else som.uuh(); }, 1300);
    return () => clearTimeout(t);
  }, [suspense]);
  const m = a.mudou ?? {}, nada = !Object.keys(m).length;
  return (
    // Fechar sem escolher não vale: a janela volta.
    <dialog ref={ref} className="compra reuniao dilema" aria-labelledby="dilema-titulo" onCancel={(e) => e.preventDefault()} onClose={() => { if (saidaDe(C.atual()?.dilema ?? { id: '' })) C.fimDilema(); else ref.current?.showModal(); }}>
      <svg viewBox="0 0 300 150" aria-hidden="true"><Fundo quem={d.quem} />
        <g transform="translate(22 28)"><Pessoa pele={c.pele} a={c.aparencia} usa={c.usa} passeio={k.c1} chuteira={chuteira(c.calcada).cor} /></g>
        <g transform="translate(278 28) scale(-1 1)"><Pessoa pele={q.pele} a={{ ...APARENCIA, ...q.a }} passeio={q.roupa ?? k.c1} /></g>
        {suspense && <g className="balao pensa"><path d="M116 24q0-14 14-14h40q14 0 14 14v6q0 14-14 14h-40q-14 0-14-14z" fill="#fff6e0" {...T} />{[134, 150, 166].map((x, i) => <circle key={x} cx={x} cy="27" r="4.4" fill="#101a2b" style={{ animationDelay: `${i * 160}ms` }} />)}</g>}
      </svg>
      <div aria-live="polite"><small>{q.rotulo}</small><h2 id="dilema-titulo">{d.titulo}</h2>
        {viu ? <><p>{saida.texto}</p>
          <ul className="efeitos">{m.fora && <li className="ruim">{m.fora === 1 ? 'Fora do próximo jogo' : `Fora de ${m.fora} jogos`}</li>}
            {NOMES.filter(([x]) => m[x]).map(([x, nome]) => { const v = m[x]!; return <li key={x} className={v > 0 ? 'bom' : 'ruim'}>{nome} <b>{v > 0 ? '+' : '−'}{x === 'dinheiro' ? dinheiro(Math.abs(v)) : Math.abs(v)}</b></li>; })}{nada && <li>Nada mudou</li>}</ul></>
          : <p>{suspense ? d.opcoes[a.opcao!]!.texto + '…' : d.fala}</p>}</div>
      {viu ? <button className="principal" onClick={() => ref.current?.close()}>Seguir</button> : suspense ? null : <div className="escolhas">{d.opcoes.map((o, i) => <button key={o.texto} onClick={() => { C.decidir(i); setSuspense(true); }}><b>{o.texto}</b>{o.dica && <small>{o.dica}</small>}</button>)}</div>}
    </dialog>
  );
}

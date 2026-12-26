import { useEffect, useRef, useState } from 'react';
import { dinheiro } from '../data/textos';
import { clubeBase } from '../data/clubes';
import { chuteira } from '../data/chuteiras';
import { Pessoa } from './Avatar';
import { Conta } from './Barras';
import { Arte } from './Camisa';
import { som } from '../audio/som';
import * as C from './carreira';
import * as L from './loja';

const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Pedido de aumento: você na frente do presidente, o suspense e o carimbo. O resultado já está gravado antes. */
export function Reuniao() {
  const r = C.useCarreira((s) => s.reuniao)!, c = L.useLoja((s) => s.salvo.carreira)!, ref = useRef<HTMLDialogElement>(null), [passo, setPasso] = useState<'fala' | 'pensa' | 'saiu'>('fala'), k = clubeBase(c.clube);
  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => {
    if (passo === 'saiu') return;
    const t = setTimeout(() => { if (passo === 'fala') { setPasso('pensa'); return; } setPasso('saiu'); som.corpo(); if (r.sim) som.gol(); else som.uuh(); }, passo === 'fala' ? 1400 : 1700);
    return () => clearTimeout(t);
  }, [passo, r]);
  const saiu = passo === 'saiu';
  return (
    <dialog ref={ref} className={`compra reuniao ${passo} ${!saiu ? '' : r.sim ? 'aceitou' : 'recusou'}`} aria-labelledby="reuniao-titulo" onClose={C.fimReuniao}>
      <svg viewBox="0 0 300 190" aria-hidden="true">
        <path d="M0 0H300V190H0Z" fill="#24478a" /><path d="M0 142H300V190H0Z" fill="#173163" /><path d="M96 18h66v56H96z" fill="#8fd0ee" {...T} /><path d="M129 18v56M96 46h66" fill="none" {...T} />
        <clipPath id="reuniao-escudo"><path d="M182 20h34v26q0 14-17 21-17-7-17-21z" /></clipPath><g clipPath="url(#reuniao-escudo)"><g transform="translate(179 18) scale(.34)"><Arte c={k} />{k.arte === 'liso' && <circle cx="59" cy="70" r="27" fill={k.c2} />}</g></g><path d="M182 20h34v26q0 14-17 21-17-7-17-21z" fill="none" {...T} />
        {/* presidente */}
        <g className="chefe"><path d="M200 146V104q2-18 26-20h14q24 2 26 20v42z" fill="#3a4152" {...T} /><path d="M222 84l11 26 11-26z" fill="#fff6e0" {...T} /><path d="M230 90h6l3 22-6 7-6-7z" fill="#d92b2b" {...T} strokeWidth="1.6" />
          <g className="cabeca-chefe"><path d="M213 58q0-22 20-22t20 22v8q0 19-20 20-20-1-20-20z" fill="#e8b48a" {...T} /><path d="M212 62q-4-10 1-16 3 6 2 16zM254 62q4-10-1-16-3 6-2 16z" fill="#d9dde4" {...T} strokeWidth="1.6" /><circle cx="225" cy="60" r="2.3" fill="#101a2b" /><circle cx="241" cy="60" r="2.3" fill="#101a2b" /><path d="M223 71q10-7 20 0-10 3-20 0z" fill="#d9dde4" {...T} strokeWidth="1.4" />
            <path className="boca" d={!saiu ? 'M229 78h8' : r.sim ? 'M227 76q6 6 12 0' : 'M228 80q5-5 10 0'} fill="none" {...T} strokeWidth="1.8" /><path d={saiu && !r.sim ? 'M220 53l8 3M246 53l-8 3' : 'M220 54q5-3 9 0M237 54q4-3 9 0'} fill="none" {...T} strokeWidth="2" /></g></g>
        <g className="eu-reuniao" transform="translate(18 42) scale(.92)"><Pessoa pele={c.pele} a={c.aparencia} usa={c.usa} passeio={k.c1} chuteira={chuteira(c.calcada).cor} /></g>
        <path d="M108 136H300V150H108Z" fill="#b9743a" {...T} /><path d="M118 150H290V190H118Z" fill="#8f5526" {...T} />
        <g className="contrato"><path d="M136 126l46-4 6 14h-56z" fill="#fff" {...T} /><path d="M142 129l30-2M141 132.500l38-2" fill="none" stroke="#7f8a9c" strokeWidth="1.8" /></g>
        {passo === 'fala' && <g className="balao"><path d="M92 74q0-13 13-13h52q13 0 13 13v14q0 13-13 13h-47l-16 11 3-14q-5-3-5-10z" fill="#fff6e0" {...T} /><text x="131" y="86" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#101a2b">Mereço mais!</text></g>}
        {passo === 'pensa' && <g className="balao pensa"><path d="M136 60q0-14 14-14h34q14 0 14 14v6q0 14-14 14h-34q-14 0-14-14z" fill="#fff6e0" {...T} />{[153, 167, 181].map((x, i) => <circle key={x} cx={x} cy="63" r="4.4" fill="#101a2b" style={{ animationDelay: `${i * 160}ms` }} />)}</g>}
        {saiu && <g className="carimbo"><g transform="translate(0 34) rotate(-7 150 98)"><path d="M56 70H244V126H56Z" fill={r.sim ? '#14b8a6' : '#d92b2b'} stroke="#fff6e0" strokeWidth="5" strokeLinejoin="round" /><text x="150" y="113" textAnchor="middle" fontSize="42" fontWeight="800" fill="#fff6e0">{r.sim ? 'ACEITO!' : 'NEGADO'}</text></g></g>}
        {saiu && r.sim && Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${14 + i * 21} -14)`}><ellipse className="moeda" rx="7" ry="7" fill="#ffc91f" {...T} style={{ animationDelay: `${(i * 137) % 700}ms` }} /></g>)}
      </svg>
      <div aria-live="polite"><h2 id="reuniao-titulo">{passo === 'fala' ? 'Você pediu aumento' : passo === 'pensa' ? 'O presidente pensa…' : r.sim ? 'Aumento aceito!' : 'Pedido negado'}</h2>
        {saiu ? r.sim ? <p className="novo-salario"><s>{dinheiro(r.de)}</s><b><Conta de={r.de} ate={r.para} espera={250} mostra={(n) => dinheiro(Math.round(n / 10) * 10)} /></b>por jogo</p> : <p>Ele quer ver mais gols e nota mais alta. O técnico não gostou da conversa. Tente de novo daqui a 6 jogos.</p> : <p>{passo === 'fala' ? `Hoje são ${dinheiro(r.de)} por jogo.` : 'Ele olha seus números da temporada.'}</p>}</div>
      {saiu ? <button className="principal" onClick={() => ref.current?.close()}>{r.sim ? 'Assinar' : 'Entendi'}</button> : <button className="texto" onClick={() => setPasso('saiu')}>Pular</button>}
    </dialog>
  );
}

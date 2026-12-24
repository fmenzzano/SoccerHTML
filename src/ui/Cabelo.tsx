import type { ReactNode } from 'react';
import type { Aparencia } from '../data/aparencia';

/** Cabelos e barbas de frente, no espaço de `Pessoa`: cabeça de x 31 a 69 e y 13 a 58. */
const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const Dois = ({ children }: { children: ReactNode }) => <>{children}<g transform="translate(100 0) scale(-1 1)">{children}</g></>;
const tom = (h: string, k: number) => `#${[1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('')}`;
interface Q { a: Aparencia; cor: string; id: string }
const Fios = ({ d, cor, l = 1.3 }: { d: string; cor: string; l?: number }) => <path d={d} fill="none" stroke={tom(cor, 0.28)} strokeWidth={l} strokeLinecap="round" />;
/** Laterais raspadas: o cabelo some até a orelha. */
const Lados = ({ cor, id }: { cor: string; id: string }) => <><linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cor} stopOpacity=".95" /><stop offset="1" stopColor={cor} stopOpacity=".12" /></linearGradient><Dois><path d="M31.2 35Q30 20 40 14.5L45 22Q37 24 34.8 28.5L34.2 35Z" fill={`url(#${id}l)`} /></Dois></>;
const CAPA = 'M30.5 34Q28 10 50 10T69.5 34L66.8 33.5Q67 26.5 62.5 23.5 50 21 37.5 23.5 33 26.5 33.2 33.5Z';
/** Corda de cabelo com gomos: dread ou trança. */
const Corda = ({ d, cor, l = 5.4 }: { d: string; cor: string; l?: number }) => <g fill="none" strokeLinecap="round"><path d={d} stroke="#101a2b" strokeWidth={l + 3.2} /><path d={d} stroke={cor} strokeWidth={l} /><path d={d} stroke={tom(cor, 0.24)} strokeWidth={l * 0.5} strokeDasharray=".8 3.6" /></g>;
const CACHOS = [[37, 18, 5], [43, 12, 5.6], [50, 9.5, 6], [57, 12, 5.6], [63, 18, 5], [40, 20.5, 4.3], [46, 17, 5], [54, 17, 5], [60, 20.5, 4.3], [50, 20, 4.6]] as const;
const BLACK = Array.from({ length: 15 }, (_, i) => { const g = Math.PI * (0.86 + (i / 14) * 1.28); return [50 + Math.cos(g) * 21.5, 23 + Math.sin(g) * 21, 6.2] as const; });
const Bolhas = ({ q, cor }: { q: readonly (readonly [number, number, number])[]; cor: string }) => <>{q.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={cor} {...T} />)}{q.map(([x, y, r]) => <circle key={`m${x}${y}`} cx={x} cy={y} r={r - 0.7} fill={cor} />)}{q.map(([x, y, r]) => <path key={`f${x}${y}`} d={`M${x - r * 0.45} ${y + r * 0.1}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.9} ${-r * 0.2}`} fill="none" stroke={tom(cor, 0.26)} strokeWidth="1.1" strokeLinecap="round" />)}</>;

export function CabeloAtras({ a, cor }: Q) {
  const esc = tom(cor, -0.28);
  switch (a.corte) {
    case 'black': return <><Bolhas q={BLACK} cor={cor} /><circle cx="50" cy="24" r="22" fill={cor} /></>;
    case 'longo': return <><path d="M29 28Q28 7 50 7T71 28Q71 46 76 62 79 71 72 73 61 70 50 70T28 73Q21 71 24 62 29 46 29 28Z" fill={esc} {...T} /><Fios cor={esc} d="M30 40Q30 56 27 67M70 40Q70 56 73 67" /></>;
    case 'mullet': return <path d="M31 28Q29 48 26 60 32 66 37 63 50 68 63 63 68 66 74 60 71 48 69 28Z" fill={esc} {...T} />;
    case 'rabo': return <><path d="M62 14Q80 12 82 32 84 52 78 68 71 62 72 48 72 32 60 24Z" fill={esc} {...T} /><Fios cor={esc} d="M71 20Q79 32 77 58" /><path d="M61 13l7 9" stroke="#d92b2b" strokeWidth="4" strokeLinecap="round" /></>;
    case 'coque': return <><circle cx="50" cy="5" r="8.6" fill={cor} {...T} /><Fios cor={cor} d="M45 5Q48 0 54 1M47 8Q53 9 55 4" /></>;
    case 'presos': return <>{['M46 12Q38 2 31-3', 'M54 12Q62 2 69-3', 'M48 11Q44-1 41-8', 'M52 11Q56-1 59-8', 'M50 11Q50-2 50-10'].map((d) => <Corda key={d} d={d} cor={cor} />)}</>;
    case 'dreads': return <Dois>{['M36 20Q27 40 30 64', 'M33 24Q22 42 24 60', 'M40 20Q34 46 36 68'].map((d) => <Corda key={d} d={d} cor={esc} />)}</Dois>;
    case 'trancas': return <Dois>{['M34 40Q31 52 32 66', 'M38 44Q36 56 37 68'].map((d) => <Corda key={d} d={d} cor={esc} l={3.6} />)}</Dois>;
    default: return null;
  }
}

export function CabeloFrente({ a, cor, id }: Q) {
  switch (a.corte) {
    case 'baixo': return <><path d={CAPA} fill={cor} {...T} /><path d="M38 17Q50 11 62 17" fill="none" stroke={tom(cor, 0.2)} strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".1 4" /></>;
    case 'degrade': return <><Lados cor={cor} id={id} /><path d="M35.5 22.5Q32 7 50 6.5T64.5 22.5Q57 20.5 50 20.5T35.5 22.5Z" fill={cor} {...T} /><Fios cor={cor} l={2} d="M41 12.5h.1M46 10h.1M52 10.5h.1M58 12h.1M44 16h.1M50 15h.1M56 16h.1" /></>;
    case 'lado': return <><Lados cor={cor} id={id} /><path d="M35 23Q30 7 48 5 66 3 68.5 20 69 26 67.5 30 66 23.5 59 22 48 21.5 42 14.5 40 20.5 35 23Z" fill={cor} {...T} /><Fios cor={cor} d="M44 12Q54 7 62 15M43.5 14Q52 19 63 19" /></>;
    case 'topete': return <><Lados cor={cor} id={id} /><path d="M35 23.5Q28 5 43 0 60-6 67 5 70 15 65 24 59 17 50 18 41 18 35 23.5Z" fill={cor} {...T} /><Fios cor={cor} d="M39 15Q38 6 48 3M45 14Q47 5 58 3M53 14Q58 8 64 11" /></>;
    case 'cascao': return <><path d={CAPA} fill={cor} opacity=".32" /><path d="M38 24Q37 12.5 50 12T62 24Q57 28.5 50 28.5T38 24Z" fill={cor} {...T} /><Fios cor={cor} l={1.8} d="M44 18h.1M50 16.5h.1M56 18h.1M47 22h.1M53 22h.1" /></>;
    case 'moicano': return <><Lados cor={cor} id={id} /><path d="M41 23.5Q36 8 41 3L43.5-1 46-5 50-8 54-5 56.5-1 59 3Q64 8 59 23.5 50 19 41 23.5Z" fill={cor} {...T} /><Fios cor={cor} d="M46 17Q44 6 48-1M50 16V-2M54 17Q56 6 52-1" /></>;
    case 'cacheado': return <><Lados cor={cor} id={id} /><Bolhas q={CACHOS} cor={cor} /></>;
    case 'black': return <><path d="M30.5 34Q28 14 50 13T69.5 34Q68 26 61 24 50 21.5 39 24 32 26 30.5 34Z" fill={cor} /><Fios cor={cor} l={1.8} d="M34 10h.1M42 5h.1M50 3h.1M58 5h.1M66 10h.1M38 14h.1M46 11h.1M54 11h.1M62 14h.1" /></>;
    case 'trancas': return <><path d={CAPA} fill={cor} {...T} /><path d="M36.5 24.5Q35 15 44 10.5M42 23Q42 15 47 10.2M50 22.5V10M58 23Q58 15 53 10.2M63.5 24.5Q65 15 56 10.5" fill="none" stroke={tom(cor, 0.34)} strokeWidth="1.2" strokeDasharray="2.2 1.2" /></>;
    case 'dreads': return <><path d={CAPA} fill={cor} {...T} /><Dois>{['M45 12Q34 18 32.5 38', 'M48 11Q39 15 37 27'].map((d) => <Corda key={d} d={d} cor={cor} l={4.6} />)}</Dois></>;
    case 'presos': return <><Lados cor={cor} id={id} /><path d="M35 23Q32 9 50 8.5T65 23Q50 19 35 23Z" fill={cor} {...T} /><path d="M44.5 10.5Q50 13 55.5 10.5" fill="none" stroke="#ffc91f" strokeWidth="3.4" strokeLinecap="round" /></>;
    case 'coque': return <><Lados cor={cor} id={id} /><path d="M34.5 24Q31 10 50 9.5T65.5 24Q50 19 34.5 24Z" fill={cor} {...T} /><Fios cor={cor} d="M39 20Q41 14 47 12M50 18.5V12M61 20Q59 14 53 12" /></>;
    case 'rabo': return <><path d={CAPA} fill={cor} {...T} /><Fios cor={cor} d="M37 20Q44 13 57 13M42 21Q50 16 61 16" /></>;
    case 'mullet': return <><path d="M30.5 36Q27 9 50 8.5T69.5 36L66 34Q66 28 61 24L57 27 53 22.5 48 27 43 23 38 27Q34 29 34 34Z" fill={cor} {...T} /><Fios cor={cor} d="M41 19Q43 13 49 12M55 19Q58 15 57 12" /></>;
    case 'longo': return <><path d="M50 12Q41 14 37 24 33 34 33 48 29 47 28 40 26 9 50 8T72 40Q71 47 67 48 67 34 63 24 59 14 50 12Z" fill={cor} {...T} /><Fios cor={cor} d="M46 11Q34 17 31 40M54 11Q66 17 69 40" /></>;
    default: return null;
  }
}

const MANDIBULA = 'M31.2 37Q33 43 38.5 43.5 44 40.5 50 41.8 56 40.5 61.5 43.5 67 43 68.8 37V41';
export function Barba({ a, cor }: Q) {
  switch (a.barba) {
    case 'rala': return <path d={`${MANDIBULA}Q68 58 50 58.5 32 58 31.2 41Z`} fill={cor} opacity=".34" />;
    case 'cavanhaque': return <path d="M41.5 45.5Q45 41 50 42.3 55 41 58.5 45.5 59.5 52 56 56 50 60.5 44 56 40.5 52 41.5 45.5Z" fill={cor} {...T} strokeWidth="1.3" />;
    case 'queixo': return <path d="M45 52.5Q50 54.5 55 52.5L54 60Q50 64 46 60Z" fill={cor} {...T} strokeWidth="1.3" />;
    case 'bigode': return <path d="M39.5 47Q44 40.5 50 43 56 40.5 60.5 47 55 47 50 45.5 45 47 39.5 47Z" fill={cor} {...T} strokeWidth="1.1" />;
    case 'fina': return <><path d="M32 37Q33 55 50 57.3 67 55 68 37" fill="none" stroke={cor} strokeWidth="2.8" strokeLinecap="round" /><path d="M43 45.5Q50 42 57 45.5" fill="none" stroke={cor} strokeWidth="1.7" strokeLinecap="round" /><path d="M47.5 53h5l-1 4h-3z" fill={cor} /></>;
    case 'cheia': return <><path d={`${MANDIBULA}Q69 60.5 50 61.5 31 60.5 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M36 49l1.5 4M41 53l1 4M50 55v3.5M59 53l-1 4M64 49l-1.5 4" /></>;
    case 'longa': return <><path d={`${MANDIBULA}Q70 60 63 68 57 76 50 77 43 76 37 68 30 60 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M37 50Q38 60 43 67M44 54Q44 65 48 72M56 54Q56 65 52 72M63 50Q62 60 57 67" /></>;
    default: return null;
  }
}

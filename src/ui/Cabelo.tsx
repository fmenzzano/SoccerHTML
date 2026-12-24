import type { ReactNode } from 'react';
import type { Aparencia } from '../data/aparencia';

/** Cabelos e barbas de frente, no espaço de `Pessoa`: cabeça de x 31 a 69 e y 13 a 58. */
const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const Dois = ({ children }: { children: ReactNode }) => <>{children}<g transform="translate(100 0) scale(-1 1)">{children}</g></>;
const tom = (h: string, k: number) => `#${[1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('')}`;
interface Q { a: Aparencia; cor: string; id: string; /** Cabelo da namorada: comprido e solto. */ ela?: boolean }
const Fios = ({ d, cor, l = 1.3 }: { d: string; cor: string; l?: number }) => <path d={d} fill="none" stroke={tom(cor, 0.28)} strokeWidth={l} strokeLinecap="round" />;
/** Laterais raspadas: o cabelo some até a orelha. */
const Lados = ({ cor, id }: { cor: string; id: string }) => <><linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cor} stopOpacity=".95" /><stop offset="1" stopColor={cor} stopOpacity=".12" /></linearGradient><Dois><path d="M31.2 35Q30 20 40 14.5L45 22Q37 24 34.8 28.5L34.2 35Z" fill={`url(#${id}l)`} /></Dois></>;
const CAPA = 'M30.5 34Q28 10 50 10T69.5 34L66.8 33.5Q67 26.5 62.5 23.5 50 21 37.5 23.5 33 26.5 33.2 33.5Z';
/** Corda de cabelo com gomos: dread ou trança. */
const Corda = ({ d, cor, l = 5.4 }: { d: string; cor: string; l?: number }) => <g fill="none" strokeLinecap="round"><path d={d} stroke="#101a2b" strokeWidth={l + 3.2} /><path d={d} stroke={cor} strokeWidth={l} /><path d={d} stroke={tom(cor, 0.24)} strokeWidth={l * 0.5} strokeDasharray=".8 3.6" /></g>;
const CACHOS = [[37, 18, 5], [43, 12, 5.6], [50, 9.5, 6], [57, 12, 5.6], [63, 18, 5], [40, 20.5, 4.3], [46, 17, 5], [54, 17, 5], [60, 20.5, 4.3], [50, 20, 4.6]] as const;
const BLACK = Array.from({ length: 15 }, (_, i) => { const g = Math.PI * (0.86 + (i / 14) * 1.28); return [50 + Math.cos(g) * 21.5, 23 + Math.sin(g) * 21, 6.2] as const; });
const Bolhas = ({ q, cor }: { q: readonly (readonly [number, number, number])[]; cor: string }) => <>{q.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={cor} {...T} />)}{q.map(([x, y, r]) => <circle key={`m${x}${y}`} cx={x} cy={y} r={r - 0.7} fill={cor} />)}{q.map(([x, y, r]) => <path key={`f${x}${y}`} d={`M${x - r * 0.45} ${y + r * 0.1}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.9} ${-r * 0.2}`} fill="none" stroke={tom(cor, 0.26)} strokeWidth="1.1" strokeLinecap="round" />)}</>;

/** Mechas que caem por cima do ombro, sem cobrir o rosto. */
const Mecha = ({ d, cor, fio }: { d: string; cor: string; fio?: string }) => <><path d={d} fill={cor} {...T} />{fio && <Fios cor={cor} d={fio} />}</>;
const LADEIRA = [[29.5, 24, 5.4], [26.5, 32, 5.8], [25, 41, 6], [25, 50, 6], [27, 59, 5.8], [32, 66, 5]] as const;

export function CabeloAtras({ a, cor, id, ela }: Q) {
  const esc = tom(cor, -0.28);
  switch (ela ? 'ela' : a.corte) {
    case 'black': return <><Bolhas q={BLACK} cor={cor} /><circle cx="50" cy="24" r="22" fill={cor} /></>;
    case 'ela': return <><path d="M29 28Q28 7 50 7T71 28Q71 46 76 62 79 71 72 73 61 70 50 70T28 73Q21 71 24 62 29 46 29 28Z" fill={esc} {...T} /><Fios cor={esc} d="M30 40Q30 56 27 67M70 40Q70 56 73 67" /></>;
    case 'longo': return <><path d="M30 26Q26 44 23 62L28.5 60.5 28 69 34.5 64.5 37.5 71 41 61H59L62.5 71 65.5 64.5 72 69 71.5 60.5 77 62Q74 44 70 26Z" fill={esc} {...T} /><Fios cor={esc} d="M29.5 42Q29 52 30 59M70.5 42Q71 52 70 59" /></>;
    case 'surfista': return <path d="M31 24Q27 40 26 50L30.5 48.5 30 56 35.5 52 38 57 41 50H59L62 57 64.5 52 70 56 69.5 48.5 74 50Q73 40 69 24Z" fill={esc} {...T} />;
    case 'tras': return <path d="M31 28Q29 44 33 51H67Q71 44 69 28Z" fill={esc} {...T} />;
    case 'liso': case 'meiopreso': return <>{a.corte === 'meiopreso' && <><circle cx="50" cy="5.5" r="7" fill={cor} {...T} /><Fios cor={cor} d="M46 5Q49 1 54 3" /></>}<path d="M30 26Q26 50 25 70L36 74 41 64H59L64 74 75 70Q74 50 70 26Z" fill={esc} {...T} /></>;
    case 'juba': return <><path d="M30 24Q22 46 30 66H70Q78 46 70 24Z" fill={esc} /><Dois><Bolhas q={LADEIRA} cor={esc} /></Dois></>;
    case 'samurai': return <><path d="M45.5 11Q40 0 47-7 53-10 56-4 58 4 54.5 11Z" fill={cor} {...T} /><Fios cor={cor} d="M49 6Q47-1 51-5M52.5 6Q53.5 0 53-3" /></>;
    case 'rasta': return <Dois>{['M36 18Q24 42 26 84', 'M33 22Q17 44 19 74', 'M41 20Q31 48 33 88', 'M34 26Q12 44 14 62'].map((d) => <Corda key={d} d={d} cor={esc} />)}</Dois>;
    case 'trancao': return <Dois>{['M34 38Q27 56 28 82', 'M38 42Q33 60 34 86'].map((d) => <Corda key={d} d={d} cor={esc} l={3.8} />)}</Dois>;
    case 'twists': return <>{[[33, 12, 27, 6], [38, 9, 34, 0], [44, 7, 42, -4], [50, 6, 50, -6], [56, 7, 58, -4], [62, 9, 66, 0], [67, 12, 73, 6]].map(([x1, y1, x2, y2]) => <Corda key={x1} d={`M${x1} ${y1! + 6}L${x2} ${y2}`} cor={esc} l={4.6} />)}</>;
    case 'mullet': return <path d="M31 28Q29 48 26 60 32 66 37 63 50 68 63 63 68 66 74 60 71 48 69 28Z" fill={esc} {...T} />;
    case 'rabo': return <><path d="M60 40Q74 40 78 54 81 68 74 80 69 74 69.5 64 69 54 60 50Z" fill={esc} {...T} /><Fios cor={esc} d="M69 46Q76 56 74 72" /><path d="M66.5 41.5l-2.5 8" stroke="#101a2b" strokeWidth="4" strokeLinecap="round" /></>;
    case 'coque': return <><circle cx="50" cy="5" r="8.6" fill={cor} {...T} /><Fios cor={cor} d="M45 5Q48 0 54 1M47 8Q53 9 55 4" /></>;
    case 'presos': return <>{['M46 12Q38 2 31-3', 'M54 12Q62 2 69-3', 'M48 11Q44-1 41-8', 'M52 11Q56-1 59-8', 'M50 11Q50-2 50-10'].map((d) => <Corda key={d} d={d} cor={cor} />)}</>;
    case 'dreads': return <Dois>{['M36 20Q27 40 30 64', 'M33 24Q22 42 24 60', 'M40 20Q34 46 36 68'].map((d) => <Corda key={d} d={d} cor={esc} />)}</Dois>;
    case 'contas': return <><CabeloAtras a={{ ...a, corte: 'trancas' }} cor={cor} id={id} /><Dois>{[['#ffc91f', 32, 66], ['#ff3b30', 32, 60], ['#fff6e0', 37, 68], ['#2f8bff', 37, 62]].map(([k, x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.7" fill={String(k)} {...T} strokeWidth="1.3" />)}</Dois></>;
    case 'trancamoicano': return <>{['M47 8Q43-2 45-9', 'M53 8Q57-2 55-9', 'M50 8V-10'].map((d) => <Corda key={d} d={d} cor={cor} l={4.6} />)}</>;
    case 'blackalto': return <Bolhas q={[[37, 8, 6], [41, -1, 6.4], [50, -4.5, 6.6], [59, -1, 6.4], [63, 8, 6]]} cor={cor} />;
    case 'trancas': return <Dois>{['M34 40Q31 52 32 66', 'M38 44Q36 56 37 68'].map((d) => <Corda key={d} d={d} cor={esc} l={3.6} />)}</Dois>;
    default: return null;
  }
}

export function CabeloFrente({ a, cor, id, ela }: Q) {
  switch (ela ? 'ela' : a.corte) {
    case 'baixo': return <><path d={CAPA} fill={cor} {...T} /><path d="M38 17Q50 11 62 17" fill="none" stroke={tom(cor, 0.2)} strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".1 4" /></>;
    case 'degrade': return <><Lados cor={cor} id={id} /><path d="M35.5 22.5Q32 7 50 6.5T64.5 22.5Q57 20.5 50 20.5T35.5 22.5Z" fill={cor} {...T} /><Fios cor={cor} l={2} d="M41 12.5h.1M46 10h.1M52 10.5h.1M58 12h.1M44 16h.1M50 15h.1M56 16h.1" /></>;
    case 'raio': return <><CabeloFrente a={{ ...a, corte: 'degrade' }} cor={cor} id={id} /><path d="M66.5 15.5l-3.200 5.200 4.300.400-3.200 5.800" fill="none" stroke="#fff6e0" strokeWidth="1.900" strokeLinejoin="round" strokeLinecap="round" /></>;
    case 'listras': return <><CabeloFrente a={{ ...a, corte: 'degrade' }} cor={cor} id={id} /><path d="M61.500 12.500L68 17.500M62.500 16.800L69 21.800M64 21.200L69.500 26" stroke="#f6dcbc" strokeWidth="1.600" strokeLinecap="round" /></>;
    case 'undercut': return <><Lados cor={cor} id={id} /><path d="M34.500 22.500Q29 4 48 .500 67-3 71 11 74 22 69.500 32 67.500 23 60.500 17.500 50 13 42 16.500 37.500 18.500 34.500 22.500Z" fill={cor} {...T} /><Fios cor={cor} d="M39 14Q46 5 60 6M45 11.500Q56 8 66 18M52 11Q62 13 68 25" /></>;
    case 'frances': return <><Lados cor={cor} id={id} /><path d="M34 27Q29 7 50 5.500T66 27L62 23.500 58.500 29.500 54 24 50 30 46 24 41.500 29.500 38 23.500Z" fill={cor} {...T} /><Fios cor={cor} d="M39 19Q40 12 45 9M46 20Q46 13 49 9M54 20Q54 13 52 9M61 19Q60 12 56 9" /></>;
    case 'cachodegrade': return <><Lados cor={cor} id={id} /><Bolhas q={[[38, 17, 4.600], [43, 11, 5.200], [50, 8.500, 5.600], [57, 11, 5.200], [62, 17, 4.600], [42, 20.500, 4], [50, 18, 5], [58, 20.500, 4], [46, 22.500, 3.600], [54, 22.500, 3.600]]} cor={cor} /></>;
    case 'ondas': return <><path d={CAPA} fill={cor} {...T} /><path d="M37 21Q43 16 50 19T63 21M38.500 16.500Q44 12 50 14.500T61.500 16.500M42.500 12.500Q46 10 50 11.300T57.500 12.500" fill="none" stroke={tom(cor, 0.3)} strokeWidth="1.500" strokeLinecap="round" /></>;
    case 'tigela': return <><path d="M29.500 39Q24 5 50 4.500T70.500 39L67 37Q67.500 31.500 65.500 28.500 50 25.500 34.500 28.500 32.500 31.500 33 37Z" fill={cor} {...T} /><Fios cor={cor} d="M37 24Q38 13 46 9M44.500 23Q45 14 49 9M55.500 23Q55 14 51 9M63 24Q62 13 54 9" /></>;
    case 'emo': return <><path d="M30.500 38Q25 6 50 4.500T69.500 36L66.500 33.500Q66 25 60 19.500 55 25 47 29.500 39 34 34 43 32 45.500 30.500 38Z" fill={cor} {...T} /><Fios cor={cor} d="M58 14Q48 24 35 35M53 11Q42 18 33 31M62 13Q66 20 67.500 28" /></>;
    case 'contas': return <CabeloFrente a={{ ...a, corte: 'trancas' }} cor={cor} id={id} />;
    case 'trancamoicano': return <><Lados cor={cor} id={id} /><path d="M41 23Q38 10 50 7.500T59 23Q50 19 41 23Z" fill={cor} {...T} /><path d="M45.500 19.500Q45 13 47.500 9.500M50 18.500V9M54.500 19.500Q55 13 52.500 9.500" fill="none" stroke={tom(cor, 0.34)} strokeWidth="1.300" strokeDasharray="2.200 1.200" /></>;
    case 'blackalto': return <><Lados cor={cor} id={id} /><path d="M34.500 24.500Q31 0 50-1T65.500 24.500Q50 19.500 34.500 24.500Z" fill={cor} /><path d="M34.500 24.500Q50 19.500 65.500 24.500" fill="none" {...T} strokeWidth="1.800" /><Fios cor={cor} l={1.800} d="M41 3h.1M48 0h.1M55 2h.1M60 8h.1M39 12h.1M46 9h.1M53 10h.1M60 16h.1M44 16h.1M51 16h.1" /></>;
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
    case 'ela': return <><path d="M50 12Q41 14 37 24 33 34 33 48 29 47 28 40 26 9 50 8T72 40Q71 47 67 48 67 34 63 24 59 14 50 12Z" fill={cor} {...T} /><Fios cor={cor} d="M46 11Q34 17 31 40M54 11Q66 17 69 40" /></>;
    case 'longo': return <><path d="M44 10.5Q36 14 34 23 33.5 32 31.5 41 29.5 45 27 42 25 7 50 6.5 75 7 73 42 70.5 45 68.5 41 67 30 65 23.5 57 20 51 14.5 48 20 41 22 43 16 44 10.5Z" fill={cor} {...T} /><Fios cor={cor} d="M42 11Q31 17 29.5 38M53 11Q67 15 70.5 38M58 10.5Q68 14 71 28" /></>;
    case 'surfista': return <><path d="M31 41Q24 7 50 5.5T69 41Q67 36 67.5 30 66 25 61 23 56 27 50 21.5 44 25.5 39 22 34 26 33 32 33.5 37 31 41Z" fill={cor} {...T} /><Fios cor={cor} d="M37 19Q41 11 50 10M47 18Q53 12 61 13M57 19Q62 17 65 21" /></>;
    case 'tras': return <><path d="M32 31Q28 4 50 3.5T68 31Q65 17 50 16T32 31Z" fill={cor} {...T} /><Fios cor={cor} d="M38 18Q38 10 44 6.5M44.5 15.5Q44 9 48 5.5M55.5 15.5Q56 9 52 5.5M62 18Q62 10 56 6.5M50 15V5" /></>;
    case 'meio': return <><Lados cor={cor} id={id} /><path d="M50 9.5Q46 20 36 25.5 32.5 29 32 34 29 32 29.5 26 29 6 50 5.5 71 6 70.5 26 71 32 68 34 67.5 29 64 25.5 54 20 50 9.5Z" fill={cor} {...T} /><Fios cor={cor} d="M47 10Q43 18 33.5 24M53 10Q57 18 66.5 24M44 8.5Q38 12 34 19M56 8.5Q62 12 66 19" /></>;
    case 'militar': return <><path d={CAPA} fill={cor} opacity=".5" /><path d="M36 22.5Q36 12 50 11.5T64 22.5Q57 20.5 50 20.5T36 22.5Z" fill={cor} opacity=".75" /><path d="M31 33.5Q33 26.5 37.5 23.5 50 21 62.5 23.5 67 26.5 69 33.5" fill="none" stroke="#101a2b" strokeWidth="1.2" opacity=".6" /></>;
    case 'risco': return <><Lados cor={cor} id={id} /><path d="M35.5 22.5Q32 7 50 6.5T64.5 22.5Q57 20.5 50 20.5T35.5 22.5Z" fill={cor} {...T} /><path d="M64 14.5L69.5 21M62 17.5L69 27" stroke="#f6dcbc" strokeWidth="1.7" strokeLinecap="round" /><Fios cor={cor} l={2} d="M41 12.5h.1M46 10h.1M52 10.5h.1M44 16h.1M50 15h.1M56 16h.1" /></>;
    case 'social': return <><Lados cor={cor} id={id} /><path d="M34.5 25Q30.5 8 47 6.5 65 5.5 67 24 60 22 53 20.5 44 19 40.5 13.5 40 20 34.5 25Z" fill={cor} {...T} /><Fios cor={cor} d="M42.5 12Q50 7.5 61 13M42.5 13.5Q51 17 63.5 19" /></>;
    case 'crop': return <><Lados cor={cor} id={id} /><path d="M35 28Q31 8 50 7T65 28L62 25.5 59 28 56 25.5 53 28 50 25.5 47 28 44 25.5 41 28 38 25.5Z" fill={cor} {...T} /><Fios cor={cor} d="M41 22V15M47 22V13M53 22V13M59 22V15" /></>;
    case 'espetado': return <><Lados cor={cor} id={id} /><path d="M35 23.5L30.5 10 37.5 12.5 37 2 44.5 8.5 48.5-3 53 7.5 60 0 61 10.5 69 6.5 65 23.5Q50 18.5 35 23.5Z" fill={cor} {...T} /><Fios cor={cor} d="M41 18L39.5 9M47 16.5L47.5 5M54 16.5L57 7M60.5 18L64 11.5" /></>;
    case 'liso': return <><Dois><Mecha cor={cor} d="M32 26Q27 44 28 62 30 76 36 79 40.5 72 37 58 33.5 46 34 32Z" fio="M31.5 40Q31 60 35 72" /></Dois><path d="M50 9Q46 18 36 24 32.5 31 32.5 44L28.5 42Q25 7 50 6T71.5 42L67.5 44Q67.5 31 64 24 54 18 50 9Z" fill={cor} {...T} /><Fios cor={cor} d="M47 9Q36 15 31 36M53 9Q64 15 69 36" /></>;
    case 'meiopreso': return <><Dois><Mecha cor={cor} d="M32 30Q28 46 29 60 31 72 36 74 40 68 37 56 34 46 34.5 36Z" fio="M32 44Q32 58 35 68" /></Dois><path d={CAPA} fill={cor} {...T} /><Fios cor={cor} d="M37 22Q41 14 47.5 11M50 20V10.5M63 22Q59 14 52.5 11" /></>;
    case 'juba': return <><Dois><Bolhas q={[[31, 28, 4.8], [29, 37, 5], [29, 47, 5], [31.5, 57, 5], [34, 66, 4.6]]} cor={cor} /></Dois><Bolhas q={CACHOS} cor={cor} /></>;
    case 'samurai': return <><Lados cor={cor} id={id} /><path d="M35 23.5Q31 9 50 8.5T65 23.5Q50 18.5 35 23.5Z" fill={cor} {...T} /><Fios cor={cor} d="M40 19.5Q42 13 48 10.5M50 18V10M60 19.5Q58 13 52 10.5" /><path d="M45 9.5Q50 12 55 9.5" fill="none" stroke="#d92b2b" strokeWidth="3.6" strokeLinecap="round" /></>;
    case 'blackbaixo': return <><path d="M30.5 34Q24 4 50 3.5T69.5 34Q68.5 26 62 23.5 50 21 38 23.5 31.5 26 30.5 34Z" fill={cor} {...T} strokeDasharray="3 .8" /><Fios cor={cor} l={1.8} d="M35 14h.1M41 9h.1M47 7h.1M53 7h.1M59 9h.1M65 14h.1M38 18h.1M44 13h.1M50 12h.1M56 13h.1M62 18h.1M34 21h.1M66 21h.1M47 17.5h.1M53 17.5h.1" /></>;
    case 'flattop': return <><Lados cor={cor} id={id} /><path d="M34.5 25L32.5-1Q50-5 67.5-1L65.5 25Q50 20 34.5 25Z" fill={cor} {...T} /><Fios cor={cor} l={1.8} d="M37 4h.1M43 2.5h.1M50 2h.1M57 2.5h.1M63 4h.1M40 9h.1M47 8h.1M53 8h.1M60 9h.1M38 15h.1M44 14h.1M50 13.5h.1M56 14h.1M62 15h.1" /></>;
    case 'twists': return <><Lados cor={cor} id={id} />{[[38, 21, 33, 11], [43, 18, 40, 6], [50, 17, 50, 4], [57, 18, 60, 6], [62, 21, 67, 11], [46.5, 19, 45, 11], [53.5, 19, 55, 11]].map(([x1, y1, x2, y2]) => <Corda key={x1} d={`M${x1} ${y1}L${x2} ${y2}`} cor={cor} l={4.8} />)}</>;
    case 'nago': return <><path d={CAPA} fill={cor} {...T} /><path d="M35.5 25.5L37.5 20 35.5 16.5 40 11.5M41.5 23.5L43 18.5 40.5 15 45 10M47 22.5L48.5 17 46 13.5 49 9.8M53 22.5L51.5 17 54 13.5 51 9.8M58.5 23.5L57 18.5 59.5 15 55 10M64.5 25.5L62.5 20 64.5 16.5 60 11.5" fill="none" stroke={tom(cor, 0.42)} strokeWidth="1.3" strokeLinejoin="round" /></>;
    case 'trancao': return <><path d={CAPA} fill={cor} {...T} /><path d="M36.5 24.5Q35 15 44 10.5M42 23Q42 15 47 10.2M50 22.5V10M58 23Q58 15 53 10.2M63.5 24.5Q65 15 56 10.5" fill="none" stroke={tom(cor, 0.34)} strokeWidth="1.2" strokeDasharray="2.2 1.2" /><Dois><Corda d="M32.5 34Q28 54 31 86" cor={cor} l={4} /><path d="M28.5 84h5.5" stroke="#ffc91f" strokeWidth="4" /><Corda d="M34 36Q34 58 38 80" cor={cor} l={3.6} /><path d="M35.5 78.5l5-.8" stroke="#ffc91f" strokeWidth="4" /></Dois></>;
    case 'rasta': return <><path d={CAPA} fill={cor} {...T} /><Dois>{['M44 11Q30 20 30 52 28 72 33 90', 'M48 10.5Q36 15 33.5 36 34 58 39 78', 'M38 13Q25 22 25 50'].map((d) => <Corda key={d} d={d} cor={cor} l={5} />)}</Dois><path d="M31 25Q50 14 69 25" fill="none" stroke="#101a2b" strokeWidth="6.4" strokeLinecap="round" /><path d="M31 25Q50 14 69 25" fill="none" stroke="#d92b2b" strokeWidth="4" strokeLinecap="round" /><path d="M31 25Q50 14 69 25" fill="none" stroke="#ffc91f" strokeWidth="1.5" strokeLinecap="round" /></>;
    default: return null;
  }
}

const MANDIBULA = 'M31.2 37Q33 43 38.5 43.5 44 40.5 50 41.8 56 40.5 61.5 43.5 67 43 68.8 37V41';
export function Barba({ a, cor, id }: Q) {
  switch (a.barba) {
    case 'rala': return <path d={`${MANDIBULA}V62H31.2Z`} clipPath={`url(#${id}r)`} fill={cor} opacity=".34" />;
    case 'cavanhaque': return <path d="M41.5 45.5Q45 41 50 42.3 55 41 58.5 45.5 59.5 52 56 56 50 60.5 44 56 40.5 52 41.5 45.5Z" fill={cor} {...T} strokeWidth="1.3" />;
    case 'queixo': return <path d="M45 52.5Q50 54.5 55 52.5L54 60Q50 64 46 60Z" fill={cor} {...T} strokeWidth="1.3" />;
    case 'bigode': return <path d="M39.5 47Q44 40.5 50 43 56 40.5 60.5 47 55 47 50 45.5 45 47 39.5 47Z" fill={cor} {...T} strokeWidth="1.1" />;
    case 'fina': return <><path d="M32 37Q33 55 50 57.3 67 55 68 37" fill="none" stroke={cor} strokeWidth="2.8" strokeLinecap="round" /><path d="M43 45.5Q50 42 57 45.5" fill="none" stroke={cor} strokeWidth="1.7" strokeLinecap="round" /><path d="M47.5 53h5l-1 4h-3z" fill={cor} /></>;
    case 'cheia': return <><path d={`${MANDIBULA}Q69 60.5 50 61.5 31 60.5 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M36 49l1.5 4M41 53l1 4M50 55v3.5M59 53l-1 4M64 49l-1.5 4" /></>;
    case 'longa': return <><path d={`${MANDIBULA}Q70 60 63 68 57 76 50 77 43 76 37 68 30 60 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M37 50Q38 60 43 67M44 54Q44 65 48 72M56 54Q56 65 52 72M63 50Q62 60 57 67" /></>;
    case 'curta': return <path d={`${MANDIBULA}V62H31.2Z`} clipPath={`url(#${id}r)`} fill={cor} opacity=".8" />;
    case 'costeleta': return <Dois><path d="M31.2 31L35 31.5Q35.5 40 37.5 46.5L41.5 51 38 54Q31.5 49 31.2 41Z" fill={cor} {...T} strokeWidth="1.3" /></Dois>;
    case 'cavafino': return <><path d="M41.5 46Q45 42.3 50 43.6 55 42.3 58.5 46 60 52.5 55.5 56.5 50 59.5 44.5 56.5 40 52.5 41.5 46" fill="none" stroke={cor} strokeWidth="2.3" strokeLinejoin="round" /><path d="M46 55.5Q50 57.5 54 55.5L52.5 60Q50 61.5 47.5 60Z" fill={cor} /></>;
    case 'ancora': return <><path d="M42 46.5Q45.5 42 50 43.5 54.5 42 58 46.5 54 46 50 45.5 46 46 42 46.5Z" fill={cor} {...T} strokeWidth="1" /><path d="M48.5 52h3v2.5Q58 55 61.5 50.5 61 58 50 61.5 39 58 38.5 50.5 42 55 48.5 54.5Z" fill={cor} {...T} strokeWidth="1.2" /></>;
    case 'media': return <><path d={`${MANDIBULA}Q70 61 61 66.5 50 70 39 66.5 30 61 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M36 49l2 6M41 54l1.5 7M47 56l.5 8M53 56l-.5 8M59 54l-1.5 7M64 49l-2 6" /></>;
    case 'quadrada': return <><path d={`${MANDIBULA}Q70.5 58 68 72 59 75 50 74.5 41 75 32 72 29.5 58 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M36 50L36.5 68M42 55V71M47.5 57V71.5M52.5 57V71.5M58 55V71M64 50L63.5 68" /></>;
    case 'cavalongo': return <><path d="M41.5 45.5Q45 41 50 42.3 55 41 58.5 45.5 59.5 54 56.5 60 55 70 50 78 45 70 43.5 60 40.5 54 41.5 45.5Z" fill={cor} {...T} strokeWidth="1.4" /><Fios cor={cor} d="M47 57Q48 66 50 73M53 57Q52 66 51 71" /></>;
    case 'bigodao': return <><path d="M50 43Q44 39 38.5 44 33.5 48.5 29.5 45 31 53.5 39 51.5 46 50 50 46.5 54 50 61 51.5 69 53.5 70.5 45 66.5 48.5 61.5 44 56 39 50 43Z" fill={cor} {...T} strokeWidth="1.3" /><Fios cor={cor} d="M46 44.5Q40 46 36 49M54 44.5Q60 46 64 49" /></>;
    case 'viking': return <><path d={`${MANDIBULA}Q70 58 62 65 57 69 54.5 82L50 88 45.5 82Q43 69 38 65 30 58 31.2 41Z`} fill={cor} {...T} strokeWidth="1.6" /><Fios cor={cor} d="M37 50Q38 58 43 64M63 50Q62 58 57 64M46.5 57Q47 64 48.5 70M53.5 57Q53 64 51.5 70" /><path d="M45.5 74h9M46 79.5h8" stroke="#ffc91f" strokeWidth="2.8" strokeLinecap="round" /></>;
    default: return null;
  }
}

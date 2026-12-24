import { useId, type ReactNode } from 'react';
import type { Luxo } from '../data/aparencia';

/** Desenhos próprios da moradia, dos carros e dos itens de luxo. Casas e carros ocupam 200 x 100, com o chão em y = 92. */
const T = { stroke: '#101a2b', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const FINO = { ...T, strokeWidth: 1.5 } as const;

function Roda({ x, r = 14, raios = 5, aro = '#d5dde8' }: { x: number; r?: number; raios?: number; aro?: string }) {
  const y = 91 - r, d = r * 0.66;
  return <g><circle cx={x} cy={y} r={r} fill="#1a2130" {...T} strokeWidth={1.6} /><circle cx={x} cy={y} r={r * 0.8} fill="none" stroke="#3b4557" strokeWidth="1.2" /><circle cx={x} cy={y} r={d} fill="#5d687a" />
    {Array.from({ length: raios }, (_, i) => <path key={i} d={`M${x - 1.9} ${y}L${x - 1.1} ${y - d}H${x + 1.1}L${x + 1.9} ${y}Z`} fill={aro} transform={`rotate(${(i * 360) / raios} ${x} ${y})`} />)}
    <circle cx={x} cy={y} r={d} fill="none" stroke={aro} strokeWidth="1.8" /><circle cx={x} cy={y} r={r * 0.17} fill="#fff" {...FINO} strokeWidth={1} /></g>;
}
/** Lataria com brilho em cima, sombra embaixo e caixa das rodas. */
function Lataria({ d, claro, cor, escuro, rodas, r, cintura }: { d: string; claro: string; cor: string; escuro: string; rodas: [number, number]; r: number; cintura: number }) {
  const k = useId();
  return <><defs><linearGradient id={k} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={claro} /><stop offset=".5" stopColor={cor} /><stop offset="1" stopColor={escuro} /></linearGradient><clipPath id={`${k}c`}><path d={d} /></clipPath></defs>
    <path d={d} fill={`url(#${k})`} {...T} />
    <g clipPath={`url(#${k}c)`}><path d={`M0 ${cintura}Q100 ${cintura - 5} 200 ${cintura + 1}`} fill="none" stroke="#fff" strokeWidth="1.8" opacity=".55" /><path d="M0 80H200V95H0Z" fill="#101a2b" opacity=".45" />{rodas.map((x) => <circle key={x} cx={x} cy={91 - r} r={r + 3.5} fill="#0c1320" />)}</g></>;
}
const Vidro = ({ d, brilho }: { d: string; brilho: string }) => <><path d={d} fill="#29435f" {...T} strokeWidth={1.9} /><path d={brilho} fill="#a9d5f0" opacity=".65" /></>;
const Sombra = () => <ellipse cx="100" cy="92" rx="92" ry="4.5" fill="#101a2b" opacity=".28" />;

const CARRO: ReactNode[] = [
  // Ônibus de linha
  <><Sombra /><Lataria d="M9 82V22Q9 13 18 13H180Q190 13 191 23L194 58V82Q194 85 190 85H13Q9 85 9 82Z" claro="#ff8a68" cor="#ff5a36" escuro="#c93a1a" rodas={[48, 152]} r={13} cintura={66} />
    <path d="M9 56H194V62H9Z" fill="#fff6e0" /><path d="M9 56H194M9 62H194" {...FINO} strokeWidth={1.1} />
    {[16, 42, 68, 94].map((x) => <Vidro key={x} d={`M${x} 27h22v23h-22z`} brilho={`M${x + 3} 30h7l-6 14h-1z`} />)}
    <path d="M122 24h22v60h-22z" fill="#d9472a" {...T} strokeWidth={1.9} /><Vidro d="M125 28h7v44h-7zM134 28h7v44h-7z" brilho="M126.5 31h3l-3 14zM135.5 31h3l-3 14z" />
    <Vidro d="M151 27H180Q184 27 185 31L187 50H151Z" brilho="M155 30h9l-6 15h-3z" />
    <path d="M146 15.500h40v8h-40z" fill="#101a2b" /><text x="166" y="22" textAnchor="middle" fontSize="7" fontWeight="800" fill="#ffc91f" textLength="33">CENTRO</text>
    <path d="M187 66h6v7h-6z" fill="#fff3b0" {...FINO} /><path d="M9 66h4v8H9z" fill="#8f1f0a" {...FINO} /><path d="M192 33h4v11h-4z" fill="#101a2b" /><Roda x={48} r={13} raios={6} /><Roda x={152} r={13} raios={6} /></>,
  // Popular usado, com uma porta de outra cor
  <><Sombra /><Lataria d="M12 82Q10 82 10 78V60Q10 53 15 51L24 27Q26 21 33 21H96Q103 21 108 25L133 48 173 54Q187 56 188 66V78Q188 82 184 82Z" claro="#b9e4fb" cor="#6db9e4" escuro="#3f86b3" rodas={[45, 150]} r={14} cintura={58} />
    <path d="M68 26V80H108Q114 66 111 51L93 26Z" fill="#d8dde3" {...FINO} />
    <Vidro d="M25 49L33 28Q34 26 37 26H63V49Z" brilho="M36 30h11l-9 16h-7z" /><Vidro d="M70 26H95Q99 26 102 29L123 49H70Z" brilho="M74 30h10l-6 16h-4z" />
    <path d="M97 55h9" {...T} /><path d="M128 54Q134 47 140 52L137 57H128Z" fill="#6db9e4" {...FINO} />
    <path d="M176 57Q186 58 187 66L177 67Q174 61 176 57Z" fill="#fff6d0" {...FINO} /><path d="M10 57h6v10h-6z" fill="#d92b2b" {...FINO} />
    <path d="M165 75H190V80H165ZM7 75H27V80H7Z" fill="#2b3343" {...FINO} /><path d="M20 70q4-3 7 0t6 1q-2 5-7 4t-6-5zM121 72q4-2 6 1t-3 4-3-5z" fill="#a5653a" opacity=".85" /><path d="M37 20V9" {...FINO} />
    <Roda x={45} raios={4} aro="#aeb7c4" /><Roda x={150} raios={4} aro="#aeb7c4" /></>,
  // Sedã
  <><Sombra /><Lataria d="M9 82Q6 82 6 77L7 58Q8 51 16 50L44 47 67 28Q73 23 82 23H112Q121 23 128 28L152 47 181 52Q194 55 195 67V77Q195 82 191 82Z" claro="#5c7db5" cor="#24427c" escuro="#142a55" rodas={[43, 157]} r={14.5} cintura={56} />
    <path d="M50 48L70 31Q75 27.5 82 27.500H111Q119 27.5 125 31.500L145 48Z" fill="#d5dde8" /><Vidro d="M55 47L72 32.500Q76 29.5 82 29.500H93V47Z" brilho="M76 32.500h9l-10 12.500h-9z" /><Vidro d="M97 29.500H111Q118 29.5 123 33L140 47H97Z" brilho="M101 32.500h8l-6 12.500h-5z" />
    <path d="M95 29V80M53 50Q51 66 59 80M138 50Q142 66 137 80" fill="none" {...FINO} strokeWidth={1.2} opacity=".7" /><path d="M81 56h9M124 56h9" stroke="#d5dde8" strokeWidth="2.6" strokeLinecap="round" /><path d="M59 77H139" stroke="#d5dde8" strokeWidth="1.8" />
    <path d="M141 47Q145 40 151 45L149 50H141Z" fill="#24427c" {...FINO} /><path d="M176 55Q189 56 193 63L180 64Q174 60 176 55Z" fill="#f2fbff" {...FINO} /><path d="M184 68H195V74H184Z" fill="#101a2b" /><path d="M7 55L20 54V61H7Z" fill="#e23b3b" {...FINO} />
    <Roda x={43} r={14.5} raios={9} /><Roda x={157} r={14.5} raios={9} /></>,
  // Esportivo
  <><Sombra /><path d="M10 47L6 32H31L28 38H15L20 50Z" fill="#101a2b" {...FINO} /><Lataria d="M8 81Q4 80 5 72L7 57Q9 49 19 48L43 44 72 31Q86 26 102 27 117 28 130 36L144 45 180 54Q195 59 196 73V78Q196 82 190 82H12Z" claro="#ffe98a" cor="#ffc91f" escuro="#e08a00" rodas={[42, 156]} r={16} cintura={60} />
    <Vidro d="M58 46L77 34.500Q86 31 95 31V46ZM99 31Q112 31 123 37.500L136 46.500H99Z" brilho="M77 37l10-3-6 10h-14zM103 34h9l-5 10h-4z" />
    <path d="M62 53L86 57 80 70H66Q59 62 62 53Z" fill="#101a2b" /><path d="M66 58l14 2M67 63l11 1" stroke="#5d687a" strokeWidth="1.5" /><path d="M95 50Q92 68 99 78H128Q136 64 133 50" fill="none" {...FINO} strokeWidth={1.2} opacity=".65" /><path d="M118 55h9" {...T} strokeWidth={2} />
    <path d="M128 46Q133 39 139 43L137 48H128Z" fill="#101a2b" /><path d="M168 55Q184 58 190 66L176 65Q166 61 168 55Z" fill="#f2fbff" {...FINO} /><path d="M177 73H196V79H172Z" fill="#101a2b" /><path d="M7 57L25 54 23 59 7 62Z" fill="#e23b3b" {...FINO} /><path d="M66 81H134" stroke="#101a2b" strokeWidth="4" /><path d="M5 76h12v5H7z" fill="#101a2b" />
    <Roda x={42} r={16} raios={10} aro="#eef2f7" /><Roda x={156} r={16} raios={10} aro="#eef2f7" /></>,
];

const Janela = ({ x, y, l = 14, a = 15 }: { x: number; y: number; l?: number; a?: number }) => <g><rect x={x} y={y} width={l} height={a} fill="#ffd65c" {...T} strokeWidth={1.9} /><path d={`M${x + l / 2} ${y}v${a}M${x} ${y + a / 2}h${l}`} {...FINO} strokeWidth={1.2} /></g>;
const Planta = ({ x, y = 92, t = 1 }: { x: number; y?: number; t?: number }) => <g transform={`translate(${x} ${y}) scale(${t})`}><path d="M-13 0Q-17-10-8-12-6-21 2-18 12-20 11-10 18-6 13 0Z" fill="#2d8f57" {...T} strokeWidth={2 / t} /><path d="M-6-5q2-5 6-5M3-11q4 0 5 3" fill="none" stroke="#7bd08f" strokeWidth="1.8" strokeLinecap="round" /></g>;
const Arvore = ({ x }: { x: number }) => <g><path d={`M${x} 92V62`} stroke="#5b3a22" strokeWidth="5" /><Planta x={x} y={68} t={1.3} /></g>;
const CASA: ReactNode[] = [
  <><path d="M34 44H166V92H34Z" fill="#e0b088" {...T} /><path d="M34 74H166V92H34Z" fill="#b9805a" /><path d="M24 46L40 24H160L176 46Z" fill="#a24a2a" {...T} /><path d="M35 38H165M42 31H158" stroke="#7c3318" strokeWidth="1.8" /><path d="M136 25V12H148V25" fill="#8f3f22" {...T} />
    <Janela x={46} y={54} /><Janela x={68} y={54} /><Janela x={132} y={54} /><path d="M96 92V56H118V92Z" fill="#5b3a22" {...T} /><circle cx="113" cy="75" r="1.8" fill="#ffc91f" />
    <path d="M88 47.500h38v7H88z" fill="#fff6e0" {...FINO} /><text x="107" y="53.3" textAnchor="middle" fontSize="6" fontWeight="800" fill="#101a2b">PENSÃO</text><path d="M34 92V74H166" fill="none" {...FINO} /><Planta x={154} t={.8} /></>,
  <><path d="M46 46H142V92H46Z" fill="#fff6e0" {...T} /><path d="M112 46H142V92H112Z" fill="#101a2b" opacity=".08" /><path d="M36 50L94 14 152 50Z" fill="#ff5a36" {...T} /><path d="M52 47L94 21 136 47Z" fill="none" stroke="#c93a1a" strokeWidth="2" /><circle cx="94" cy="36" r="6" fill="#ffd65c" {...FINO} />
    <Janela x={56} y={58} l={18} a={16} /><Janela x={114} y={58} l={18} a={16} /><path d="M84 92V58H104V92Z" fill="#0a6f64" {...T} /><circle cx="99.5" cy="76" r="1.8" fill="#ffc91f" /><path d="M80 92h28v-4H80z" fill="#c9b48a" {...FINO} />
    <Arvore x={172} /><path d="M8 92V78M18 92V78M28 92V78M4 83H36" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /><Planta x={64} t={.65} /><Planta x={124} t={.65} /></>,
  <><path d="M126 40H166V92H126Z" fill="#7ba9c9" {...T} /><path d="M62 8H132V92H62Z" fill="#a8d8f2" {...T} /><path d="M112 8H132V92H112Z" fill="#101a2b" opacity=".12" /><path d="M58 4H136V11H58Z" fill="#24478a" {...T} />
    {[18, 36, 54].flatMap((y) => [70, 90, 110].map((x) => <g key={`${x}${y}`}><Janela x={x} y={y} l={14} a={10} /><path d={`M${x - 2} ${y + 11}h18v3.500h-18z`} fill="#fff6e0" {...FINO} strokeWidth={1.2} /></g>))}
    <Janela x={139} y={50} l={14} a={12} /><Janela x={139} y={70} l={14} a={12} /><path d="M84 92V74H110V92Z" fill="#29435f" {...T} /><path d="M97 74V92" {...FINO} /><path d="M78 70H116V75H78Z" fill="#ffc91f" {...FINO} /><Arvore x={38} /><Planta x={176} /></>,
  <><path d="M46 34H154V92H46Z" fill="#fff6e0" {...T} /><path d="M126 34H154V92H126Z" fill="#101a2b" opacity=".1" /><path d="M74 8H132V32H74Z" fill="#14b8a6" {...T} /><Vidro d="M80 13H126V32H80Z" brilho="M85 16h12l-8 13h-4z" /><path d="M66 4H140V9H66Z" fill="#101a2b" />
    <path d="M36 32H164V38H36Z" fill="#101a2b" /><path d="M136 32V25H163V32" fill="#5cc6f2" {...FINO} /><path d="M139 28q3-2 6 0t6 0 6 0" fill="none" stroke="#fff" strokeWidth="1.5" /><path d="M38 32V22M50 32V22M62 32V22M36 23H70" {...FINO} stroke="#fff6e0" />
    <Vidro d="M54 45H94V60H54ZM102 45H146V60H102Z" brilho="M58 47h9l-5 11h-4zM106 47h9l-5 11h-4z" /><Vidro d="M54 68H84V84H54ZM116 68H146V84H116Z" brilho="M58 70h8l-5 12h-3zM120 70h8l-5 12h-3z" /><path d="M90 92V68H110V92Z" fill="#ffc91f" {...T} /><path d="M100 68V92" {...FINO} />
    <path d="M22 92Q26 66 21 48" fill="none" stroke="#8a5a2b" strokeWidth="4.5" /><path d="M21 48Q8 42 3 52 12 48 21 48 14 36 6 38 17 38 21 48 24 34 34 35 26 39 21 48 34 42 39 53 30 48 21 48Z" fill="#2d8f57" {...T} strokeWidth={1.7} /><Planta x={174} /></>,
];
export const Desenho = ({ tipo, n }: { tipo: 'casa' | 'carro'; n: number }) => <>{(tipo === 'casa' ? CASA : CARRO)[n]}</>;
export function Bem({ tipo, n }: { tipo: 'casa' | 'carro'; n: number }) {
  return <svg className="bem" viewBox="0 -2 200 102" aria-hidden="true"><path d="M0 92H200V100H0Z" fill={tipo === 'casa' ? '#57b26a' : '#5d687a'} /><path d="M0 92H200" stroke="#101a2b" strokeWidth="2" /><Desenho tipo={tipo} n={n} /></svg>;
}

/** Itens de luxo em 100 x 70. */
export const ITEM: Record<Luxo, ReactNode> = {
  caramelo: <><path d="M69 38Q84 34 82 20" fill="none" stroke="#101a2b" strokeWidth="8" strokeLinecap="round" /><path d="M69 38Q84 34 82 20" fill="none" stroke="#c98a45" strokeWidth="4" strokeLinecap="round" /><path d="M32 32H66Q74 34 73 46L72 64H64L62 51H44L42 64H34L32 48Z" fill="#c98a45" {...T} /><path d="M35 36L38 52 46 44Z" fill="#fff0d6" /><path d="M16 18Q17 8 29 8T44 20Q44 34 32 35L18 33Q11 31 12 26Z" fill="#c98a45" {...T} /><path d="M12 27Q11 32 18 33L29 34Q30 27 22 25Z" fill="#fff0d6" /><path d="M36 8Q49 8 48 24 41 26 36 16Z" fill="#8f5a26" {...T} /><circle cx="25" cy="18" r="2.3" fill="#101a2b" /><circle cx="13" cy="26" r="3" fill="#101a2b" /><path d="M31 35Q38 38 44 33" fill="none" stroke="#d92b2b" strokeWidth="4.5" /></>,
  oculos: <><path d="M8 28L18 26M92 28L82 26M43 30Q50 24 57 30" fill="none" {...T} strokeWidth={4} /><path d="M14 23H44V37Q42 50 29 50T14 37ZM56 23H86V37Q84 50 71 50T56 37Z" fill="#101a2b" {...T} /><path d="M20 27h11l-9 15q-3-3-3-6zM62 27h11l-9 15q-3-3-3-6z" fill="#7cc7ef" opacity=".75" /></>,
  corrente: <><path d="M20 6Q22 46 50 48T80 6" fill="none" stroke="#101a2b" strokeWidth="11" /><path d="M20 6Q22 46 50 48T80 6" fill="none" stroke="#ffc91f" strokeWidth="6.5" strokeDasharray="6 1.5" /><circle cx="50" cy="55" r="11" fill="#ffc91f" {...T} /><text x="50" y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#101a2b">10</text></>,
  relogio: <><path d="M39 2H61L63 18H37ZM37 52H63L61 68H39Z" fill="#e0a400" {...T} /><path d="M40 8H60M39 13H61M39 57H61M40 62H60" {...FINO} /><circle cx="50" cy="35" r="21" fill="#ffc91f" {...T} /><circle cx="50" cy="35" r="15" fill="#fff6e0" {...T} strokeWidth={1.8} /><path d="M50 26V35L57 39M50 22.500V24M50 46V47.500M37.5 35H39M61 35H62.5" fill="none" {...T} strokeWidth={2} /><path d="M71 32h4v6h-4z" fill="#e0a400" {...FINO} /></>,
  helicoptero: <><path d="M56 32L94 24V31L62 46Z" fill="#c93a1a" {...T} /><path d="M88 14L97 18 95 34 88 32Z" fill="#ff5a36" {...T} /><path d="M14 40Q14 22 36 21H52Q66 23 65 38 63 50 48 50H26Q14 50 14 40Z" fill="#ff5a36" {...T} /><path d="M16 38Q18 25 34 25V39Z" fill="#a9d5f0" {...T} strokeWidth={1.9} /><path d="M40 26h12v11H40z" fill="#a9d5f0" {...FINO} /><path d="M42 21V13" {...T} strokeWidth={4} /><path d="M4 12H80" stroke="#101a2b" strokeWidth="4" strokeLinecap="round" /><path d="M28 50V58M50 50V58M16 59H62" fill="none" {...T} strokeWidth={3} /></>,
  jato: <><path d="M72 32L84 8H94L90 34Z" fill="#24478a" {...T} /><path d="M4 40Q12 27 34 27H84Q95 29 95 35 94 43 78 45H20Q5 46 4 40Z" fill="#fff6e0" {...T} /><path d="M7 41H94Q90 45 78 45H20Q9 46 7 41Z" fill="#ffc91f" /><path d="M11 34Q17 29 25 29V35Z" fill="#29435f" {...FINO} />{[34, 43, 52, 61].map((x) => <circle key={x} cx={x} cy="34" r="2.6" fill="#29435f" />)}<path d="M40 41H60L78 62H67Z" fill="#c3cee0" {...T} /><path d="M66 24H82Q85 28 82 31H66Q63 27 66 24Z" fill="#c3cee0" {...T} strokeWidth={1.9} /></>,
};
export const Item = ({ k }: { k: Luxo }) => <svg className="bem" viewBox="0 0 100 70" aria-hidden="true">{ITEM[k]}</svg>;

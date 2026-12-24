import { useId, type ReactNode } from 'react';
import { CORES_CABELO, type Aparencia, type Luxo } from '../data/aparencia';
import { clubeBase } from '../data/clubes';
import { PELES } from '../scene/palco';
import { Arte } from './Camisa';

const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const OURO = '#ffc91f';
/** Desenha um lado e o espelho dele. */
const Dois = ({ children }: { children: ReactNode }) => <>{children}<g transform="translate(100 0) scale(-1 1)">{children}</g></>;

export interface Corpo { pele: number; a: Aparencia; usa?: readonly Luxo[]; chuteira?: string; clube?: string; numero?: number; /** Roupa de passeio, para quem acompanha. */ passeio?: string }

/** Pessoa de frente, em pé, 100 x 200. Usada dentro de um svg. */
export function Pessoa({ pele, a, usa = [], chuteira = '#ff5a36', clube, numero, passeio }: Corpo) {
  const k = useId(), p = PELES[pele]!, cor = CORES_CABELO[a.cor]![1], c = clube ? clubeBase(clube) : null, comprida = a.manga === 'comprida';
  const pano = c?.c1 ?? passeio ?? '#fff6e0', calcao = c?.c2 ?? '#24478a', solta = a.camisa === 'fora' || !c;
  const tronco = solta ? 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L71 118Q50 123 29 118L27.5 76Q27 67 33 63Z' : 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L69 110H31L27.5 76Q27 67 33 63Z';
  const camisa = <g><clipPath id={k}><path d={tronco} /></clipPath><g clipPath={`url(#${k})`}><path d="M20 55h60v72H20z" fill={pano} />{c && <g transform="translate(20 55) scale(.5)"><Arte c={c} /></g>}<path d="M62 58L80 60V126H63Q67 92 62 58Z" fill="#101a2b" opacity=".14" /></g><path d={tronco} fill="none" {...T} /><path d="M43 60Q50 67 57 60" fill={p} {...T} />
    {numero !== undefined && <text x="50" y="96" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff6e0" {...T} strokeWidth="3.6" paintOrder="stroke">{numero}</text>}</g>;
  const calca = c ? <path d={solta ? 'M31 106H69L72 140H52L50 124 48 140H28Z' : 'M31 108H69L73 141H52L50 125 48 141H27Z'} fill={calcao} {...T} /> : <path d="M31 106H69L68 182H53L50 128 47 182H32Z" fill={calcao} {...T} />;
  return (
    <>
      {/* cabelo de trás */}
      {a.corte === 'black' && <circle cx="50" cy="25" r="25" fill={cor} {...T} />}
      {a.corte === 'longo' && <path d="M29 30Q27 8 50 8T71 30L75 66Q64 72 50 68 36 72 25 66Z" fill={cor} {...T} />}
      {a.corte === 'coque' && <circle cx="50" cy="8" r="8" fill={cor} {...T} />}
      {a.corte === 'moicano' && <path d="M41 24Q36 0 50-3 64 0 59 24Z" fill={cor} {...T} />}
      {a.corte === 'dreads' && <Dois>{['M34 24Q24 40 27 62', 'M38 20Q30 44 33 68', 'M32 28Q20 38 21 55'].map((d) => <g key={d} fill="none" strokeLinecap="round"><path d={d} stroke="#101a2b" strokeWidth="8.5" /><path d={d} stroke={cor} strokeWidth="5" /></g>)}</Dois>}
      <Dois>
        {c && <><path d="M32 138L33 160H46L47 138Z" fill={p} {...T} /><path d="M32 154Q39 151 46 154L45.5 182H34Z" fill={c.c1} {...T} /></>}
        <path d="M33 180H46.500V190Q46 194 40 194H27Q23 194 24 189 26 184 33 183Z" fill={c ? chuteira : '#fff6e0'} {...T} />
        <path d="M22.5 86Q19 102 20 118" fill="none" stroke="#101a2b" strokeWidth="13" strokeLinecap="round" /><path d="M22.5 86Q19 102 20 118" fill="none" stroke={comprida ? pano : p} strokeWidth="8.6" strokeLinecap="round" />
        <circle cx="20" cy="120" r="6" fill={p} {...T} />
      </Dois>
      {solta ? <>{calca}{camisa}</> : <>{camisa}{calca}</>}
      <Dois><path d="M34 63Q23 65 20 78L16.5 92 28.5 95 32 82Z" fill={c && c.arte === 'liso' ? c.c2 : pano} {...T} /></Dois>
      {usa.includes('relogio') && <g transform="rotate(-4 80 111)"><path d="M74.5 108h11v6h-11z" fill={OURO} {...T} strokeWidth="1.8" /><circle cx="80" cy="111" r="4.6" fill="#fff6e0" stroke={OURO} strokeWidth="2.4" /><circle cx="80" cy="111" r="6" fill="none" {...T} strokeWidth="1.5" /><path d="M80 108.600V111l1.7 1" fill="none" {...T} strokeWidth="1.2" /></g>}
      {/* pescoço, corrente e cabeça */}
      <path d="M43.5 48V60Q50 66 56.5 60V48Z" fill={p} {...T} /><path d="M44.5 52Q50 58 55.5 52V56Q50 60 44.5 56Z" fill="#101a2b" opacity=".2" />
      {usa.includes('corrente') && <g fill="none"><path d="M40.5 61Q42 80 50 82T59.5 61" stroke="#101a2b" strokeWidth="5" /><path d="M40.5 61Q42 80 50 82T59.5 61" stroke={OURO} strokeWidth="2.8" strokeDasharray="3 1" /><circle cx="50" cy="85" r="4.5" fill={OURO} {...T} strokeWidth="1.7" /></g>}
      <Dois><ellipse cx="30.5" cy="37" rx="4" ry="5.5" fill={p} {...T} />
        {a.brinco === 'argola' && <circle cx="29.5" cy="45" r="3.2" fill="none" stroke={OURO} strokeWidth="1.9" />}{a.brinco === 'brilhante' && <path d="M29.5 40l2.8 3-2.8 3-2.800-3z" fill="#fff" stroke="#6fb7e6" strokeWidth="1" />}</Dois>
      <path d="M31 32Q31 13 50 13T69 32V40Q68 57 50 58 32 57 31 40Z" fill={p} {...T} />
      {a.barba === 'cheia' && <path d="M31 36Q33 42 38 43 44 40 50 41.5 56 40 62 43 67 42 69 36V41Q68 59 50 60 32 59 31 41Z" fill={cor} {...T} strokeWidth="1.6" />}
      {a.barba === 'cavanhaque' && <path d="M42.5 44Q50 39.5 57.5 44L56 55Q50 60 44 55Z" fill={cor} />}
      {a.barba === 'bigode' && <path d="M40.5 46Q45 40 50 42.5 55 40 59.5 46 54 45.5 50 45 46 45.5 40.5 46Z" fill={cor} />}
      <path d="M45 48.500Q50 52.5 55 48.5" fill="#fff" stroke={a.barba === 'sem' ? '#101a2b' : '#fff6e0'} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M49 40.500Q50.5 42 52 40.5" fill="none" {...T} strokeWidth="1.5" opacity=".6" />
      <Dois><circle cx="42.5" cy="35.5" r="2.5" fill="#101a2b" /><path d="M38.5 30.500Q42 28.5 46 30.5" fill="none" stroke={cor === '#f1ead6' ? '#8a5a2b' : cor} strokeWidth="2.2" strokeLinecap="round" /></Dois>
      {/* cabelo da frente */}
      {(a.corte === 'baixo' || a.corte === 'coque' || a.corte === 'dreads' || a.corte === 'longo') && <path d="M30.5 33Q28 10 50 10T69.5 33Q68 24 61 22 50 19 39 22 32 24 30.5 33Z" fill={cor} {...T} />}
      {a.corte === 'black' && <path d="M30 34Q27 12 50 11T70 34Q68 25 61 23.5 50 21 39 23.5 32 25 30 34Z" fill={cor} />}
      {a.corte === 'moicano' && <><path d="M31 31Q32 15 43 13V21Q34 23 31 31ZM69 31Q68 15 57 13V21Q66 23 69 31Z" fill={cor} opacity=".45" /><path d="M42.5 22Q41 10 50 8 59 10 57.5 22 50 19 42.5 22Z" fill={cor} /></>}
      {a.cabeca === 'bandana' && <><path d="M69 25L80 20 77 28 83 33 70 30Z" fill="#b71f1f" {...T} strokeWidth="1.7" /><path d="M30 30Q28 8.5 50 8.500T70 30Q50 21 30 30Z" fill="#d92b2b" {...T} />{[[40, 17], [50, 14], [60, 17], [36, 24], [45, 21.500], [55, 21.500], [64, 24]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="1.5" fill="#fff6e0" />)}</>}
      {(a.cabeca === 'faixa' || a.cabeca === 'jesus') && <><path d="M30 23Q50 15 70 23V31.500Q50 23.5 30 31.500Z" fill="#fff" {...T} strokeWidth="1.8" />{a.cabeca === 'jesus' && <><path id={`${k}f`} d="M31 29.200Q50 21.3 69 29.2" fill="none" /><text fontSize="7" fontWeight="800" fill="#101a2b"><textPath href={`#${k}f`} startOffset="50%" textAnchor="middle" textLength="34" lengthAdjust="spacingAndGlyphs">100% JESUS</textPath></text></>}</>}
      {usa.includes('oculos') && <><path d="M31 33.500L36 34M64 34L69 33.500M47 34.500Q50 32.5 53 34.5" fill="none" {...T} /><Dois><path d="M35 31.500H47.500V37Q46.5 41.5 41 41.500T35 37Z" fill="#101a2b" /><path d="M38 33.500l3.5 0-3 5z" fill="#7cc7ef" opacity=".7" /></Dois></>}
    </>
  );
}
const PAR = { namorada: { a: { corte: 'longo', cor: 2, barba: 'sem', cabeca: 'nada', brinco: 'argola', camisa: 'fora', manga: 'curta', companhia: 'ninguem' }, pele: 1, passeio: '#14b8a6' }, namorado: { a: { corte: 'baixo', cor: 0, barba: 'cheia', cabeca: 'nada', brinco: 'sem', camisa: 'fora', manga: 'comprida', companhia: 'ninguem' }, pele: 3, passeio: '#ff8a3c' } } as const satisfies Record<string, Corpo>;
export const Par = ({ quem }: { quem: keyof typeof PAR }) => <Pessoa {...PAR[quem]} />;
export function Busto(q: Corpo) { return <svg className="busto" viewBox="8 -8 84 88" aria-hidden="true"><Pessoa {...q} /></svg>; }

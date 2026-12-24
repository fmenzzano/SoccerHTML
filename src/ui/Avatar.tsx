import { useId, type ReactNode } from 'react';
import { CORES_CABELO, METAIS, type Aparencia, type Luxo } from '../data/aparencia';
import { clubeBase } from '../data/clubes';
import { PELES } from '../scene/palco';
import { Arte } from './Camisa';
import { Barba, CabeloAtras, CabeloFrente } from './Cabelo';

const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const OURO = '#ffc91f', DELICADO = 'M31 32Q31 13 50 13T69 32V40Q68.5 49 60 54.5 54 58.5 50 58.5T40 54.5Q31.5 49 31 40Z', MAXILAR = 'M31 32Q31 13 50 13T69 32V42.5Q68.8 50.5 61.5 56 57 59.2 50 59.2T38.5 56Q31.2 50.5 31 42.5Z';
const BARBUDO: readonly Aparencia['barba'][] = ['cavanhaque', 'cheia', 'longa', 'curta', 'media', 'quadrada', 'cavalongo', 'viking'];
/** Desenha um lado e o espelho dele. */
const Dois = ({ children }: { children: ReactNode }) => <>{children}<g transform="translate(100 0) scale(-1 1)">{children}</g></>;

export interface Corpo { pele: number; a: Aparencia; usa?: readonly Luxo[]; chuteira?: string; clube?: string; numero?: number; /** Roupa de passeio, para quem acompanha. */ passeio?: string; ela?: boolean }

/** Contorno escuro e cor viva: precisa aparecer no tamanho do celular. */
function Brinco({ a }: { a: Aparencia }) {
  const m = METAIS[a.metal], anel = (r: number, l: number) => <><circle cx="28.6" cy={41.5 + r} r={r} fill="none" stroke="#101a2b" strokeWidth={l + 2.4} /><circle cx="28.6" cy={41.5 + r} r={r} fill="none" stroke={a.metal === 'preto' ? '#59657b' : m} strokeWidth={l} /></>;
  switch (a.brinco) {
    case 'ponto': return <><circle cx="28.8" cy="43" r="3.4" fill={m} {...T} strokeWidth="1.6" /><circle cx="27.8" cy="42" r="1" fill="#fff" /></>;
    case 'argola': return anel(4.2, 2.6);
    case 'argolao': return anel(5.4, 2.8);
    case 'cruz': return <><path d="M28.6 42v13.5M24.6 46.8h8" stroke="#101a2b" strokeWidth="5.4" strokeLinecap="round" /><path d="M28.6 42v13.5M24.6 46.8h8" stroke={a.metal === 'preto' ? '#59657b' : m} strokeWidth="2.8" strokeLinecap="round" /></>;
    case 'brilhante': return <><path d="M28.6 38.4l4.6 5-4.6 5.200-4.600-5.200z" fill="#fff" stroke={a.metal === 'prata' ? '#3aa6ee' : m} strokeWidth="1.8" strokeLinejoin="round" /><path d="M28.6 40.6l2.300 2.800-2.300 2.800" fill="none" stroke="#8fd0ee" strokeWidth="1.1" /><path d="M22 36.500l1.500 1.500M21 41h1.800" stroke="#fff" strokeWidth="1.200" strokeLinecap="round" /></>;
    default: return null;
  }
}

/** Pessoa de frente, em pé, 100 x 200. Usada dentro de um svg. */
export function Pessoa({ pele, a, usa = [], chuteira = '#ff5a36', clube, numero, passeio, ela = false }: Corpo) {
  const k = useId(), rosto = ela ? DELICADO : MAXILAR, p = PELES[pele]!, cor = CORES_CABELO[a.cor]![1], c = clube ? clubeBase(clube) : null, comprida = a.manga === 'comprida';
  const pano = c?.c1 ?? passeio ?? '#fff6e0', calcao = c?.c2 ?? '#24478a', solta = a.camisa === 'fora' || !c;
  const tronco = solta ? 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L71 118Q50 123 29 118L27.5 76Q27 67 33 63Z' : 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L69 110H31L27.5 76Q27 67 33 63Z';
  const camisa = <g><clipPath id={k}><path d={tronco} /></clipPath><g clipPath={`url(#${k})`}><path d="M20 55h60v72H20z" fill={pano} />{c && <g transform="translate(20 55) scale(.5)"><Arte c={c} /></g>}<path d="M62 58L80 60V126H63Q67 92 62 58Z" fill="#101a2b" opacity=".14" /></g><path d={tronco} fill="none" {...T} /><path d="M43 60Q50 67 57 60" fill={p} {...T} />
    {numero !== undefined && <text x="50" y="96" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff6e0" {...T} strokeWidth="3.6" paintOrder="stroke">{numero}</text>}</g>;
  const calca = c ? <path d={solta ? 'M31 106H69L72 140H52L50 124 48 140H28Z' : 'M31 108H69L73 141H52L50 125 48 141H27Z'} fill={calcao} {...T} /> : <path d="M31 106H69L68 182H53L50 128 47 182H32Z" fill={calcao} {...T} />;
  return (
    <>
      <CabeloAtras a={a} cor={cor} id={k} ela={ela} />
      <Dois>
        {c && <><path d="M32 138L33 160H46L47 138Z" fill={p} {...T} /><path d="M32 154Q39 151 46 154L45.5 182H34Z" fill={c.c1} {...T} /></>}
        <path d="M33 180H46.5V190Q46 194 40 194H27Q23 194 24 189 26 184 33 183Z" fill={c ? chuteira : '#fff6e0'} {...T} />
        <path d="M22.5 86Q19 102 20 118" fill="none" stroke="#101a2b" strokeWidth="13" strokeLinecap="round" /><path d="M22.5 86Q19 102 20 118" fill="none" stroke={comprida ? pano : p} strokeWidth="8.6" strokeLinecap="round" />
        <circle cx="20" cy="120" r="6" fill={a.pulso === 'luvas' && !passeio ? '#23262f' : p} {...T} />{a.pulso === 'munhequeira' && !passeio && <path d="M14.5 107h11v6.5h-11z" fill="#fff" {...T} strokeWidth="1.7" />}
      </Dois>
      {solta ? <>{calca}{camisa}</> : <>{camisa}{calca}</>}
      <Dois><path d="M34 63Q23 65 20 78L16.5 92 28.5 95 32 82Z" fill={c && c.arte === 'liso' ? c.c2 : pano} {...T} /></Dois>
      {usa.includes('relogio') && <g transform="rotate(-4 80 111)"><path d="M74.5 108h11v6h-11z" fill={OURO} {...T} strokeWidth="1.8" /><circle cx="80" cy="111" r="4.6" fill="#fff6e0" stroke={OURO} strokeWidth="2.4" /><circle cx="80" cy="111" r="6" fill="none" {...T} strokeWidth="1.5" /><path d="M80 108.6V111l1.7 1" fill="none" {...T} strokeWidth="1.2" /></g>}
      {/* pescoço, corrente e cabeça */}
      <path d={ela ? "M43.5 48V60Q50 66 56.5 60V48Z" : "M41 48V61Q50 67 59 61V48Z"} fill={p} {...T} /><path d="M44.5 52Q50 58 55.5 52V56Q50 60 44.5 56Z" fill="#101a2b" opacity=".2" />
      {usa.includes('corrente') && <g fill="none"><path d="M40.5 61Q42 80 50 82T59.5 61" stroke="#101a2b" strokeWidth="5" /><path d="M40.5 61Q42 80 50 82T59.5 61" stroke={OURO} strokeWidth="2.8" strokeDasharray="3 1" /><circle cx="50" cy="85" r="4.5" fill={OURO} {...T} strokeWidth="1.7" /></g>}
      <Dois><ellipse cx="30.5" cy="37.5" rx="4" ry="5.6" fill={p} {...T} /><path d="M29 35.5q2.4 1.6 1 5" fill="none" stroke="#101a2b" strokeWidth="1.1" opacity=".55" />
        <Brinco a={a} /></Dois>
      <clipPath id={`${k}r`}><path d={rosto} /></clipPath><path d={rosto} fill={p} /><g clipPath={`url(#${k}r)`}><path d="M60 10H72V62H46Q64 54 63 36 63 22 60 10Z" fill="#101a2b" opacity=".1" />{ela ? <><ellipse cx="38" cy="43.5" rx="4" ry="2.6" fill="#ff7a5a" opacity=".16" /><ellipse cx="62" cy="43.5" rx="4" ry="2.6" fill="#ff7a5a" opacity=".16" /></> : <path d="M33 45Q35 51 40 54M67 45Q65 51 60 54" fill="none" stroke="#101a2b" strokeWidth="2.4" strokeLinecap="round" opacity=".16" />}</g><path d={rosto} fill="none" {...T} />
      <Barba a={a} cor={cor} id={k} />
      <path d="M44.8 48.4Q50 52.6 55.2 48.4 50 49.2 44.8 48.4Z" fill="#fff" stroke={BARBUDO.includes(a.barba) ? '#fff6e0' : '#101a2b'} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M50.5 36.5Q52.8 41 50 42.2 48.6 42.4 47.8 41.5" fill="none" {...T} strokeWidth="1.4" opacity=".5" />
      <Dois><path d="M38 36.4Q41.8 32.4 45.8 36.4 41.8 39 38 36.4Z" fill="#fff" /><circle cx="42.3" cy="35.9" r="2.2" fill="#101a2b" /><circle cx="43" cy="35.2" r=".7" fill="#fff" /><path d="M37.6 36.3Q41.8 32 46 36" fill="none" {...T} strokeWidth="1.5" /><path d={ela ? "M37 31.2Q41 28.2 46 30.4" : "M36.6 31Q40.5 28.8 46.6 31.2"} fill="none" stroke={a.cor >= 4 ? '#5b3a22' : cor} strokeWidth={ela ? 2.5 : 3.6} strokeLinecap="round" /></Dois>
      <CabeloFrente a={a} cor={cor} id={k} ela={ela} />
      {a.cabeca === 'tiara' && <path d="M31 25.5Q50 15.5 69 25.5" fill="none" stroke="#101a2b" strokeWidth="3.4" strokeLinecap="round" />}
      {a.cabeca === 'bandana' && <><path d="M69 25L80 20 77 28 83 33 70 30Z" fill="#b71f1f" {...T} strokeWidth="1.7" /><path d="M30 30Q28 8.5 50 8.5T70 30Q50 21 30 30Z" fill="#d92b2b" {...T} />{[[40, 17], [50, 14], [60, 17], [36, 24], [45, 21.5], [55, 21.5], [64, 24]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="1.5" fill="#fff6e0" />)}</>}
      {(a.cabeca === 'faixa' || a.cabeca === 'jesus') && <><path d="M30 23Q50 15 70 23V31.5Q50 23.5 30 31.5Z" fill="#fff" {...T} strokeWidth="1.8" />{a.cabeca === 'jesus' && <><path id={`${k}f`} d="M31 29.2Q50 21.3 69 29.2" fill="none" /><text fontSize="7" fontWeight="800" fill="#101a2b"><textPath href={`#${k}f`} startOffset="50%" textAnchor="middle" textLength="34" lengthAdjust="spacingAndGlyphs">100% JESUS</textPath></text></>}</>}
      {usa.includes('oculos') && <><path d="M31 33.5L36 34M64 34L69 33.5M47 34.5Q50 32.5 53 34.5" fill="none" {...T} /><Dois><path d="M35 31.5H47.5V37Q46.5 41.5 41 41.5T35 37Z" fill="#101a2b" /><path d="M38 33.5l3.5 0-3 5z" fill="#7cc7ef" opacity=".7" /></Dois></>}
    </>
  );
}
const PAR = { namorada: { a: { corte: 'longo', cor: 2, barba: 'sem', cabeca: 'nada', brinco: 'argola', metal: 'ouro', camisa: 'fora', manga: 'curta', companhia: 'ninguem', pulso: 'livre' }, pele: 1, passeio: '#14b8a6' }, namorado: { a: { corte: 'degrade', cor: 0, barba: 'cheia', cabeca: 'nada', brinco: 'sem', metal: 'ouro', camisa: 'fora', manga: 'comprida', companhia: 'ninguem', pulso: 'livre' }, pele: 3, passeio: '#ff8a3c' } } as const satisfies Record<string, Corpo>;
export const Par = ({ quem }: { quem: keyof typeof PAR }) => <Pessoa {...PAR[quem]} ela={quem === 'namorada'} />;
export function Busto(q: Corpo) { return <svg className="busto" viewBox="8 -8 84 88" aria-hidden="true"><Pessoa {...q} /></svg>; }

import { useId, type ReactNode } from 'react';
import { APARENCIA, CORES_CABELO, METAIS, OLHOS, PELES, type Aparencia, type Luxo } from '../data/aparencia';
import { clubeBase } from '../data/clubes';
import { Arte } from './Camisa';
import { letra, uniforme } from '../data/uniformes';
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
    case 'duplo': return <>{[[29.2, 43.6, 2.7], [27.6, 36.6, 2.3]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} fill={m} {...T} strokeWidth="1.4" />)}</>;
    case 'pena': return <><path d="M28.6 42.5Q23 50 27 59.5 34 52 28.6 42.5Z" fill={a.metal === 'preto' ? '#59657b' : m} {...T} strokeWidth="1.5" /><path d="M28.4 45L27.4 57M28.2 49l-2.4 1.6M28 53l-2 1.200M28.400 49l2 1.400" fill="none" stroke="#101a2b" strokeWidth=".9" strokeLinecap="round" /></>;
    case 'brilhante': return <><path d="M28.6 38.4l4.6 5-4.6 5.200-4.600-5.200z" fill="#fff" stroke={a.metal === 'prata' ? '#3aa6ee' : m} strokeWidth="1.8" strokeLinejoin="round" /><path d="M28.6 40.6l2.300 2.800-2.300 2.800" fill="none" stroke="#8fd0ee" strokeWidth="1.1" /><path d="M22 36.500l1.500 1.500M21 41h1.800" stroke="#fff" strokeWidth="1.200" strokeLinecap="round" /></>;
    default: return null;
  }
}

const TINTA = '#1d2a44';
/** Braço fechado: faixas, setas e pontos, para ler como tatuagem mesmo pequeno. */
const Tinta = () => <g fill="none" stroke={TINTA} opacity=".72"><path d="M21.200 95Q19.500 104 19.900 114.500" strokeWidth="7.600" strokeDasharray="1.700 1.500 3.200 1.500" /><path d="M20.600 97.500l-3 2.200M20 104l3 2M19.800 110l-3 2" stroke="#fff6e0" strokeWidth=".9" opacity=".7" /></g>;

/** Pessoa de frente, em pé, 100 x 200. Usada dentro de um svg. */
export function Pessoa({ pele, a, usa = [], chuteira = '#ff5a36', clube, numero, passeio, ela = false }: Corpo) {
  const k = useId(), rosto = ela ? DELICADO : MAXILAR, p = PELES[pele]!, cor = CORES_CABELO[a.cor]![1], c = clube ? clubeBase(clube) : null, u = c && uniforme(c), comprida = a.manga === 'comprida', t = a.tatuagem, doisBracos = t === 'bracos' || t === 'fechado', bracos = doisBracos || t === 'braco', perna = t === 'perna' || t === 'fechado', nuca = t === 'pescoco' || t === 'fechado';
  const pano = c?.c1 ?? passeio ?? '#fff6e0', calcao = u?.calcao ?? '#24478a', solta = a.camisa === 'fora' || !c;
  const tronco = solta ? 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L71 118Q50 123 29 118L27.5 76Q27 67 33 63Z' : 'M33 63L43 60Q50 67 57 60L67 63Q73 67 72.5 76L69 110H31L27.5 76Q27 67 33 63Z';
  const camisa = <g><clipPath id={k}><path d={tronco} /></clipPath><g clipPath={`url(#${k})`}><path d="M20 55h60v72H20z" fill={pano} />{c && <g transform="translate(20 55) scale(.5)"><Arte c={c} /></g>}<path d="M62 58L80 60V126H63Q67 92 62 58Z" fill="#101a2b" opacity=".14" /></g><path d={tronco} fill="none" {...T} /><path d="M43 60Q50 67 57 60" fill={p} {...T} />
    {numero !== undefined && <text x="50" y="96" textAnchor="middle" fontSize="19" fontWeight="800" {...T} {...(c && u && letra(c, u))} strokeWidth="3.6" paintOrder="stroke">{numero}</text>}</g>;
  const calca = c ? <path d={solta ? 'M31 106H69L72 140H52L50 124 48 140H28Z' : 'M31 108H69L73 141H52L50 125 48 141H27Z'} fill={calcao} {...T} /> : <path d="M31 106H69L68 182H53L50 128 47 182H32Z" fill={calcao} {...T} />;
  return (
    <>
      <CabeloAtras a={a} cor={cor} id={k} ela={ela} />
      <Dois>
        {c && <><path d="M32 138L33 160H46L47 138Z" fill={p} {...T} /><path d="M32 154Q39 151 46 154L45.5 182H34Z" fill={u!.meiao} {...T} /></>}
        <path d="M33 180H46.5V190Q46 194 40 194H27Q23 194 24 189 26 184 33 183Z" fill={c ? chuteira : '#fff6e0'} {...T} />
        <path d="M22.5 86Q19 102 20 118" fill="none" stroke="#101a2b" strokeWidth="13" strokeLinecap="round" /><path d="M22.5 86Q19 102 20 118" fill="none" stroke={comprida ? pano : p} strokeWidth="8.6" strokeLinecap="round" />
        <circle cx="20" cy="120" r="6" fill={a.pulso === 'luvas' && !passeio ? '#23262f' : p} {...T} />{(a.pulso === 'munhequeira' || a.pulso === 'escura') && !passeio && <path d="M14.5 107h11v6.5h-11z" fill={a.pulso === 'escura' ? '#23262f' : '#fff'} {...T} strokeWidth="1.7" />}
        {a.pulso === 'fitas' && !passeio && [['#ff3b30', 106.5], ['#ffc91f', 109.5], ['#19b35b', 112.500]].map(([x, y]) => <path key={y} d={`M15.500 ${y}h9.200`} stroke={String(x)} strokeWidth="2.600" strokeLinecap="round" />)}
        {c && perna && <path d="M39.500 142V152" stroke={TINTA} strokeWidth="10" strokeDasharray="1.8 1.3 3 1.200" opacity=".62" />}
      </Dois>
      {!comprida && bracos && <Tinta />}{!comprida && doisBracos && <g transform="translate(100 0) scale(-1 1)"><Tinta /></g>}
      {solta ? <>{calca}{camisa}</> : <>{camisa}{calca}</>}
      <Dois><path d="M34 63Q23 65 20 78L16.5 92 28.5 95 32 82Z" fill={pano} {...T} />{u?.ombro && <path d="M31.500 66.500Q25 69 23 79" fill="none" stroke={u.ombro} strokeWidth="1.500" />}{u && !comprida && <path d="M17.500 88L29.700 91 28.500 95 16.500 92Z" fill={u.detalhe} {...T} strokeWidth="1.500" />}</Dois>
      {usa.includes('relogio') && <g transform="rotate(-4 80 111)"><path d="M74.5 108h11v6h-11z" fill={OURO} {...T} strokeWidth="1.8" /><circle cx="80" cy="111" r="4.6" fill="#fff6e0" stroke={OURO} strokeWidth="2.4" /><circle cx="80" cy="111" r="6" fill="none" {...T} strokeWidth="1.5" /><path d="M80 108.6V111l1.7 1" fill="none" {...T} strokeWidth="1.2" /></g>}
      {/* pescoço, corrente e cabeça */}
      <path d={ela ? "M43.5 48V60Q50 66 56.5 60V48Z" : "M41 48V61Q50 67 59 61V48Z"} fill={p} {...T} /><path d="M44.5 52Q50 58 55.5 52V56Q50 60 44.5 56Z" fill="#101a2b" opacity=".2" />{u && <><path d="M41 60.500Q50 68 59 60.500" fill="none" {...T} strokeWidth="5" /><path d="M41 60.500Q50 68 59 60.500" fill="none" stroke={u.detalhe} strokeWidth="2.400" /></>}
      {nuca && <g fill="none" stroke={TINTA} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".75"><path d="M43 53.500l3.400 2.400-3.200 2.200 4 2.600M57 53.500l-3.400 2.400 3.200 2.200-4 2.600" /><path d="M50 58.600l1 2.100 2.200.300-1.600 1.500" /></g>}
      {usa.includes('corrente') && <g fill="none"><path d="M40.5 61Q42 80 50 82T59.5 61" stroke="#101a2b" strokeWidth="5" /><path d="M40.5 61Q42 80 50 82T59.5 61" stroke={OURO} strokeWidth="2.8" strokeDasharray="3 1" /><circle cx="50" cy="85" r="4.5" fill={OURO} {...T} strokeWidth="1.7" /></g>}
      <Dois><ellipse cx="30.5" cy="37.5" rx="4" ry="5.6" fill={p} {...T} /><path d="M29 35.5q2.4 1.6 1 5" fill="none" stroke="#101a2b" strokeWidth="1.1" opacity=".55" />
        <Brinco a={a} /></Dois>
      <clipPath id={`${k}r`}><path d={rosto} /></clipPath><path d={rosto} fill={p} /><g clipPath={`url(#${k}r)`}><path d="M60 10H72V62H46Q64 54 63 36 63 22 60 10Z" fill="#101a2b" opacity=".1" />{ela ? <><ellipse cx="38" cy="43.5" rx="4" ry="2.6" fill="#ff7a5a" opacity=".16" /><ellipse cx="62" cy="43.5" rx="4" ry="2.6" fill="#ff7a5a" opacity=".16" /></> : <path d="M33 45Q35 51 40 54M67 45Q65 51 60 54" fill="none" stroke="#101a2b" strokeWidth="2.4" strokeLinecap="round" opacity=".16" />}</g><path d={rosto} fill="none" {...T} />
      <Barba a={a} cor={cor} id={k} />
      <path d="M44.8 48.4Q50 52.6 55.2 48.4 50 49.2 44.8 48.4Z" fill="#fff" stroke={BARBUDO.includes(a.barba) ? '#fff6e0' : '#101a2b'} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M50.5 36.5Q52.8 41 50 42.2 48.6 42.4 47.8 41.5" fill="none" {...T} strokeWidth="1.4" opacity=".5" />
      <Dois><path d="M38 36.4Q41.8 32.4 45.8 36.4 41.8 39 38 36.4Z" fill="#fff" /><circle cx="42.300" cy="35.900" r="2.500" fill={OLHOS[a.olhos]} /><circle cx="42.300" cy="35.900" r={a.olhos === 'preto' || a.olhos === 'castanho' ? 1.700 : 1.200} fill="#101a2b" /><circle cx="43" cy="35.2" r=".7" fill="#fff" /><path d="M37.6 36.3Q41.8 32 46 36" fill="none" {...T} strokeWidth="1.5" /><path d={ela ? "M37 31.2Q41 28.2 46 30.4" : "M36.6 31Q40.5 28.8 46.6 31.2"} fill="none" stroke={a.cor >= 4 ? '#5b3a22' : cor} strokeWidth={ela || a.sobrancelha === 'fina' ? 2.3 : a.sobrancelha === 'grossa' ? 5 : 3.6} strokeLinecap="round" /></Dois>{!ela && a.sobrancelha === 'risco' && <path d="M59.800 27.200l-2 5M62.300 27.800l-1.700 4.800" stroke={p} strokeWidth="1.500" />}
      <CabeloFrente a={a} cor={cor} id={k} ela={ela} />
      {a.cabeca === 'tiara' && <path d="M31 25.5Q50 15.5 69 25.5" fill="none" stroke="#101a2b" strokeWidth="3.4" strokeLinecap="round" />}
      {a.cabeca === 'bandana' && <><path d="M69 25L80 20 77 28 83 33 70 30Z" fill="#b71f1f" {...T} strokeWidth="1.7" /><path d="M30 30Q28 8.5 50 8.5T70 30Q50 21 30 30Z" fill="#d92b2b" {...T} />{[[40, 17], [50, 14], [60, 17], [36, 24], [45, 21.5], [55, 21.5], [64, 24]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="1.5" fill="#fff6e0" />)}</>}
      {(a.cabeca === 'preta' || a.cabeca === 'neon') && <path d="M30 23Q50 15 70 23V31.5Q50 23.5 30 31.5Z" fill={a.cabeca === 'neon' ? '#c6ff2e' : '#23262f'} {...T} strokeWidth="1.8" />}
      {a.cabeca === 'touca' && <><path d="M31 24Q29 1 50 .5T69 24Z" fill="#1f4fb5" {...T} /><path d="M40 6V18M50 3V17M60 6V18" stroke="#ffc91f" strokeWidth="2.4" strokeLinecap="round" /><path d="M28.500 20Q50 12 71.500 20V30Q50 22 28.500 30Z" fill="#ffc91f" {...T} /><circle cx="50" cy="-2" r="5" fill="#ffc91f" {...T} /></>}
      {a.cabeca === 'capacete' && <><path d="M31 33Q28 45 38 57" fill="none" stroke="#101a2b" strokeWidth="3" /><path d="M69 33Q72 45 62 57" fill="none" stroke="#101a2b" strokeWidth="3" /><path d="M28.500 38Q24 5 50 5T71.500 38L65.500 36Q66 26 59 24 50 21.500 41 24 34 26 34.500 36Z" fill="#23262f" {...T} /><path d="M50 7V20M41 9Q38 15 38.500 22M59 9Q62 15 61.500 22" fill="none" stroke="#7f8aa0" strokeWidth="2.200" strokeLinecap="round" /></>}
      {a.cabeca === 'mascara' && <><path d="M31 34L27.500 32M69 34L72.500 32" stroke="#101a2b" strokeWidth="3" /><path fillRule="evenodd" d="M32 28.500Q50 24 68 28.500 69.500 38 65 43.500 58 46 53 41L50 36.500 47 41Q42 46 35 43.500 30.500 38 32 28.500ZM36.500 36.500Q41.800 41.500 47 36.500 41.800 30.500 36.500 36.500ZM53 36.500Q58.200 41.500 63.500 36.500 58.200 30.500 53 36.500Z" fill="#23262f" {...T} strokeWidth="1.500" /></>}
      {(a.cabeca === 'faixa' || a.cabeca === 'jesus') && <><path d="M30 23Q50 15 70 23V31.5Q50 23.5 30 31.5Z" fill="#fff" {...T} strokeWidth="1.8" />{a.cabeca === 'jesus' && <><path id={`${k}f`} d="M31 29.2Q50 21.3 69 29.2" fill="none" /><text fontSize="7" fontWeight="800" fill="#101a2b"><textPath href={`#${k}f`} startOffset="50%" textAnchor="middle" textLength="34" lengthAdjust="spacingAndGlyphs">100% JESUS</textPath></text></>}</>}
      {usa.includes('oculos') && <><path d="M31 33.5L36 34M64 34L69 33.5M47 34.5Q50 32.5 53 34.5" fill="none" {...T} /><Dois><path d="M35 31.5H47.5V37Q46.5 41.5 41 41.5T35 37Z" fill="#101a2b" /><path d="M38 33.5l3.5 0-3 5z" fill="#7cc7ef" opacity=".7" /></Dois></>}
    </>
  );
}
const PAR = { namorada: { a: { ...APARENCIA, corte: 'longo', cor: 2, barba: 'sem', cabeca: 'nada', brinco: 'argola', metal: 'ouro', camisa: 'fora', manga: 'curta', companhia: 'ninguem', pulso: 'livre' }, pele: 1, passeio: '#14b8a6' }, namorado: { a: { ...APARENCIA, corte: 'degrade', cor: 0, barba: 'cheia', cabeca: 'nada', brinco: 'sem', metal: 'ouro', camisa: 'fora', manga: 'comprida', companhia: 'ninguem', pulso: 'livre' }, pele: 3, passeio: '#ff8a3c' } } as const satisfies Record<string, Corpo>;
export const Par = ({ quem }: { quem: keyof typeof PAR }) => <Pessoa {...PAR[quem]} ela={quem === 'namorada'} />;
export function Busto(q: Corpo) { return <svg className="busto" viewBox="8 -8 84 88" aria-hidden="true"><Pessoa {...q} /></svg>; }

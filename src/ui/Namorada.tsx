import type { ReactNode } from 'react';
import { PELES } from '../data/aparencia';

const T = { stroke: '#101a2b', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const PELE = PELES[0]!, LOIRO = '#f4c652', ESCURO = '#cf962f', CLARO = '#ffe59a', PRETO = '#1c1e2b', OURO = '#ffc91f';

/** A namorada, em pé, 100 x 200: loira, vestido preto e salto. */
export function Namorada() {
  const perna = <>
    <path d="M40.500 122Q38.500 146 41 158 40 170 41.800 184H47Q48.600 170 48.400 158 50 144 50 122Z" fill={PELE} {...T} />
<path d="M41.800 180Q41 185 36.500 188.500 32 191 31 194.500H37L47.600 186V180Z" fill={PELE} {...T} strokeWidth="1.600" /><path d="M41.800 176H47.400V183H41.800Z" fill={PELE} />
    <path d="M29.800 195.500Q30 191.500 33.500 189.800 37 193 42 188.500 45.500 185.500 47.300 181.500L49 195.500H47.200L45.800 189Q42.500 191.500 39.500 195.500Z" fill={PRETO} stroke="#101a2b" strokeWidth="1.200" strokeLinejoin="round" />
  </>;
  const olho = <>
    <path d="M37.200 37.200Q41.600 31.200 46.200 37 41.800 40.600 37.200 37.200Z" fill="#fff" /><circle cx="42" cy="36.300" r="2.900" fill="#3f8f6b" /><circle cx="42" cy="36.300" r="1.500" fill="#101a2b" /><circle cx="43.100" cy="35.200" r=".9" fill="#fff" />
    <path d="M46.400 36.800Q41.800 30.800 37.200 36.800L35 34.500M39 33.900L37.400 32" fill="none" {...T} strokeWidth="1.700" />
    <path d="M36.800 30Q41 26.800 46 29.200" fill="none" stroke="#a8742a" strokeWidth="1.900" strokeLinecap="round" />
    <ellipse cx="37.500" cy="43.800" rx="3.800" ry="2.300" fill="#ff6f61" opacity=".28" />
  </>;
  const dois = (x: ReactNode) => <>{x}<g transform="translate(100 0) scale(-1 1)">{x}</g></>;
  return (
    <>
      <path d="M29 30Q27 8 50 8T71 30Q73 46 78 58 83 72 77 85 72 93 64 89L58 62H42L36 89Q28 93 23 85 17 72 22 58 27 46 28 30Z" fill={ESCURO} {...T} />
      {dois(perna)}
      {/* braços: um solto, outro na cintura */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M35.500 69Q29 84 28.500 98T27.500 116" stroke="#101a2b" strokeWidth="11" /><path d="M35.500 69Q29 84 28.500 98T27.500 116" stroke={PELE} strokeWidth="6.800" />
        <path d="M64.500 69Q74 78 77.500 88 73 95 64 99" stroke="#101a2b" strokeWidth="11" /><path d="M64.500 69Q74 78 77.500 88 73 95 64 99" stroke={PELE} strokeWidth="6.800" /><path d="M24.500 109.500l7 .600" stroke={OURO} strokeWidth="2.400" /></g>
      <path d="M43.500 48V59Q36 62 33 67L35 86H65L67 67Q64 62 56.500 59V48Z" fill={PELE} {...T} /><path d="M44.500 53Q50 59 55.500 53V57Q50 61.500 44.500 57Z" fill="#101a2b" opacity=".16" />
      <path d="M36.500 63.500L40 62.300Q42 72 50 78.500 58 72 60 62.300L63.500 63.500Q67 74 64.500 84 61.500 91 61.500 97 69 112 72.500 130 61 135.500 50 135.500T27.500 130Q31 112 38.500 97 38.500 91 35.500 84 33 74 36.500 63.500Z" fill={PRETO} {...T} />
      <path d="M42 103Q37 116 35.500 131M50 104V133M58 103Q63 116 64.500 131M38.500 78Q40 84 41.500 88" fill="none" stroke="#4d556e" strokeWidth="1.500" strokeLinecap="round" />
      <path d="M38.600 95.500Q50 99 61.400 95.500" fill="none" stroke={OURO} strokeWidth="2.200" />
      <path d="M43 61Q50 71 57 61" fill="none" stroke={OURO} strokeWidth="1.200" /><circle cx="50" cy="67" r="1.700" fill={OURO} stroke="#101a2b" strokeWidth=".8" />
      <path d="M32 32Q32 13 50 13T68 32V39Q67 48 59 54 53.500 58 50 58T41 54Q33 48 32 39Z" fill={PELE} {...T} />
      {dois(olho)}
      <path d="M50.600 41.500Q50 43.400 48.500 43" fill="none" {...T} strokeWidth="1.300" opacity=".5" />
      <path d="M44.800 48.200Q47.600 46.300 50 47.300 52.400 46.300 55.200 48.200 53 52.200 50 52.200T44.800 48.200Z" fill="#d92b45" stroke="#7d1530" strokeWidth="1" strokeLinejoin="round" /><path d="M46.300 48.500Q50 49.700 53.700 48.500" fill="none" stroke="#fff" strokeWidth="1.100" strokeLinecap="round" />
      <path d="M59.500 15.500Q55 24 45 26.500 36 29 34 37 33.200 42 33.300 48 34 58 31.500 66 29 75 33 85 24.500 83 22.800 73 22 62 26 52 28.300 44 27.800 34 28 6.500 50 6.500T72.200 34Q71.700 44 74 52 78 62 77.200 73 75.500 83 67 85 71 75 68.500 66 66 58 66.700 48 67.200 37 65.500 29 63 21 59.500 15.500Z" fill={LOIRO} {...T} />
      <path d="M56 12Q36 13 31.500 36M50 21Q40 23 36 28M62 11.500Q68.500 18 69.500 36M29.500 52Q25.500 62 27 73M70.500 52Q74.500 62 73 73" fill="none" stroke={CLARO} strokeWidth="1.900" strokeLinecap="round" />
      {dois(<path d="M33.500 46.500v4.500" stroke="#101a2b" strokeWidth="3.400" strokeLinecap="round" />)}{dois(<path d="M33.500 46.500v4.500" stroke={OURO} strokeWidth="1.700" strokeLinecap="round" />)}
    </>
  );
}

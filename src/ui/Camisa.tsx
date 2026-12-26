import { useId } from 'react';
import { clubeBase, type ClubeBase } from '../data/clubes';
import { letra, uniforme } from '../data/uniformes';

const FORMA = 'M44 12C52 20 68 20 76 12L92 17 116 36 103 56 91 48V118H29V48L17 56 4 36 28 17Z';
/** Segunda cor da camisa, em 120 x 124. */
export const Arte = ({ c }: { c: ClubeBase }) => <>
        {c.arte === 'listras' && <path d="M18 0h12v124H18zM42 0h12v124H42zM66 0h12v124H66zM90 0h12v124H90z" fill={c.c2} />}
        {c.arte === 'cintos' && <path d="M0 20h120v14H0zM0 48h120v14H0zM0 76h120v14H0zM0 104h120v14H0z" fill={c.c2} />}
        {c.arte === 'peito' && <path d="M0 50h120v22H0z" fill={c.c2} />}
        {c.arte === 'faixa' && <path d="M0 92L120 28V52L0 116Z" fill={c.c2} />}
        {c.arte === 'metade' && <path d="M60 0H120V124H60Z" fill={c.c2} />}
</>;
/** Costas da camisa do clube, com nome e número. */
export function Camisa({ clube, nome, numero, capitao }: { clube: string; nome: string; numero: number; capitao: boolean }) {
  const c = clubeBase(clube), k = useId(), u = uniforme(c);
  return (
    <svg className="camisa-grande" viewBox="0 0 120 124" role="img" aria-label={`Camisa ${numero} de ${nome}`}>
      <clipPath id={k}><path d={FORMA} /></clipPath>
      <g clipPath={`url(#${k})`}>
        <rect width="120" height="124" fill={c.c1} />
        <Arte c={c} />
        {u.ombro && <path d="M33 15L9 35M87 15L111 35" stroke={u.ombro} strokeWidth="2.5" />}
        <path d="M4 36L17 56M116 36L103 56" stroke={u.detalhe} strokeWidth="9" /><path d="M44 12C52 20 68 20 76 12" fill="none" stroke={u.detalhe} strokeWidth="9" />
        <path d="M80 0L120 30V124H88Z" fill="#101a2b" opacity=".13" />
        {capitao && <path d="M8 34L24 58 32 53 16 29Z" fill="#ffc91f" stroke="#101a2b" strokeWidth="1.5" />}
      </g>
      <path d={FORMA} fill="none" stroke="#fff6e0" strokeWidth="2.5" strokeLinejoin="round" />
      <g textAnchor="middle" {...letra(c, u)} strokeLinejoin="round" paintOrder="stroke" fontWeight="800">
        <text x="60" y="42" fontSize="13" strokeWidth="4" textLength={nome.length > 9 ? 56 : undefined} lengthAdjust="spacingAndGlyphs">{nome.toUpperCase()}</text>
        <text x="60" y="96" fontSize="56" strokeWidth="7">{numero}</text>
      </g>
    </svg>
  );
}

export function Bola() {
  const gomos = [0, 72, 144, 216, 288];
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><clipPath id="bola-c"><circle r="46" /></clipPath></defs>
      <circle r="46" fill="#fff" /><g clipPath="url(#bola-c)" fill="#101a2b" stroke="#101a2b" strokeWidth="3" strokeLinejoin="round">
        <path d="M0-17L16.2-5.3 10 13.8H-10L-16.2-5.3Z" />
        {gomos.map((g) => <g key={g} transform={`rotate(${g})`}><path d="M0-17V-33" /><path d="M0-33L-13-42-9-56H9L13-42Z" /></g>)}
      </g><circle r="46" fill="none" stroke="#101a2b" strokeWidth="4" /></svg>
  );
}

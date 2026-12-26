/** Vento da falta: a biruta e a seta dizem o lado; quem bate decide quanto mirar para fora. */
import type { CSSProperties } from 'react';
import { lerVento } from '../core/vento';
import type { Situacao } from '../core/tipos';

const FORCA = ['', 'fraco', 'médio', 'forte'] as const;
export function Vento({ s }: { s: Situacao }) {
  const v = lerVento(s);
  if (!v) return null;
  const lado = v.lado > 0 ? 'direita' : 'esquerda', vira = v.lado < 0 ? 'scale(-1 1) translate(-72 0)' : undefined;
  return (
    <div className={`vento f${v.forca}`} key={s.seed} role="status">
      <svg viewBox="0 0 72 54" aria-hidden="true"><g transform={vira}>
        <path d="M10 6V52" stroke="#101a2b" strokeWidth="4" strokeLinecap="round" />
        <g className="biruta" style={{ '--cai': `${[0, 38, 18, 2][v.forca]}deg` } as CSSProperties}>
          <path d="M11 7L64 13V21L11 29Z" fill="#fff" /><path d="M11 7L23 8.400V27.200L11 29ZM35 9.800L47 11.200V23.600L35 25.400ZM58 12.400L64 13V21L58 22Z" fill="#ff5a36" /><path d="M11 7L64 13V21L11 29Z" fill="none" stroke="#101a2b" strokeWidth="2.500" strokeLinejoin="round" />
        </g></g></svg>
      <p aria-hidden="true">Vento <b>{FORCA[v.forca]}</b></p><svg className="rumo" viewBox="0 0 24 16" aria-hidden="true"><path d={v.lado > 0 ? 'M2 8H21M15 2l6 6-6 6' : 'M22 8H3M9 2L3 8l6 6'} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="so-leitor">Vento {FORCA[v.forca]}. Leva a bola para a {lado}</span>
    </div>
  );
}

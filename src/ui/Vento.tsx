/** Vento da falta: a biruta diz o lado, os riscos cruzam o campo e o número diz quanto mirar para fora. */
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
      <p><b>Vento {FORCA[v.forca]}<i aria-hidden="true">{[1, 2, 3].map((n) => <u key={n} className={n <= v.forca ? 'on' : ''} />)}</i></b>Leva a bola {v.cm} cm para a {lado}</p>
    </div>
  );
}
/** Riscos de ar no campo, no sentido e na velocidade do vento. Seguem durante a batida. */
export function Riscos({ s }: { s: Situacao }) {
  const v = lerVento(s);
  if (!v) return null;
  return <div className={`riscos ${v.lado < 0 ? 'volta-esq' : ''}`} aria-hidden="true">{Array.from({ length: 3 + v.forca * 3 }, (_, i) => <i key={i} style={{ top: `${(i * 37) % 100}%`, width: `${46 + ((i * 29) % 50) + v.forca * 12}px`, animationDuration: `${[0, 3.4, 2.2, 1.3][v.forca]! * (0.85 + ((i * 13) % 10) / 30)}s`, animationDelay: `${-((i * 0.61) % 3.4)}s` }} />)}</div>;
}

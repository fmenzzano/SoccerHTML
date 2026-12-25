import { useId } from 'react';
import { clubeBase } from '../data/clubes';
import { selecao } from '../data/selecoes';

const FORMA = 'M20 2C27 5 33 5 37 4V24C37 35 29 42 20 46C11 42 3 35 3 24V4C7 5 13 5 20 2Z';
const estrela = (x: number, y: number, r: number) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.42 : r; return `${(x + Math.cos(a) * d).toFixed(2)} ${(y + Math.sin(a) * d).toFixed(2)}`; }).join('L')}Z`;
/** Bandeira em camadas: faixas (h ou v) e, por cima, uma forma por letra. */
function Bandeira({ d }: { d: string }) {
  return <>{d.split(' ').map((parte) => {
    const [k, v] = parte.split(':') as [string, string], cores = v.split(',').map((x) => `#${x}`), cor = cores[0]!, n = cores.length;
    if (k === 'h' || k === 'v') return <g key={parte}>{cores.map((x, i) => (k === 'h' ? <rect key={i} y={(48 / n) * i} width="40" height={48 / n + 0.2} fill={x} /> : <rect key={i} x={(40 / n) * i} width={40 / n + 0.2} height="48" fill={x} />))}</g>;
    if (k === 'y') return <g key={parte}><path d="M11 22a9 9 0 0 1 18 0z" fill={cores[0]} /><path d="M11 22a9 9 0 0 0 18 0z" fill={cores[1]} /></g>;
    if (k === 'o') return <g key={parte} fill={cor}>{[0, 30, 60].map((g) => <rect key={g} x="14.5" y="18.5" width="11" height="11" transform={`rotate(${g} 20 24)`} />)}</g>;
    if (k === 'm') return <g key={parte} fill={cor}><path d="M22 14a9 9 0 1 0 0 17a7.5 7.5 0 1 1 0-17z" /><path d={estrela(27, 22.5, 4)} /></g>;
    const forma = { d: 'M20 14a9 9 0 1 0 .01 0z', e: 'M20 19a5 5 0 1 0 .01 0z', l: 'M20 7L37 23 20 39 3 23Z', k: 'M0 0H20V20H0Z', a: estrela(11.5, 12, 5.5), s: estrela(20, 23, 8), c: 'M16.5 0h7v19.5H40v7H23.5V48h-7V26.5H0v-7h16.5z', n: 'M10 0h8v18h22v8H18v22h-8V26H0v-8h10z', i: 'M12 0h4v20h24v4H16v24h-4V24H0v-4h12z', p: 'M16 12h8v7h7v8h-7v7h-8v-7H9v-8h7z', x: 'M0 0h6l14 18L34 0h6v4L24 23l16 20v5h-6L20 28 6 48H0v-5l16-20L0 4z', t: 'M0 0L20 23 0 46Z', f: 'M0 36L36 0H40V9L6 48H0Z', r: 'M9 17h22v4H9zM9 26h22v2.5H9z' }[k];
    return <path key={parte} d={forma} fill={cor} />;
  })}</>;
}
export function Escudo({ id, tam = 40 }: { id: string; tam?: number }) {
  const c = clubeBase(id), k = useId(), pais = selecao(id);
  return (
    <svg className="escudo" width={tam} height={tam * 1.2} viewBox="0 0 40 48" role="img" aria-label={c.nome}>
      <clipPath id={k}><path d={FORMA} /></clipPath>
      <g clipPath={`url(#${k})`}>
        {pais ? <Bandeira d={pais.bandeira} /> : <><rect width="40" height="48" fill={c.c1} />
        {c.arte === 'listras' && <path d="M8 0h6v48H8zM20 0h6v48h-6zM32 0h6v48h-6z" fill={c.c2} />}
        {c.arte === 'cintos' && <path d="M0 7h40v7H0zM0 21h40v7H0zM0 35h40v7H0z" fill={c.c2} />}
        {c.arte === 'peito' && <path d="M0 15h40v11H0z" fill={c.c2} />}
        {c.arte === 'faixa' && <path d="M0 32L40 6V18L0 44Z" fill={c.c2} />}
        {c.arte === 'metade' && <path d="M20 0H40V48H20Z" fill={c.c2} />}
        {c.arte === 'liso' && <circle cx="20" cy="21" r="10" fill={c.c2} />}</>}
      </g>
      <path d={FORMA} fill="none" stroke="#101a2b" strokeWidth="3" /><path d={FORMA} fill="none" stroke="#fff6e0" strokeWidth="1" />
    </svg>
  );
}

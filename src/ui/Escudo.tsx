import { useId } from 'react';
import { clubeBase } from '../data/clubes';

const FORMA = 'M20 2C27 5 33 5 37 4V24C37 35 29 42 20 46C11 42 3 35 3 24V4C7 5 13 5 20 2Z';
export function Escudo({ id, tam = 40 }: { id: string; tam?: number }) {
  const c = clubeBase(id), k = useId();
  return (
    <svg className="escudo" width={tam} height={tam * 1.2} viewBox="0 0 40 48" role="img" aria-label={c.nome}>
      <clipPath id={k}><path d={FORMA} /></clipPath>
      <g clipPath={`url(#${k})`}>
        <rect width="40" height="48" fill={c.c1} />
        {c.arte === 'listras' && <path d="M8 0h6v48H8zM20 0h6v48h-6zM32 0h6v48h-6z" fill={c.c2} />}
        {c.arte === 'cintos' && <path d="M0 7h40v7H0zM0 21h40v7H0zM0 35h40v7H0z" fill={c.c2} />}
        {c.arte === 'peito' && <path d="M0 15h40v11H0z" fill={c.c2} />}
        {c.arte === 'faixa' && <path d="M0 32L40 6V18L0 44Z" fill={c.c2} />}
        {c.arte === 'metade' && <path d="M20 0H40V48H20Z" fill={c.c2} />}
        {c.arte === 'liso' && <circle cx="20" cy="21" r="10" fill={c.c2} />}
      </g>
      <path d={FORMA} fill="none" stroke="#101a2b" strokeWidth="3" /><path d={FORMA} fill="none" stroke="#fff6e0" strokeWidth="1" />
    </svg>
  );
}

import type { Encontro } from '../core/vida';

const T = { stroke: '#101a2b', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const Gente = ({ x, y, cor, pele, n = 0 }: { x: number; y: number; cor: string; pele: string; n?: number }) => <g transform={`translate(${x} ${y})`}><g className="pula" style={{ animationDelay: `${n * -0.31}s` }}><path d="M-15 46V26q0-10 15-10t15 10v20z" fill={cor} {...T} /><circle r="12" cy="4" fill={pele} {...T} /></g></g>;
/** Cenário animado de cada atividade da semana. */
export function Cena({ tipo }: { tipo: Encontro }) {
  return (
    <svg className="cena" viewBox="0 0 320 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {tipo === 'tecnico' && <><rect width="320" height="150" fill="#24478a" /><path d="M0 128h320v22H0z" fill="#14315a" />
        <g><rect x="120" y="16" width="176" height="100" rx="5" fill="#2f8f4e" stroke="#fff6e0" strokeWidth="6" /><path d="M208 16v100M208 48a18 18 0 1 0 .1 0M120 42h24v48h-24M296 42h-24v48h24" fill="none" stroke="#fff6e0" strokeOpacity=".7" strokeWidth="2" />
          {[[146, 96], [170, 50], [186, 88]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#ffc91f" stroke="#101a2b" strokeWidth="2" />)}{[[240, 44], [250, 90]].map(([x, y]) => <path key={x} d={`M${x! - 5} ${y! - 5}l10 10m0-10l-10 10`} stroke="#ff5a36" strokeWidth="4" strokeLinecap="round" />)}
          <path className="risca" d="M176 48C204 26 236 58 262 66" fill="none" stroke="#fff6e0" strokeWidth="4" strokeLinecap="round" /></g>
        <Gente x={62} y={74} cor="#101a2b" pele="#c98a5e" /><path d="M48 70q14-14 28 0z" fill="#ff5a36" {...T} /></>}
      {tipo === 'churrasco' && <><rect width="320" height="150" fill="#ffa75c" /><circle cx="262" cy="38" r="22" fill="#fff6e0" /><path d="M0 122h320v28H0z" fill="#0a6f64" />
        <Gente x={44} y={74} cor="#fff6e0" pele="#8a5a3c" n={1} /><Gente x={92} y={80} cor="#24478a" pele="#e8b48a" n={2} /><Gente x={276} y={78} cor="#ffc91f" pele="#5b3a22" n={3} />
        {[154, 184, 212].map((x, i) => <path key={x} className="fumaca" style={{ animationDelay: `${i * -0.9}s` }} d={`M${x} 66q-10-12 0-22t0-22`} fill="none" stroke="#fff6e0" strokeWidth="6" strokeLinecap="round" />)}
        <path d="M136 122l10-34M234 122l-10-34" {...T} strokeWidth={6} /><path d="M126 76h118l-12 30h-94z" fill="#3a2a24" {...T} />{[148, 172, 196, 220].map((x, i) => <path key={x} className="chama" style={{ animationDelay: `${i * -0.2}s` }} d={`M${x - 9} 78q0-14 9-24 9 10 9 24z`} fill="#ff5a36" {...T} strokeWidth={2} />)}
        <path d="M122 74h126" {...T} strokeWidth={5} /><ellipse cx="164" cy="69" rx="14" ry="6" fill="#7a3a22" {...T} /><ellipse cx="206" cy="69" rx="15" ry="6" fill="#8a4a2a" {...T} /></>}
      {tipo === 'evento' && <><rect width="320" height="150" fill="#123c8c" />{[60, 160, 260].map((x) => <path key={x} d={`M${x} 0l-34 110h68z`} fill="#ffc91f" opacity=".14" />)}
        {[34, 118, 206, 288].map((x, i) => <g key={x} className="bandeira" style={{ animationDelay: `${i * -0.45}s`, transformOrigin: `${x}px 100px` }}><path d={`M${x} 100V20`} {...T} strokeWidth={5} stroke="#fff6e0" /><path d={`M${x} 20q18-9 34 0t18 2v28q-10 6-24 0t-28-2z`} fill={i % 2 ? '#ffc91f' : '#14b8a6'} {...T} /></g>)}
        {Array.from({ length: 9 }, (_, i) => <Gente key={i} x={18 + i * 36} y={i % 2 ? 92 : 100} cor={['#ff5a36', '#fff6e0', '#14b8a6'][i % 3]!} pele={['#c98a5e', '#5b3a22', '#e8b48a', '#8a5a3c'][i % 4]!} n={i} />)}</>}
    </svg>
  );
}

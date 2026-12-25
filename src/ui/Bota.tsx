import { useId, type CSSProperties, type ReactNode } from 'react';

/** Desenhos próprios das chuteiras, de lado, com o bico para a direita. Ocupam 220 x 140, com o chão em y = 128. */
const TINTA = '#101a2b';
const T = { stroke: TINTA, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const LISO = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const FORMAS = {
  /** Cano baixo, de cadarço. */
  baixa: { d: 'M34 36Q30 52 33 68Q25 84 32 103Q66 107 104 103Q150 105 200 104Q210 99 205 88Q197 74 171 68Q143 60 119 36Q112 27 102 27Q97 41 74 43Q53 44 47 31Q40 27 34 36Z', boca: 'M47 31Q53 44 74 43Q97 41 102 27Q88 34 74 34Q58 35 47 31Z' },
  /** Meia tricotada até o tornozelo. */
  meia: { d: 'M42 10Q36 40 33 66Q25 84 32 103Q66 107 104 103Q150 105 200 104Q210 99 205 88Q197 74 171 68Q143 60 122 38Q108 24 106 8Q74 3 42 10Z', boca: 'M42 10Q74 3 106 8Q104 14 74 15Q46 16 42 10Z' },
} as const;
type Trava = 'cone' | 'lamina' | 'gasta' | 'mola' | 'energia';

interface Modelo {
  forma?: keyof typeof FORMAS; /** Claro, meio e escuro do cabedal. */ cor: readonly [string, string, string]; /** Mais paradas de cor, da biqueira ao calcanhar. */ furta?: readonly string[];
  sola: string; travas?: string; trava?: Trava; cadarco?: string | null; vidro?: boolean; brilho?: number;
  /** Desenho do couro, recortado no cabedal. */ pele?: ReactNode; /** Por cima do contorno. */ cima?: ReactNode;
}

const raio = (x: number, y: number, k = 1) => `M${x} ${y}l${14 * k} ${-26 * k}l${-2 * k} ${17 * k}h${13 * k}l${-20 * k} ${31 * k}l${4 * k} ${-22 * k}z`;
/** Zona de chute: anéis de borracha em volta do ponto de batida. */
const Alvo = ({ x, y, cores, r = 27 }: { x: number; y: number; cores: readonly [string, string]; r?: number }) => <g transform={`rotate(14 ${x} ${y})`}>{[1, 0.76, 0.52, 0.28].map((k, i) => <ellipse key={k} cx={x} cy={y} rx={r * 1.15 * k} ry={r * 0.8 * k} fill={cores[i % 2]} stroke={TINTA} strokeWidth="1.2" />)}</g>;
const Estrela = ({ x, y, r, cor }: { x: number; y: number; r: number; cor: string }) => <path d={`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`} fill={cor} />;
/** Colmeia de células, para malha e painéis. */
const Colmeia = ({ x, y, n, m, r, cor, grosso = 1.3 }: { x: number; y: number; n: number; m: number; r: number; cor: string; grosso?: number }) => <path d={Array.from({ length: n * m }, (_, i) => { const a = i % n, b = Math.floor(i / n), cx = x + a * r * 1.74 + (b % 2) * r * 0.87, cy = y + b * r * 1.5; return `M${[0, 1, 2, 3, 4, 5].map((k) => `${(cx + r * Math.sin((k * Math.PI) / 3)).toFixed(1)} ${(cy - r * Math.cos((k * Math.PI) / 3)).toFixed(1)}`).join('L')}Z`; }).join('')} {...LISO} stroke={cor} strokeWidth={grosso} />;
const calcanhar = 'M20 58H60Q66 84 54 112H20Z', bico = 'M172 60Q158 84 168 112H215V60Z';

export const MODELOS: Record<string, Modelo> = {
  surrada: { cor: ['#8b867d', '#6b665f', '#47433f'], sola: '#b9a98a', travas: '#8d7f66', trava: 'gasta', cadarco: '#c9bfa8', brilho: 0,
    pele: <><path d={bico} fill="#4f4a45" /><path d={calcanhar} fill="#57524c" /><path d="M60 100q14-12 30-6t26 2 22 8H60z" fill="#7a5a38" opacity=".8" /><path d="M118 72l12 9M126 68l10 9M66 60l14-4M70 68l16-5M150 78l9 12" {...LISO} stroke="#37332f" strokeWidth="1.8" />
      <path d="M84 66l22-5 5 17-21 6z" fill="#a07b4f" stroke={TINTA} strokeWidth="1.6" /><path d="M84 66l22-5 5 17-21 6z" {...LISO} stroke="#fff6e0" strokeWidth="1.6" strokeDasharray="3 3.5" transform="translate(97 72) scale(.8) translate(-97 -72)" /></>,
    cima: <><path d="M178 78Q186 74 197 80 207 87 205 97 195 101 184 96 175 88 178 78Z" fill="#1d1a19" {...T} strokeWidth={2} /><path d="M184 95Q183 84 191 82 201 82 203 90 204 97 198 97Z" fill="#e3b08a" stroke={TINTA} strokeWidth="1.6" /><path d="M194 84Q201 84 202 90 197 92 194 89Z" fill="#fbe3cf" stroke={TINTA} strokeWidth="1" /><path d="M178 79l-6-5M182 97l-7 3M190 77l-1-6M179 88l-7 0" {...LISO} stroke="#c9bfa8" strokeWidth="1.8" />
      <path d="M44 84q8-6 14 1 1 8-7 9-9-1-7-10z" fill="#1d1a19" stroke={TINTA} strokeWidth="1.8" /><path d="M46 85l-5-4M57 86l6-3M52 94l1 5" {...LISO} stroke="#c9bfa8" strokeWidth="1.6" />
      <path d="M112 106Q150 121 203 106L204 101Q160 109 112 104Z" fill="#1d1a19" /><path d="M121 38q14-12 9-22M121 38q18-2 23-13" {...LISO} stroke={TINTA} strokeWidth="5" /><path d="M121 38q14-12 9-22M121 38q18-2 23-13" {...LISO} stroke="#c9bfa8" strokeWidth="2.6" /></> },
  terrao: { cor: ['#b98350', '#8a5a2b', '#5b3817'], sola: '#2a211a', cadarco: '#f0d9a8',
    pele: <><path d={bico} fill="#6b431d" /><path d="M20 92Q60 84 100 94T215 90V112H20Z" fill="#c4622d" /><path d="M76 90q3-9 6 0M112 92q4-12 8 0M146 90q3-8 6 0" fill="#c4622d" /><path d="M58 82L74 62 90 82 106 64 122 82" {...LISO} stroke="#f0d9a8" strokeWidth="5" /></>, cima: <path d="M120 122q-4 8 3 8t5-6M58 124q-5 6 2 7t5-6" fill="#c4622d" stroke={TINTA} strokeWidth="1.4" /> },
  tijolo: { cor: ['#d9694c', '#b0492f', '#742a18'], sola: '#3a3f4b',
    pele: <><path d="M20 58H215M20 70H215M20 82H215M20 94H215M50 58v12M84 58v12M118 58v12M34 70v12M68 70v12M102 70v12M136 70v12M170 70v12M50 82v12M84 82v12M118 82v12M152 82v12M186 82v12M34 94v12M68 94v12M102 94v12M136 94v12M170 94v12" {...LISO} stroke="#f0c9b4" strokeWidth="1.8" /><path d="M166 62Q156 84 164 112H215V60Z" fill="#59616f" /><path d="M180 78h14M178 88h20" {...LISO} stroke="#9aa5b5" strokeWidth="3" /></> },
  sabonete: { cor: ['#d5f1ff', '#7cc7ef', '#3d8fc0'], sola: '#ffffff', travas: '#f29ac0', cadarco: '#ffffff', brilho: 1.3,
    pele: <><path d="M20 90Q50 76 84 90T150 86 215 84V112H20Z" fill="#f29ac0" /><path d="M20 90Q50 76 84 90T150 86 215 84" {...LISO} stroke="#fff" strokeWidth="4" />{[[58, 66, 6], [76, 74, 4], [92, 62, 7], [118, 74, 5], [142, 78, 4], [48, 84, 4]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#fff" opacity=".55" stroke="#fff" /><circle cx={x! - r! * 0.3} cy={y! - r! * 0.3} r={r! * 0.28} fill="#fff" /></g>)}</>, cima: <g fill="#e9f8ff" fillOpacity=".7" stroke={TINTA} strokeWidth="1.5"><circle cx="20" cy="66" r="6" /><circle cx="11" cy="52" r="4" /><circle cx="22" cy="44" r="3" /></g> },
  padrao: { cor: ['#fffaf0', '#f0e2c0', '#c9b485'], sola: '#17171f', cadarco: '#17171f',
    pele: <><path d={calcanhar} fill="#17171f" /><path d="M72 108L98 56H110L88 108ZM96 108L120 58 130 64 112 108Z" fill="#17171f" /><path d={bico} fill="#e2cf9f" /></> },
  canhao: { cor: ['#ff8a5e', '#e8482a', '#9c2109'], sola: '#17171f', travas: '#ffc91f', cadarco: '#17171f',
    pele: <><path d={calcanhar} fill="#17171f" /><path d="M66 112Q72 74 124 72 106 84 130 86 116 94 146 96 130 104 140 112Z" fill="#ffc91f" /><path d="M66 112Q78 86 108 84 98 94 116 96 106 104 112 112Z" fill="#fff6e0" /><path d={bico} fill="#7a1a06" /><path d="M182 78h12M180 86h18M180 94h20" {...LISO} stroke="#ff8a5e" strokeWidth="2.6" /></> },
  pincel: { cor: ['#b893ff', '#8a4fff', '#4c1cb0'], sola: '#ffffff', cadarco: '#ffffff',
    pele: <g {...LISO} strokeWidth="8"><path d="M40 100Q80 60 126 84T206 84" stroke="#ff5fa8" /><path d="M36 88Q80 48 128 72T206 74" stroke="#ffc91f" /><path d="M46 110Q86 74 128 96T206 96" stroke="#3ef0c8" /></g>, cima: <g stroke={TINTA} strokeWidth="1.2"><circle cx="14" cy="80" r="4" fill="#ff5fa8" /><circle cx="22" cy="94" r="3" fill="#3ef0c8" /><circle cx="18" cy="66" r="2.6" fill="#ffc91f" /></g> },
  relampago: { cor: ['#fff08a', '#ffc91f', '#d68a00'], sola: '#17171f', trava: 'lamina', cadarco: '#17171f', brilho: 1.2,
    pele: <><path d={calcanhar} fill="#17171f" /><path d={raio(78, 82, 1.35)} fill="#17171f" /><path d={raio(112, 90, 1.05)} fill="#17171f" /><path d={raio(146, 96, 0.8)} fill="#17171f" /><path d={raio(40, 88, 0.8)} fill="#ffc91f" /></> },
  garcom: { cor: ['#5fd6a2', '#1f9e6a', '#0b5a3a'], sola: '#ffffff', travas: '#17171f', cadarco: '#ffffff',
    pele: <><path d="M20 112V92Q90 98 120 74T215 78V88Q160 80 132 92T60 112Z" fill="#fff" /><path d="M20 112V102Q100 104 126 84T215 86V92Q160 88 138 98T80 112Z" fill="#17171f" /><path d="M52 66l12-7v14zM76 66l-12-7v14z" fill="#17171f" stroke="#fff" strokeWidth="1.2" /></> },
  pontaria: { cor: ['#ff7a6c', '#d9261c', '#8a0f0a'], sola: '#ffffff', travas: '#d9261c', cadarco: '#ffffff',
    pele: <><path d={calcanhar} fill="#ffffff" /><Alvo x={150} y={86} r={25} cores={['#ffffff', '#d9261c']} /><path d="M150 58v14M150 100v14M116 86h14M172 86h14" {...LISO} stroke={TINTA} strokeWidth="2.4" /></> },
  ventania: { cor: ['#8ff5e8', '#12c2ae', '#067267'], sola: '#ffffff', trava: 'lamina', travas: '#0b3d4a', cadarco: '#0b3d4a', brilho: 1.2,
    pele: <g {...LISO} stroke="#fff"><path d="M20 72H104Q122 72 120 62T106 60" strokeWidth="6" /><path d="M20 86H150Q168 86 166 76T152 74" strokeWidth="6" /><path d="M20 99H186" strokeWidth="5" /><path d="M20 79H90M20 93H130" stroke="#0b3d4a" strokeWidth="2.4" /></g> },
  gelo: { cor: ['#ffffff', '#bfe6ff', '#5fa8dc'], sola: '#2f6fb0', travas: '#dff4ff', cadarco: '#2f6fb0', brilho: 1.3,
    pele: <><path d="M20 112V74L44 92 58 70 78 98 96 74 116 100 134 78 156 102 176 80 215 100V112Z" fill="#6fb8ec" /><path d="M20 112V90L44 102 60 86 78 108 98 90 116 110 138 92 160 110 180 94 215 110V112Z" fill="#2f6fb0" /><path d="M58 70L62 98M96 74L100 100M134 78L138 100M176 80L180 102" {...LISO} stroke="#fff" strokeWidth="1.6" /></>, cima: <g fill="#dff4ff" stroke={TINTA} strokeWidth="1.6"><path d="M52 105l5 14 5-14zM104 106l4 11 4-11zM150 107l4 12 5-12z" /></g> },
  completa: { cor: ['#6fb0ea', '#2a6fb0', '#123e6b'], sola: '#ffc91f', travas: '#17171f', cadarco: '#ffc91f',
    pele: <><path d={calcanhar} fill="#ffc91f" /><path d="M62 112L78 50H100L84 112Z" fill="#fff" /><path d="M94 112L112 54 130 58 116 112Z" fill="#d9261c" /><path d={bico} fill="#17171f" /><path d="M126 112Q124 88 144 62L158 66Q142 88 146 112Z" fill="#1f9e6a" /></> },
  teia: { forma: 'meia', cor: ['#a99bff', '#6c5ce7', '#33268f'], sola: '#d9ff3f', travas: '#d9ff3f', trava: 'lamina', cadarco: null,
    pele: <><Colmeia x={26} y={14} n={14} m={12} r={8} cor="#d9ff3f" grosso={1.2} /><path d="M20 112V94Q110 102 215 88V112Z" fill="#33268f" /><path d="M38 24Q74 16 108 22" {...LISO} stroke="#d9ff3f" strokeWidth="4" /></> },
  mola: { cor: ['#ffb27a', '#ff6a1a', '#b03800'], sola: '#17171f', travas: '#17171f', trava: 'mola', cadarco: '#17171f', brilho: 1.2,
    pele: <><path d="M66 112Q84 60 120 62 104 84 112 112Z" fill="#17171f" /><path d="M124 112Q128 80 160 72 148 90 154 112Z" fill="#fff" /><path d={bico} fill="#e04f00" /><Colmeia x={174} y={72} n={4} m={4} r={6} cor="#ffd0a8" /></> },
  canhaopro: { cor: ['#ff5a48', '#a3140a', '#4a0502'], sola: '#c9d2de', travas: '#17171f', cadarco: '#17171f', brilho: 1.3,
    pele: <><path d={calcanhar} fill="#17171f" /><path d="M56 112Q64 84 84 70L78 88 104 62 96 86 126 74 112 112Z" fill="#17171f" /><path d="M70 112Q80 92 92 84L90 98 108 84 102 112Z" fill="#ff8a1f" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${134 + i * 15} 112Q${130 + i * 15} 88 ${142 + i * 15} ${66 + i * 4}`} {...LISO} stroke="#17171f" strokeWidth="8" />)}{[0, 1, 2, 3].map((i) => <path key={i} d={`M${134 + i * 15} 112Q${130 + i * 15} 88 ${142 + i * 15} ${66 + i * 4}`} {...LISO} stroke="#ff5a48" strokeWidth="2.4" />)}</> },
  pincelpro: { cor: ['#fff0a8', '#d4a017', '#7d5500'], sola: '#4c1cb0', travas: '#d4a017', cadarco: '#4c1cb0', brilho: 1.5,
    pele: <><path d={calcanhar} fill="#4c1cb0" /><g {...LISO}><path d="M46 104Q84 58 128 84T206 88" stroke="#4c1cb0" strokeWidth="13" /><path d="M46 104Q84 58 128 84T206 88" stroke="#ff5fa8" strokeWidth="6" /><path d="M60 108Q96 78 134 98T206 98" stroke="#fff" strokeWidth="3" /></g></>, cima: <Estrela x={162} y={52} r={9} cor="#fff" /> },
  maestro: { cor: ['#5b8cff', '#0b3d91', '#041a45'], sola: '#e8c25a', travas: '#e8c25a', cadarco: '#ffffff', brilho: 1.3,
    pele: <><g {...LISO} stroke="#e8c25a" strokeWidth="1.8">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M20 ${76 + i * 6}Q80 ${54 + i * 6} 130 ${76 + i * 5}T215 ${76 + i * 5}`} />)}</g><g fill="#fff" stroke="#fff" strokeWidth="2.4"><ellipse cx="82" cy="86" rx="5" ry="3.8" /><path d="M86 85V64l16 4v19" fill="none" /><ellipse cx="98" cy="88" rx="5" ry="3.8" /><ellipse cx="146" cy="94" rx="5" ry="3.8" /><path d="M150 93V74" /></g><path d={calcanhar} fill="#e8c25a" /></> },
  cometa: { cor: ['#ffd0ee', '#ff7ac8', '#a81f80'], sola: '#2a0f4a', travas: '#ffd23f', trava: 'lamina', cadarco: null, brilho: 1.4,
    pele: <><path d="M20 112V64Q90 62 178 90 90 88 20 112Z" fill="#2a0f4a" /><path d="M20 100Q80 78 178 90 90 92 20 112Z" fill="#7a2ad0" /><path d="M20 78Q100 74 178 89" {...LISO} stroke="#ffd23f" strokeWidth="4" /><circle cx="180" cy="90" r="11" fill="#ffd23f" /><circle cx="180" cy="90" r="6" fill="#fff" /><Estrela x={58} y={74} r={6} cor="#fff" /><Estrela x={92} y={100} r={5} cor="#fff" /></> },
  carbono: { cor: ['#5b6172', '#23262f', '#0b0c10'], sola: '#ff3b30', travas: '#ff3b30', trava: 'lamina', cadarco: null, brilho: 1.4,
    pele: <><g stroke="#4a5060" strokeWidth="4">{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${i * 13 - 50} 112l70-90`} strokeDasharray="5 5" strokeDashoffset={(i % 2) * 5} />)}</g><path d="M60 112Q80 74 215 76V84Q96 84 78 112Z" fill="#ff3b30" /><path d="M88 112Q104 92 215 90V94Q116 98 100 112Z" fill="#fff" /><path d="M36 56l22-3M34 64l24-3M32 72l24-3" {...LISO} stroke="#ff3b30" strokeWidth="3" /></>, cima: <path d="M100 118Q140 110 192 113" {...LISO} stroke="#fff" strokeWidth="2" /> },
  radar: { forma: 'meia', cor: ['#2f6f8f', '#0e2a3f', '#04101a'], sola: '#33f0a5', trava: 'energia', travas: '#33f0a5', cadarco: null, brilho: 1.2,
    pele: <><g {...LISO} stroke="#33f0a5" strokeWidth="2"><path d="M46 104V84H70L84 70H112M60 108V96H92L106 82H140L150 90H196M40 60H62L74 48H96" /></g><g fill="#33f0a5"><circle cx="112" cy="70" r="3.6" /><circle cx="196" cy="90" r="3.6" /><circle cx="96" cy="48" r="3.6" /></g><circle cx="150" cy="82" r="0" /><g transform="translate(74 30)"><circle r="13" fill="#04101a" stroke="#33f0a5" strokeWidth="2" /><circle r="7.5" fill="none" stroke="#33f0a5" strokeWidth="1.2" /><path d="M0 0L9 -8A12 12 0 0 1 12 0Z" fill="#33f0a5" /></g></> },
  ima: { cor: ['#ff7f8f', '#e02440', '#80061c'], sola: '#dfe6ee', travas: '#8793a5', cadarco: null, brilho: 1.4,
    pele: <><path d={calcanhar} fill="#dfe6ee" /><g {...LISO}><path d="M196 74H156Q134 74 134 88T156 102H200" stroke="#17171f" strokeWidth="17" /><path d="M196 74H156Q134 74 134 88T156 102H200" stroke="#dfe6ee" strokeWidth="11" /><path d="M156 74Q134 74 134 88T156 102" stroke="#e02440" strokeWidth="11" /></g><g {...LISO} stroke="#fff" strokeWidth="2"><path d="M118 70Q106 88 118 106M106 66Q90 88 106 110M94 62Q74 88 94 114" /></g></> },
  plasma: { forma: 'meia', cor: ['#c58bff', '#5a1cff', '#1a0560'], sola: '#ff4fd8', travas: '#ff4fd8', trava: 'energia', cadarco: null, brilho: 1.3,
    pele: <><path d="M20 112V80Q60 100 88 76T140 84 215 74V112Z" fill="#ff4fd8" /><path d="M20 112V92Q62 108 92 88T146 94 215 86V112Z" fill="#ffb347" /><path d="M20 112V102Q62 112 96 99T150 103 215 97V112Z" fill="#fff6c8" /><g {...LISO} stroke="#fff"><path d="M50 20l8 16-10 10 14 14" strokeWidth="2.6" /><path d="M92 26l-8 14 14 8-6 14" strokeWidth="2.6" /></g></> },
  aurora: { cor: ['#aef7ff', '#48d6c8', '#7a4fff'], furta: ['#7a4fff', '#3aa8ff', '#48f0b8', '#fff08a', '#ff8ad8'], sola: '#ffffff', travas: '#ff8ad8', trava: 'lamina', cadarco: null, brilho: 1.5,
    pele: <><path d="M64 108L82 52 112 74 96 108ZM112 74L150 66 136 104 96 108Z" fill="#fff" opacity=".3" /><path d="M150 66L186 78 172 106 136 104Z" fill="#fff" opacity=".16" /><path d="M64 108L82 52 112 74 96 108M112 74L150 66 136 104 96 108M150 66L186 78 172 106 136 104M82 52L40 64 64 108" {...LISO} stroke="#fff" strokeWidth="1.8" /></>, cima: <><Estrela x={168} y={48} r={9} cor="#ff8ad8" /><Estrela x={188} y={62} r={5} cor="#48d6c8" /></> },
  camisa10: { cor: ['#fff6b8', '#ffc400', '#a86400'], sola: '#17171f', travas: '#ffc400', cadarco: '#17171f', brilho: 1.7,
    pele: <><path d="M20 50H62Q74 82 58 112H20Z" fill="#17171f" /><path d="M58 50Q74 82 56 112" {...LISO} stroke="#fff6b8" strokeWidth="2.4" /><path d="M76 112Q80 82 108 58L120 62Q96 84 92 112Z" fill="#17171f" /><path d="M100 112Q104 90 122 74" {...LISO} stroke="#17171f" strokeWidth="3.4" /><Alvo x={156} y={87} r={30} cores={['#17171f', '#ffd84a']} /><path d="M36 70l5 5 5-8 5 8 5-5-2 14H38z" fill="#ffc400" /></>, cima: <><Estrela x={150} y={42} r={11} cor="#fff" /><Estrela x={170} y={54} r={6} cor="#ffe27a" /></> },
  fantasma: { cor: ['#ffffff', '#cfeaf5', '#86bcd6'], vidro: true, sola: '#3ef0ff', travas: '#3ef0ff', trava: 'energia', cadarco: null, brilho: 1.5,
    pele: <><path d="M48 40Q50 66 46 88 56 100 90 97 150 100 186 96 192 86 168 80 136 72 104 40Z" fill="#fff" opacity=".6" /><g {...LISO} stroke="#2fa9c9" strokeWidth="1.6"><path d="M40 70Q100 50 200 92M40 84Q100 66 200 98M40 96Q100 84 180 104M64 44Q58 80 66 106M90 40Q86 76 98 106M118 46Q118 80 130 106M146 62Q150 84 160 106" /></g><path d="M20 112V101Q110 106 215 98V112Z" fill="#3ef0ff" /></>, cima: <Estrela x={172} y={52} r={9} cor="#3ef0ff" /> },
  titanio: { cor: ['#f4f8ff', '#9aa7b8', '#3f4a5c'], furta: ['#5b6880', '#dfe8f4', '#8b98ab', '#f4f8ff', '#6b7890'], sola: '#ff5a1f', travas: '#3f4a5c', trava: 'mola', cadarco: null, brilho: 1.7,
    pele: <><path d="M20 82L62 74 74 112H20Z" fill="#2b3445" /><path d="M80 112L98 56 124 64 112 112ZM120 112L132 68 158 74 150 112ZM158 112L166 76 188 82 184 112Z" fill="#2b3445" opacity=".9" /><path d="M86 108L102 60M126 108L136 72M163 108L170 80" {...LISO} stroke="#ff5a1f" strokeWidth="3.4" /><g fill="#f4f8ff" stroke={TINTA} strokeWidth="1"><circle cx="70" cy="60" r="2.6" /><circle cx="40" cy="60" r="2.6" /><circle cx="196" cy="92" r="2.6" /></g></>, cima: <Estrela x={150} y={48} r={10} cor="#fff" /> },
  orbita: { forma: 'meia', cor: ['#6a5cff', '#1b1464', '#070420'], sola: '#ffd23f', travas: '#ffd23f', trava: 'energia', cadarco: null, brilho: 1.2,
    pele: <><path d="M30 104Q70 60 210 100" {...LISO} stroke="#8a3dff" strokeWidth="16" opacity=".55" />{[[54, 24], [90, 20], [66, 44], [100, 56], [46, 58], [58, 94], [126, 98], [196, 94], [176, 80], [84, 100]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.4 : 2.4} fill="#fff" />)}<circle cx="128" cy="76" r="14" fill="#ff8a3d" /><path d="M115 72Q128 78 141 71M116 81Q130 86 140 81" {...LISO} stroke="#ffd9a0" strokeWidth="2.6" /><ellipse cx="128" cy="76" rx="27" ry="6.5" fill="none" stroke="#ffd23f" strokeWidth="3" transform="rotate(-16 128 76)" /><path d="M115 73Q128 66 141 71L140 66Q128 58 116 67Z" fill="#ff8a3d" /></>, cima: <g fill="none" stroke="#3ef0ff" strokeWidth="2.4" opacity=".9"><ellipse cx="112" cy="126" rx="58" ry="4" /><ellipse cx="112" cy="131" rx="34" ry="2.6" /></g> },
  eterna: { cor: ['#ffffff', '#f7f3e8', '#cbbd95'], furta: ['#e4d6ac', '#ffffff', '#fff6d8', '#ffffff', '#ffe9a8'], sola: '#ffc91f', travas: '#ffc91f', trava: 'energia', cadarco: null, brilho: 1.7,
    pele: <><Alvo x={162} y={89} r={24} cores={['#ffc91f', '#fffdf4']} /><path d="M20 112Q50 100 132 104 90 92 60 94L118 88Q86 80 54 84L104 74Q74 70 46 74L90 60Q60 58 34 64Z" fill="#ffc91f" stroke="#a86400" strokeWidth="1.6" /></>, cima: <><path d="M34 50Q14 46 4 24 24 28 32 38 20 22 24 8 38 20 40 36Z" fill="#fff6d8" {...T} strokeWidth={2} /><path d="M32 44Q18 38 12 30M36 38Q29 26 29 18" {...LISO} stroke="#ffc91f" strokeWidth="2.4" /><Estrela x={150} y={42} r={12} cor="#ffe27a" /><Estrela x={174} y={56} r={6} cor="#fff" /><Estrela x={128} y={22} r={6} cor="#fff" /></> },
};

function Travas({ tipo, cor }: { tipo: Trava; cor: string }) {
  if (tipo === 'gasta') return <g fill={cor} {...T} strokeWidth={2.2}><path d="M42 108h13l-2 9h-8zM66 109h12l-3 12h-6zM132 109h12l-2 7h-7zM176 108h12l-3 11h-6z" /></g>;
  if (tipo === 'mola') return <>{[0, 1].map((i) => <path key={i} d="M38 108L50 124 58 108 70 124 78 109" {...LISO} stroke={i ? '#dfe6ee' : TINTA} strokeWidth={i ? 4 : 8.5} />)}<path d="M34 122H82V127H34Z" fill={cor} {...T} strokeWidth={2.2} /><g fill={cor} {...T} strokeWidth={2.2}><path d="M124 108h16l-5 18h-7zM152 108h16l-5 18h-7zM180 107h15l-5 17h-6z" /></g></>;
  if (tipo === 'lamina' || tipo === 'energia') return <g fill={cor} {...T} strokeWidth={2.2}><path d="M36 107H58L50 127H42ZM64 108H84L74 125H67ZM122 108H142L130 127H123ZM148 108H168L156 127H149ZM174 107H194L182 125H175Z" />{tipo === 'energia' && <path d="M42 111h9M69 112h8M126 112h9M152 112h9M178 111h9" stroke="#fff" strokeWidth="2.6" />}</g>;
  return <g fill={cor} {...T} strokeWidth={2.2}><path d="M39 107h15l-3 19h-9zM62 108h15l-3 18h-9zM122 108h15l-3 18h-9zM148 108h15l-3 18h-9zM175 107h15l-3 18h-9z" /></g>;
}

export function Bota({ id, className = '', style }: { id: string; className?: string; style?: CSSProperties }) {
  const k = useId(), m = MODELOS[id] ?? MODELOS.surrada!, f = FORMAS[m.forma ?? 'baixa'], b = m.brilho ?? 1, [claro, meio, escuro] = m.cor;
  return (
    <svg className={`bota ${className}`} style={style} viewBox="0 0 220 140" aria-hidden="true">
      <defs>
        <linearGradient id={k} x1="0" y1="0" x2={m.furta ? '1' : '.25'} y2={m.furta ? '.35' : '1'}>{(m.furta ?? [claro, meio, escuro]).map((c, i, l) => <stop key={i} offset={i / (l.length - 1)} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${k}s`} x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stopColor={TINTA} stopOpacity="0" /><stop offset="1" stopColor={TINTA} stopOpacity=".45" /></linearGradient>
        <clipPath id={`${k}c`}><path d={f.d} /></clipPath>
      </defs>
      <ellipse cx="114" cy="128" rx="96" ry="6" fill={TINTA} opacity=".22" />
      <Travas tipo={m.trava ?? 'cone'} cor={m.travas ?? m.sola} />
      <path d="M29 98Q66 105 104 100Q150 103 206 97Q212 105 200 110Q150 113 108 109Q72 115 38 111Q26 108 29 98Z" fill={m.sola} {...T} />
      <path d={f.d} fill={`url(#${k})`} fillOpacity={m.vidro ? 0.62 : 1} />
      <g clipPath={`url(#${k}c)`}>
        {m.pele}
        <path d={f.d} fill={`url(#${k}s)`} />
        {b > 0 && <><path d="M112 40Q140 66 172 74 192 79 199 90 178 80 158 77 130 70 106 46Z" fill="#fff" opacity={Math.min(0.75, 0.42 * b)} /><path d="M38 40Q35 56 38 70" {...LISO} stroke="#fff" strokeWidth="3.5" opacity={Math.min(0.8, 0.45 * b)} />{b > 1.25 && <path d="M96 44L70 108H78L104 48ZM110 54L88 108H91L113 57Z" fill="#fff" opacity=".28" />}</>}
      </g>
      <path d={f.boca} fill={m.forma === 'meia' ? escuro : TINTA} opacity={m.vidro ? 0.45 : 1} />
      <path d={f.d} fill="none" {...T} />
      {m.cadarco && <><path d="M101 29Q106 24 113 28L158 65Q146 66 138 63 116 50 101 29Z" fill={escuro} {...T} strokeWidth={2} />{[[107, 34], [116, 42], [126, 50], [137, 57]].map(([x, y]) => <g key={x} {...LISO}><path d={`M${x! - 6} ${y! + 7}L${x! + 7} ${y! - 4}`} stroke={TINTA} strokeWidth="6.5" /><path d={`M${x! - 6} ${y! + 7}L${x! + 7} ${y! - 4}`} stroke={m.cadarco!} strokeWidth="3.6" /></g>)}</>}
      {m.cima}
    </svg>
  );
}

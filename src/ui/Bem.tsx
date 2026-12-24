/** Desenhos próprios da moradia e do carro. */
const T = { stroke: '#101a2b', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const Janelas = ({ xs, ys, l = 7, a = 8 }: { xs: number[]; ys: number[]; l?: number; a?: number }) => <>{ys.flatMap((y) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width={l} height={a} fill="#ffc91f" {...T} strokeWidth={1.8} />))}</>;
const CASA = [
  <><path d="M14 26h60v32H14z" fill="#d9a679" {...T} /><path d="M9 26l8-13h54l8 13z" fill="#a24a2a" {...T} /><Janelas xs={[20, 34, 62]} ys={[34]} /><path d="M48 58V38h9v20z" fill="#5b3a22" {...T} /></>,
  <><path d="M20 30h48v28H20z" fill="#fff6e0" {...T} /><path d="M13 31L44 10l31 21z" fill="#ff5a36" {...T} /><Janelas xs={[26, 53]} ys={[37]} l={9} /><path d="M39 58V39h10v19z" fill="#0a6f64" {...T} /></>,
  <><path d="M27 6h34v52H27z" fill="#8fc7e8" {...T} /><Janelas xs={[33, 48]} ys={[12, 25, 38]} /><path d="M39 58v-8h10v8z" fill="#14315a" {...T} /></>,
  <><path d="M23 20h42v38H23z" fill="#fff6e0" {...T} /><path d="M31 6h26v14H31z" fill="#14b8a6" {...T} /><path d="M18 20h52" fill="none" {...T} strokeWidth={4} /><Janelas xs={[29, 41, 53]} ys={[27, 41]} /><path d="M64 19c0-7 2-10 7-11M64 14c-1-4-3-5-6-5" fill="none" stroke="#0a6f64" strokeWidth="3" strokeLinecap="round" /></>,
];
const Rodas = ({ a, b }: { a: number; b: number }) => <>{[a, b].map((x) => <g key={x}><circle cx={x} cy="51" r="7" fill="#101a2b" /><circle cx={x} cy="51" r="2.8" fill="#c3cee0" /></g>)}</>;
const CARRO = [
  <><rect x="8" y="14" width="72" height="36" rx="5" fill="#ff5a36" {...T} /><Janelas xs={[14, 28, 42, 56]} ys={[20]} l={10} a={11} /><path d="M8 39h72" fill="none" {...T} /><Rodas a={24} b={64} /></>,
  <><path d="M12 50V37l10-3 9-14h26l9 14 10 4v12z" fill="#7cc7ef" {...T} /><path d="M29 34l6-9h8v9zM47 34v-9h8l5 9z" fill="#fff6e0" {...T} /><Rodas a={27} b={62} /></>,
  <><path d="M6 50V38l14-4 11-12h26l13 12 12 4v12z" fill="#24478a" {...T} /><path d="M27 34l8-7h9v7zM48 34v-7h8l8 7z" fill="#fff6e0" {...T} /><Rodas a={24} b={66} /></>,
  <><path d="M4 50V42l18-6 16-11h18l12 11 16 5v9z" fill="#ffc91f" {...T} /><path d="M34 36l9-7h9v7zM56 36v-7l8 7z" fill="#14315a" {...T} /><path d="M72 34h12" fill="none" {...T} strokeWidth={4} /><Rodas a={23} b={67} /></>,
];
export function Bem({ tipo, n }: { tipo: 'casa' | 'carro'; n: number }) {
  return <svg className="bem" viewBox="0 0 88 64" aria-hidden="true"><path d="M2 58.5h84" stroke="#101a2b" strokeWidth="2.4" strokeLinecap="round" />{(tipo === 'casa' ? CASA : CARRO)[n]}</svg>;
}

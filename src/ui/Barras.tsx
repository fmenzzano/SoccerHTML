import { useEffect, useState, type CSSProperties } from 'react';

const pc = (v: number, max = 100) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;
/** Vermelho vazio, amarelo no meio, verde cheio. */
export const corDe = (v: number) => { const k = Math.max(0, Math.min(100, v)) / 100; return `hsl(${Math.round(8 + k * 142)} ${Math.round(82 - k * 12)}% ${Math.round(56 - k * 12)}%)`; };
export function Barra({ v, rotulo, baixo = 35 }: { v: number; rotulo: string; baixo?: number }) {
  return <div className="barra" role="meter" aria-label={rotulo} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}><span>{rotulo}</span><i><b className={v < baixo ? 'baixo' : ''} style={{ width: `${v}%`, background: v < baixo ? undefined : corDe(v) }} /></i><em>{Math.round(v)}%</em></div>;
}
/** Energia no jogo: a parte listrada é o que este ritmo ainda vai gastar até o apito. */
export function Folego({ v, fim, ritmo, cada }: { v: number; fim: number; ritmo: 1 | 2 | 3; /** Minutos entre um lance seu e outro. */ cada: number }) {
  const cansado = v < 55;
  return (
    <div className={`folego ${cansado ? 'cansado' : ''}`}><p><span>Energia</span><em>{Math.round(v)}%</em></p>
      <i role="meter" aria-label="Energia" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}><s style={{ width: pc(v) }} /><b style={{ width: pc(fim) }} /></i>
      <small className={`r${ritmo}`}><b aria-hidden="true">{'▼'.repeat(ritmo)}</b>Um lance a cada {cada} min. {cansado ? 'Cansado, você erra mais' : `Termina com ${Math.round(fim)}%`}</small></div>
  );
}
/** Barra que anda de onde estava até onde chegou, com o número e quanto mudou. Fica mais verde quanto mais cheia. `ordem` atrasa cada uma. */
export function Cresce({ rotulo, de, para, ordem = 0, sufixo = '' }: { rotulo: string; de: number; para: number; ordem?: number; sufixo?: string }) {
  const a = Math.round(de), b = Math.round(para), d = b - a, cai = para < de, espera = 500 + ordem * 550;
  const vars = { '--de': pc(de), width: pc(para), background: corDe(para) } as CSSProperties;
  return (
    <div className="cresce" style={{ '--espera': `${espera}ms` } as CSSProperties}><span>{rotulo}</span>
      <b className={d < 0 ? 'menos' : d > 0 ? 'mais' : 'igual'} aria-label={d > 0 ? `subiu ${d}` : d < 0 ? `caiu ${-d}` : 'igual'}>{d > 0 ? `▲ ${d}` : d < 0 ? `▼ ${-d}` : '='}</b>
      <strong><Conta de={a} ate={b} espera={espera} mostra={(n) => `${Math.round(n)}${sufixo}`} /></strong>
      <i role="img" aria-label={`${rotulo}: ${b} de 100`}>{cai && <s className="rastro" style={{ width: pc(de) }} />}<u style={vars} />{!cai && d > 0 && <s className="era" style={{ left: pc(de) }} />}</i></div>
  );
}
/** Meta com um risco no ponto a alcançar. */
export function Falta({ nome, v, meta, feito }: { nome: string; v: number; meta: number; feito: boolean }) {
  return <div className={`falta-item ${feito ? 'feito-item' : ''}`} role="img" aria-label={`${nome}: ${feito ? 'feito' : `${v} de ${meta}`}`}><span>{nome}</span><i><b style={{ width: pc(v, meta), background: corDe((v / meta) * 100) }} /></i><em>{feito ? '✓' : ''}</em></div>;
}

const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Número que sobe até o valor. */
export function Conta({ de = 0, ate, ms = 900, espera = 0, mostra }: { de?: number; ate: number; ms?: number; espera?: number; mostra: (n: number) => string }) {
  const [v, setV] = useState(() => (parado() ? ate : de));
  useEffect(() => {
    if (parado()) return;
    let id = 0;
    const t0 = performance.now() + espera, passo = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / ms));
      setV(de + (ate - de) * (1 - (1 - k) ** 3));
      if (k < 1) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [de, ate, ms, espera]);
  return <>{mostra(v)}</>;
}

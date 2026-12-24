import { useEffect, useState } from 'react';
import { PADRAO, T, type Tuning } from '../config/tuning';
import * as L from './loja';

/** Painel de calibragem, só com ?debug=1. Mudanças valem no próximo lance e ficam salvas no aparelho. */
const CHAVE = 'camisa10-ajuste';
type Grupo = Record<string, number | [number, number]>;
const vivo = T as unknown as Record<string, Grupo>;
const padrao = PADRAO as unknown as Record<string, Grupo>;

function diferencas(): Record<string, Grupo> {
  const d: Record<string, Grupo> = {};
  for (const g of Object.keys(padrao)) for (const k of Object.keys(padrao[g]!)) {
    if (JSON.stringify(vivo[g]![k]) !== JSON.stringify(padrao[g]![k])) (d[g] ??= {})[k] = vivo[g]![k]!;
  }
  return d;
}
function aplicar(d: Record<string, Grupo>): void {
  for (const g of Object.keys(d)) for (const k of Object.keys(d[g]!)) if (padrao[g]?.[k] !== undefined) vivo[g]![k] = d[g]![k]!;
}
try { aplicar(JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Record<string, Grupo>); } catch { /* ajuste antigo inválido: segue o padrão */ }

const n2 = (x: number) => (Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''));

function Barra({ nome, valor, base, aoMudar }: { nome: string; valor: number; base: number; aoMudar: (v: number) => void }) {
  const max = base === 0 ? 1 : base * 3, min = base === 0 ? 0 : base * 0.2;
  return (
    <label className={valor !== base ? 'mudou' : ''}>
      <span>{nome}</span><output>{n2(valor)}</output>
      <input type="range" min={min} max={max} step={(max - min) / 200} value={valor} onChange={(e) => aoMudar(+(+e.target.value).toPrecision(4))} />
    </label>
  );
}

export default function Painel() {
  const [aberto, abrir] = useState(false);
  const [, redesenhar] = useState(0);
  const [msg, setMsg] = useState('');
  const { atleta, nivelFixo, resultado } = L.useLoja();
  useEffect(() => { const i = setInterval(() => redesenhar((x) => x + 1), 250); return () => clearInterval(i); }, []);
  const p = L.obterPalco();
  const mudou = () => { localStorage.setItem(CHAVE, JSON.stringify(diferencas())); redesenhar((x) => x + 1); };

  const copiar = async () => {
    const txt = JSON.stringify({ tuning: diferencas(), atleta, goleiro: nivelFixo, fps: Math.round(p?.info.fps ?? 0), aparelho: navigator.userAgent }, null, 1);
    try { await navigator.clipboard.writeText(txt); setMsg('Copiado'); }
    catch { window.prompt('Copie a configuração:', txt); }
    setTimeout(() => setMsg(''), 1800);
  };
  const restaurar = () => { for (const g of Object.keys(padrao)) Object.assign(vivo[g]!, structuredClone(padrao[g])); L.definirNivel(null); mudou(); };

  const g = p?.ultimoGesto, traco = p?.ultimoTraco ?? [];
  return (
    <div className={`painel ${aberto ? 'aberto' : ''}`}>
      <svg className="traco" aria-hidden="true"><polyline points={traco.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ')} /></svg>
      <button className="puxador" onClick={() => abrir(!aberto)}>
        {aberto ? 'Fechar' : 'Ajuste'} · {Math.round(p?.info.fps ?? 0)} fps · {p?.info.ms.toFixed(1)} ms · {p?.info.chamadas} dc · DPR {p?.info.dpr.toFixed(1)}
      </button>
      {!aberto && g && !g.cancelado && (
        <pre>{`vel ${g.velocidade.toFixed(2)}  força ${(g.forca * 100).toFixed(0)}%  efeito ${(g.efeito * 100).toFixed(0)}%\n` + (resultado ? `mira ${resultado.comando.alvoX.toFixed(1)};${resultado.comando.alvoY.toFixed(1)}  foi ${resultado.chegada ? `${resultado.chegada.x.toFixed(1)};${resultado.chegada.y.toFixed(1)}` : '-'}  ${resultado.velocidadeKmh} km/h${resultado.comando.cavadinha ? '  cavadinha' : ''}` : '')}</pre>
      )}
      {aberto && (
        <div className="corpo">
          <div className="linha"><button onClick={() => void copiar()}>{msg || 'Copiar configuração'}</button><button onClick={() => { L.repetirLance(); abrir(false); }}>Repetir lance</button><button onClick={restaurar}>Restaurar</button></div>
          <details open><summary>Atleta e goleiro</summary>
            {(Object.keys(atleta) as (keyof typeof atleta)[]).map((k) => (
              <label key={k}><span>{k}</span><output>{atleta[k]}</output><input type="range" min={20} max={95} value={atleta[k]} onChange={(e) => L.definirAtleta({ [k]: +e.target.value })} /></label>
            ))}
            <label><span>nível do goleiro</span><output>{nivelFixo ?? 'do lance'}</output><input type="range" min={19} max={95} value={nivelFixo ?? 19} onChange={(e) => L.definirNivel(+e.target.value < 20 ? null : +e.target.value)} /></label>
          </details>
          {(Object.keys(padrao) as (keyof Tuning)[]).map((gr) => (
            <details key={gr}><summary>{gr}</summary>
              {Object.keys(padrao[gr]!).map((k) => {
                const v = vivo[gr]![k]!, b = padrao[gr]![k]!;
                if (typeof v === 'number') return <Barra key={k} nome={k} valor={v} base={b as number} aoMudar={(x) => { vivo[gr]![k] = x; mudou(); }} />;
                return [0, 1].map((i) => <Barra key={k + i} nome={`${k} (${i ? 95 : 20})`} valor={v[i]!} base={(b as [number, number])[i]!} aoMudar={(x) => { const c: [number, number] = [...v]; c[i] = x; vivo[gr]![k] = c; mudou(); }} />);
              })}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

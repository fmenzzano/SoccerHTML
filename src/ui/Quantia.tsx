import { useEffect, useRef, useState } from 'react';
import { dinheiro } from '../data/textos';

/** Degrau redondo (1, 2 ou 5 vezes uma potência de dez) para andar numa faixa de valores. */
const redondo = (v: number) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, v))), m = v / p; return p * (m >= 5 ? 5 : m >= 2 ? 2 : 1); };
const prende = (v: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(v)));

/** Escolhe quanto: arrasta, aumenta, diminui ou pega um atalho. O valor fica sempre entre `min` e `max`. */
export function Quantia({ v, min, max, mudar }: { v: number; min: number; max: number; mudar: (v: number) => void }) {
  const faixa = max - min, fino = redondo(faixa / 100), passo = redondo(faixa / 15), pos = faixa > 0 ? Math.round(((v - min) / faixa) * 100) : 100;
  const anda = (s: 1 | -1) => mudar(prende(s > 0 ? Math.floor(v / passo + 1) * passo : Math.ceil(v / passo - 1) * passo, min, max));
  return (
    <div className="quantia">
      <div className="visor"><button type="button" aria-label="Diminuir" disabled={v <= min} onClick={() => anda(-1)}>−</button><output>{dinheiro(v)}</output><button type="button" aria-label="Aumentar" disabled={v >= max} onClick={() => anda(1)}>+</button></div>
      <input type="range" min={0} max={100} value={pos} disabled={faixa <= 0} aria-label="Valor" aria-valuetext={dinheiro(v)} style={{ backgroundSize: `${pos}% 100%` }}
        onChange={(e) => { const p = Number(e.target.value); mudar(p >= 100 ? max : p <= 0 ? min : prende(Math.round((min + (faixa * p) / 100) / fino) * fino, min, max)); }} />
      <div className="atalhos">{([['10%', 0.1], ['25%', 0.25], ['Metade', 0.5], ['Tudo', 1]] as const).map(([n, f]) => { const q = prende(Math.floor(max * f), min, max); return <button type="button" key={n} aria-pressed={v === q} disabled={Math.floor(max * f) < min} onClick={() => mudar(q)}>{n}</button>; })}</div>
    </div>
  );
}

/** Aplicar ou resgatar: pergunta quanto antes de mexer no dinheiro. */
export function Movimento({ titulo, acao, de, para, tem, min, max, fazer, fechar }: { titulo: string; acao: string; de: string; para: string; /** Quanto já há no destino. */ tem: number; min: number; max: number; fazer: (v: number) => void; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [v, setV] = useState(() => prende(Math.floor(max / 2), min, max));
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="compra movimento" aria-labelledby="movimento-titulo" onClose={fechar}>
      <h2 id="movimento-titulo">{titulo}</h2>
      <Quantia v={v} min={min} max={max} mudar={setV} />
      <dl><div><dt>{de}</dt><dd>{dinheiro(max - v)}</dd></div><div><dt>{para}</dt><dd>{dinheiro(tem + v)}</dd></div></dl>
      <button className="principal" onClick={() => { fazer(v); ref.current?.close(); }}>{acao} {dinheiro(v)}</button>
      <button className="texto" onClick={() => ref.current?.close()}>Agora não</button>
    </dialog>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { som } from '../audio/som';
import { TRADER, caminhoAberto, comprarMoeda, podeOperar, recebe, restam, venderMoeda, type Operacao } from '../core/trader';
import { Rng } from '../core/rng';
import { dinheiro } from '../data/textos';
import { MOEDAS, type Moeda } from '../data/vida';
import { Icone } from './Icone';
import { Quantia } from './Quantia';
import * as C from './carreira';
import * as L from './loja';

const PASSO = 300, ANTES = 30, FIM = ANTES + TRADER.passos, L1 = 360, A1 = 230;
/** O toque que sobra de um botão não pode apertar o que nasce no lugar dele. */
const FOLGA = 700;
const vezes = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;

/** Mercado antes da compra: só movimento de fundo, não diz nada sobre o que vem. */
function useMercado(k: Moeda, parado: boolean): number[] {
  const rng = useRef<Rng | null>(null), [v, setV] = useState<number[]>([1]);
  const anda = useCallback((l: number[]) => { const s = (MOEDAS[k].balanca / Math.sqrt(TRADER.passos)) * 0.9; return [...l, Math.max(0.3, Math.min(3, l[l.length - 1]! * Math.exp(s * (rng.current ??= new Rng(L.novaSeed())).gauss())))].slice(-ANTES); }, [k]);
  useEffect(() => { let l = [1]; for (let i = 0; i < ANTES; i++) l = anda(l); setV(l); }, [anda]);
  useEffect(() => { if (parado) return; const t = setInterval(() => setV(anda), PASSO); return () => clearInterval(t); }, [parado, anda]);
  return v;
}

/** `antes`: mercado até a compra. `op`: a operação, em vezes o valor posto. `resto`: o que viria se não vendesse. */
function Grafico({ antes, op, resto }: { antes: number[]; op: number[] | null; resto: number[] }) {
  const base = antes[antes.length - 1]!, pre = antes.map((v) => v / base), tudo = [...pre, ...(op ?? []), ...resto];
  const max = Math.max(1.12, ...tudo) * 1.04, min = Math.min(0.88, ...tudo) * 0.96, x = (i: number) => (i / FIM) * L1, y = (v: number) => 10 + (1 - (v - min) / (max - min)) * (A1 - 20);
  const linha = (l: number[], de: number) => l.map((v, i) => `${i ? 'L' : 'M'}${x(de + i).toFixed(1)} ${y(v).toFixed(1)}`).join(''), zero = ANTES - 1;
  const ja = op ? op[op.length - 1]! : 1, cor = ja >= 1 ? 'sobe' : 'desce', px = x(zero + (op ? op.length - 1 : 0)), py = y(ja);
  return (
    <svg className={`grafico ${op ? cor : ''}`} viewBox={`0 0 ${L1} ${A1}`} preserveAspectRatio="none" role="img" aria-label={op ? `A moeda vale ${vezes(ja)} o preço da compra` : 'Preço da moeda agora'}>
      {[0.25, 0.5, 0.75].map((f) => <path key={f} className="grade" d={`M0 ${A1 * f}H${L1}`} />)}
      {op && <path className="entrada" d={`M${x(zero)} ${y(1)}H${L1}`} />}
      <path className="fundo-linha" d={linha(pre, 0)} />
      {resto.length > 0 && <path className="resto" d={linha([ja, ...resto], zero + op!.length - 1)} />}
      {op && <><path className="area" d={`${linha(op, zero)}L${px} ${y(1)}L${x(zero)} ${y(1)}Z`} /><path className="linha" d={linha(op, zero)} /></>}
      <path className="ponta" d={`M${px} ${py}h.01`} />
    </svg>
  );
}

const manchete = (o: Operacao): string => { const f = o.saiu / o.pos; return o.saiu === 0 ? 'Virou pó!' : f >= 5 ? 'Foi à lua!' : f >= 2 ? 'Dobrou!' : f >= 1 ? 'No lucro!' : f >= 0.5 ? 'Saiu no prejuízo' : 'Tombo feio'; };

export function Trader({ fechar }: { fechar: () => void }) {
  const c = L.useLoja((s) => s.salvo.carreira)!, t = c.patrimonio.trader, ref = useRef<HTMLDialogElement>(null);
  const [k, setK] = useState<Moeda>(t.ultimas[0]?.moeda ?? 'zebra'), [querido, setQuerido] = useState(() => Math.floor(c.dinheiro / 10)), [i, setI] = useState(0);
  const [fim, setFim] = useState<{ o: Operacao; v: number[]; i: number } | null>(null), [surdo, setSurdo] = useState(false);
  const aberta = t.aberta, v = useMemo(() => (aberta ? caminhoAberto(c) : null), [aberta]), mercado = useMercado(k, !!aberta || !!fim); // eslint-disable-line react-hooks/exhaustive-deps
  const maximo = Math.max(TRADER.minimo, Math.floor(c.dinheiro)), valor = Math.max(TRADER.minimo, Math.min(maximo, querido)), pode = podeOperar(c), sobram = restam(c);
  const fase = aberta ? 'aberta' : fim ? 'fim' : 'escolha';
  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => { setSurdo(true); const x = setTimeout(() => setSurdo(false), FOLGA); return () => clearTimeout(x); }, [fase]);
  const vender = useCallback((quando: number) => {
    const antes = C.atual(); if (!antes?.patrimonio.trader.aberta) return;
    const caminho = caminhoAberto(antes); C.viver((x) => venderMoeda(x, quando), '');
    const o = C.atual()!.patrimonio.trader.ultimas[0]!; setFim({ o, v: caminho, i: Math.min(quando, caminho.length - 1) });
    if (o.saiu >= o.pos * 2) som.gol(); else if (o.saiu < o.pos * 0.5) som.uuh(); else som.ponto(o.saiu >= o.pos ? 6 : 0);
  }, []);
  // O gráfico anda sozinho. No fim, no teto ou no pó, a operação fecha.
  useEffect(() => {
    if (!v) return;
    if (i >= v.length - 1) { vender(i); return; }
    const x = setTimeout(() => setI(i + 1), PASSO); return () => clearTimeout(x);
  }, [v, i, vender]);
  const comprar = () => { setI(0); setFim(null); C.viver((x) => comprarMoeda(x, k, valor), ''); };
  const preco = v ? v[Math.min(i, v.length - 1)]! : 1, agora = aberta ? recebe(aberta.valor, preco) : 0, dif = aberta ? agora - aberta.valor : 0;
  const melhor = fim ? recebe(fim.o.pos, Math.max(...fim.v.slice(1))) : 0;
  return (
    <dialog ref={ref} className={`trader ${surdo ? 'surdo' : ''}`} aria-labelledby="trader-titulo" onCancel={(e) => { if (aberta) e.preventDefault(); }} onClose={() => { vender(i); fechar(); }}>
      <header><h2 id="trader-titulo">Trader</h2><p>Na conta <b>{dinheiro(c.dinheiro)}</b></p>{fase !== 'aberta' && <button className="redondo" aria-label="Fechar o Trader" onClick={() => ref.current?.close()}><Icone nome="x" /></button>}</header>
      <div className="moedas" role="group" aria-label="Moeda">{(Object.keys(MOEDAS) as Moeda[]).map((m) => <button key={m} aria-pressed={k === m} disabled={fase !== 'escolha' && k !== m} onClick={() => setK(m)}><b>{MOEDAS[m].nome}</b><small>{MOEDAS[m].risco}</small></button>)}</div>
      <div className="painel-grafico"><Grafico antes={mercado} op={v ? v.slice(0, i + 1) : fim ? fim.v.slice(0, fim.i + 1) : null} resto={fim ? fim.v.slice(fim.i + 1) : []} />
        {aberta && <i className="tempo" role="presentation"><s style={{ width: `${100 - (i / TRADER.passos) * 100}%` }} /></i>}</div>
      {fase === 'escolha' && <section className="mesa">
        {pode ? <><p>{MOEDAS[k].frase} Venda na hora que quiser.</p>
          <Quantia v={valor} min={TRADER.minimo} max={maximo} mudar={setQuerido} />
          <button className="principal" onClick={comprar}>Comprar {dinheiro(valor)}</button></>
          : <p className="fechado">{sobram === 0 ? 'Mercado fechado. Ele abre de novo depois do próximo jogo.' : `Você precisa de pelo menos ${dinheiro(TRADER.minimo)}.`}</p>}
        <p className="regra">{sobram > 0 && <>{sobram === 1 ? 'Resta 1 operação' : `Restam ${sobram} operações`} até o próximo jogo. </>}A corretora fica com {TRADER.taxa * 100}% da venda. É sorte: só coloque o que aceita perder.</p>
        {t.ultimas.length > 0 && <ul className="ultimas" aria-label="Últimas operações">{t.ultimas.map((o, n) => <li key={n} className={o.saiu >= o.pos ? 'mais' : 'menos'}>{o.saiu >= o.pos ? '▲' : '▼'} {vezes(o.saiu / o.pos)}</li>)}</ul>}
      </section>}
      {aberta && <section className={`mesa ao-vivo ${dif >= 0 ? 'mais' : 'menos'}`}>
        <p>Você colocou {dinheiro(aberta.valor)}. Vendendo agora, volta:</p>
        <strong>{dinheiro(agora)}</strong><em>{dif >= 0 ? '▲ +' : '▼ −'} {dinheiro(Math.abs(dif))} ({vezes(agora / aberta.valor)})</em>
        <button className="principal" onClick={() => vender(i)}>Vender agora</button></section>}
      {fase === 'fim' && fim && <section className={`mesa ao-vivo ${fim.o.saiu >= fim.o.pos ? 'mais' : 'menos'}`} role="status">
        <h3>{manchete(fim.o)}</h3><p>Colocou {dinheiro(fim.o.pos)} e voltou:</p>
        <strong>{dinheiro(fim.o.saiu)}</strong><em>{fim.o.saiu >= fim.o.pos ? '▲ +' : '▼ −'} {dinheiro(Math.abs(fim.o.saiu - fim.o.pos))} ({vezes(fim.o.saiu / fim.o.pos)})</em>
        <p>{fim.v[fim.v.length - 1] === 0 && fim.o.saiu > 0 ? 'Logo depois a moeda virou pó. Escapou!' : melhor > fim.o.saiu * 1.03 ? `No melhor momento do gráfico, valia ${dinheiro(melhor)}.` : 'Você vendeu no melhor momento.'}</p>
        <button className="principal" onClick={() => setFim(null)}>{pode ? 'Operar de novo' : 'Voltar'}</button></section>}
    </dialog>
  );
}

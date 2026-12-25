import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import * as P from '../src/core/patrimonio';
import { derivar } from '../src/core/rng';
import * as X from '../src/core/trader';
import { MOEDAS, type Moeda } from '../src/data/vida';

const base = (): K.Carreira => ({ ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), idade: 20, dinheiro: 100_000 });
const jogo = (c0: K.Carreira) => { const c = K.comecarPartida(c0); return K.encerrarPartida({ ...c, partida: { ...c.partida!, fim: true, min: 90, nos: 1 } }); };

describe('trader', () => {
  it('o dinheiro sai na compra e volta na venda, menos a taxa', () => {
    const c = X.comprarMoeda(base(), 'zebra', 40_000), v = X.caminhoAberto(c); expect(c.dinheiro).toBe(60_000); expect(P.fortuna(c)).toBe(P.fortuna(base()));
    expect(X.venderMoeda(c, 0).dinheiro).toBe(60_000 + 39_200); const d = X.venderMoeda(c, 9);
    expect(d.dinheiro).toBe(60_000 + Math.round(40_000 * v[9]! * 0.98)); expect(d.patrimonio.trader.aberta).toBeNull(); expect(d.patrimonio.trader.ultimas[0]).toEqual({ moeda: 'zebra', pos: 40_000, saiu: d.dinheiro - 60_000 });
    expect(X.venderMoeda(d)).toBe(d); expect(c.marcas.operacoes).toBeUndefined();
  });
  it('não compra acima do saldo, abaixo do mínimo, com outra aberta nem antes dos 18', () => {
    const c = base(); for (const v of [100_001, 99, 0, -5, NaN]) expect(X.comprarMoeda(c, 'bola', v)).toBe(c);
    expect(X.comprarMoeda(c, 'bola', 100_000).dinheiro).toBe(0); const a = X.comprarMoeda(c, 'bola', 1000); expect(X.comprarMoeda(a, 'bola', 1000)).toBe(a);
    const novo = { ...c, idade: 17 }; expect(X.comprarMoeda(novo, 'bola', 1000)).toBe(novo);
  });
  it('três operações por jogo, cada uma com um gráfico; o próximo jogo reabre', () => {
    let c = base(); const v: string[] = []; for (let i = 0; i < 5; i++) { const a = X.comprarMoeda(c, 'bola', 1000); if (a !== c) v.push(X.caminhoAberto(a).join()); c = X.venderMoeda(a); }
    expect(v).toHaveLength(3); expect(new Set(v).size).toBe(3); expect(X.podeOperar(c)).toBe(false); expect(X.podeOperar(jogo(c))).toBe(true);
  });
  it('fechar o jogo no meio leva a operação até o fim; save antigo ou mexido continua abrindo', () => {
    const a = X.comprarMoeda(base(), 'foguete', 10_000), d = K.carreiraValida(JSON.parse(JSON.stringify(a)))!;
    expect(d.patrimonio.trader.aberta).toBeNull(); expect(d.dinheiro).toBe(90_000 + d.patrimonio.trader.ultimas[0]!.saiu); expect(d.dinheiro).toBe(X.venderMoeda(a).dinheiro);
    const velho = JSON.parse(JSON.stringify(base())); delete velho.patrimonio.trader; expect(K.carreiraValida(velho)!.patrimonio.trader).toEqual(X.traderNovo());
    for (const x of [null, 3, { feitas: -1, aberta: { moeda: 'toString', valor: 1, n: 0 }, ultimas: [null, { moeda: 'bola' }] }, { ultimas: 'x' }]) expect(X.traderValido(x)).toEqual(X.traderNovo());
  });
  it('esperar não dá vantagem: a corretora fica com um pouco, e dá para dobrar ou perder tudo', () => {
    for (const k of Object.keys(MOEDAS) as Moeda[]) {
      const l = Array.from({ length: 20_000 }, (_, i) => X.caminho(derivar(3, i), k)), media = (f: (v: number[]) => number) => l.reduce((s, v) => s + X.recebe(10_000, v[f(v)]!) / 10_000, 0) / l.length;
      const dobrar = (v: number[]) => { const i = v.findIndex((x) => x >= 2); return i < 0 ? v.length - 1 : i; };
      for (const m of [media((v) => v.length - 1), media(dobrar), media((v) => Math.min(20, v.length - 1))]) { expect(m).toBeLessThan(1); expect(m).toBeGreaterThan(0.92); }
      expect(l.some((v) => v[v.length - 1] === 0)).toBe(true); expect(l.some((v) => Math.max(...v) >= 2)).toBe(true); expect(Math.max(...l.map((v) => Math.max(...v)))).toBeLessThanOrEqual(X.TRADER.teto);
    }
  });
});

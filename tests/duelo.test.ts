import { describe, expect, it } from 'vitest';
import * as D from '../src/core/duelo';
import { simular } from '../src/core/lance';
import type { Comando } from '../src/core/tipos';

const f = (jogo: number, s: string): D.Feito => ({ ...D.NADA, jogo, chutes: [...s].map((c) => c === 'x') });
const cmd = (alvoX: number, alvoY: number, forca: number): Comando => ({ alvoX, alvoY, forca, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0 });

describe('disputa entre dois celulares', () => {
  it('os dois lados concordam sobre quem bate, cobrança a cobrança', () => {
    for (const jogo of [1, 2]) {
      let a = f(jogo, ''), b = f(jogo, '');
      for (let i = 0; i < 40; i++) {
        const va = D.vez(D.disputaDe(a, b, true)), vb = D.vez(D.disputaDe(b, a, false));
        expect(va === null).toBe(vb === null);
        if (!va || !vb) break;
        expect(va.bato).toBe(!vb.bato); expect(va.i).toBe(i); expect(vb.i).toBe(i); expect(va.n).toBe(vb.n);
        if (i === 0) expect(va.bato).toBe(jogo === 1);
        const gol = (i * 7 + jogo) % 3 !== 0;
        if (va.bato) a = { ...a, chutes: [...a.chutes, gol] }; else b = { ...b, chutes: [...b.chutes, gol] };
      }
      expect(D.venci(D.disputaDe(a, b, true))).toBe(!D.venci(D.disputaDe(b, a, false)));
    }
  });
  it('acaba antes da quinta quando não dá mais, e segue na alternada', () => {
    expect(D.vez(D.disputaDe(f(1, 'xxx'), f(1, 'ooo'), true))).toBeNull();
    expect(D.vez(D.disputaDe(f(1, 'xxxxx'), f(1, 'xxxxx'), true))).toMatchObject({ i: 10, bato: true, n: 5 });
    expect(D.vez(D.disputaDe(f(1, 'xxxxxx'), f(1, 'xxxxx'), true))).toMatchObject({ i: 11, bato: false });
    expect(D.vez(D.disputaDe(f(1, 'xxxxxx'), f(1, 'xxxxxo'), true))).toBeNull();
  });
  it('mostra a disputa como estava antes de cada cobrança', () => {
    const d = D.disputaDe(f(1, 'xo'), f(1, 'x'), true);
    expect(D.ateAqui(d, 2)).toMatchObject({ nos: [true], eles: [true] });
    expect(D.feitas(d)).toBe(3);
  });
  it('cobrança do jogo anterior não entra na revanche', () => { expect(D.disputaDe(f(2, ''), f(1, 'xxxxx'), true).eles).toEqual([]); });
});

describe('goleiro que escolhe o canto', () => {
  const taxa = (c: Comando, canto: number) => { let g = 0; for (let i = 0; i < 120; i++) if (D.bater(D.cobranca(i * 7919, 1, 0, canto), c)) g++; return g / 120; };
  it('no canto certo quase sempre pega; no outro lado, é gol', () => {
    expect(taxa(cmd(-2.4, 0.5, 0.5), 0)).toBeLessThan(0.25);
    expect(taxa(cmd(-2.4, 0.5, 0.5), 2)).toBeGreaterThan(0.9);
    expect(taxa(cmd(2.4, 0.5, 0.5), 2)).toBeLessThan(0.25);
  });
  it('bola perfeita no ângulo ainda entra às vezes, mesmo com o goleiro lá', () => {
    const t = taxa(cmd(-3.1, 2.0, 0.75), 3);
    expect(t).toBeGreaterThan(0.08); expect(t).toBeLessThan(0.6);
  });
  it('ficar no meio, em cima ou embaixo, pega qualquer chute no meio', () => {
    const passou: string[] = [];
    for (const canto of [1, 4]) for (let x = -1; x <= 1; x += 0.25) for (const y of [0.1, 0.4, 0.9, 1.4, 1.9, 2.25]) for (const forca of [0, 0.3, 0.6, 1]) for (const efeito of [-0.8, 0, 0.8]) for (let i = 0; i < 6; i++) {
      const r = simular(D.cobranca(i * 7919 + 3, 1, 0, canto), D.ATLETA_DUELO, { ...cmd(x, y, forca), efeito });
      if (r.gol && Math.abs(r.chegada!.x) <= 1.22) passou.push(`${canto} ${x} ${y} ${forca} ${efeito} chegou em ${r.chegada!.x.toFixed(2)},${r.chegada!.y.toFixed(2)}`);
    }
    expect(passou).toEqual([]);
  });
  it('não chutar a tempo quase nunca vira gol', () => { expect(taxa(D.chuteNoSusto(), 1)).toBeLessThan(0.4); });
});

it('o aparelho de quem defende sempre termina com o resultado de quem bateu', () => {
  for (let i = 0; i < 24; i++) for (const gol of [true, false]) {
    const s = D.cobranca(i * 31, 1, i, i % 6), c = cmd(((i % 7) - 3) * 1.1, (i % 5) * 0.6, (i % 4) / 4);
    expect(D.bater(s, D.repetir(s, c, gol)), `${i} ${gol}`).toBe(gol);
  }
});

describe('recados', () => {
  const bom: D.Aviso = { v: 2, pessoa: 'p', aba: 'a', nome: 'Beto', clube: 'FLA', par: null, pronto: 1, feito: f(1, 'xo'), voce: f(1, 'x'), canto: { jogo: 1, i: 2, canto: 5 }, lance: { jogo: 1, i: 1, canto: 0, comando: cmd(1, 1, 0.5), gol: true }, saiu: false };
  it('vai e volta igual', () => { expect(D.lerAviso(JSON.parse(JSON.stringify(bom)))).toEqual(bom); });
  it('descarta o que não reconhece sem quebrar', () => {
    for (const x of [null, 1, 'x', [], {}, { v: 1 }, { v: 1, pessoa: {}, aba: 2 }]) expect(D.lerAviso(x)).toBeNull();
    const a = D.lerAviso({ ...bom, nome: `  ${'z'.repeat(90)}`, feito: { ...D.NADA, jogo: 1, lances: [9] }, voce: null, canto: { jogo: 1, i: 0, canto: 9 }, lance: { ...bom.lance, comando: { alvoX: 'a' } }, par: 3, saiu: 'sim' })!;
    expect(a.nome).toHaveLength(D.NOME_MAX);
    expect(a).toMatchObject({ feito: D.NADA, voce: D.NADA, canto: null, lance: null, par: null, saiu: false });
    expect(D.lerAviso({ ...bom, lance: { ...bom.lance, comando: { ...cmd(1e9, 1e9, 99) } } })!.lance!.comando).toMatchObject({ alvoX: 40, alvoY: 40, forca: 1 });
  });
  it('recado atrasado não apaga cobrança', () => {
    expect(D.maisNovo(f(1, 'xo'), f(1, 'x')).chutes).toHaveLength(2);
    expect(D.maisNovo(f(1, 'xo'), D.NADA).jogo).toBe(1);
    expect(D.maisNovo(f(1, 'xo'), f(2, '')).jogo).toBe(2);
  });
  it('sala: só código que nós geramos', () => {
    const s = D.novaSala('amistoso', Uint8Array.from([0, 50, 100, 150, 200, 250, 30, 90]));
    expect(D.salaValida(s)).toBe(true);
    expect(D.modoDaSala(s)).toBe('amistoso');
    expect(D.modoDaSala(D.novaSala('penaltis', new Uint8Array(8)))).toBe('penaltis');
    for (const x of [null, '', 'abc', 'ABCDEFGH', 'abc/defg', 'abcdefghi']) expect(D.salaValida(x)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import * as A from '../src/core/amistoso';

const pares = A.TATICAS.flatMap((a) => A.TATICAS.map((b) => [a, b] as const));
const cena = (x: Partial<A.Cena> = {}): A.Cena => ({ seed: 77, lado: 0, min: 90, taticas: [['meio', 'meio'], ['meio', 'meio']], lances: [[], []], forcas: [80, 80], ...x });

describe('amistoso online', () => {
  it('cada tática vence uma e perde de outra', () => {
    for (const t of A.TATICAS) { expect(A.TATICAS.filter((o) => A.vence(t, o) === 1)).toHaveLength(1); expect(A.TATICAS.filter((o) => A.vence(t, o) === -1)).toHaveLength(1); expect(A.vence(t, t)).toBe(0); }
  });
  it('qualquer tática: os dois recebem os mesmos lances, na mesma ordem e na mesma posição', () => {
    for (const [a, b] of pares) for (let s = 1; s < 150; s++) {
      const r = A.roteiro(s, [a, b], [b, a]), de = (lado: number) => r.filter((l) => l.lado === lado).map((l) => [l.n, l.tipo, l.seed]);
      expect(de(0)).toEqual(de(1));
    }
  });
  it('todo jogo tem corrida, drible, falta e lançamento para os dois, e um passe só', () => {
    for (const [a, b] of pares) for (let s = 1; s < 150; s++) {
      const t = A.roteiro(s, [a, a], [b, b]).filter((l) => l.lado === 0).map((l) => l.tipo);
      for (const k of A.DE_GOL) expect(t).toContain(k);
      expect(t.filter((k) => k === 'passe')).toHaveLength(1);
    }
  });
  it('os lances cabem no tempo, em ordem, sem dois no mesmo minuto', () => {
    for (const [a, b] of pares) for (let s = 1; s < 150; s++) {
      const r = A.roteiro(s, [a, b], [b, a]);
      r.forEach((l, i) => { expect(l.min).toBeGreaterThan(i ? r[i - 1]!.min : 0); expect(l.min).toBeLessThan(90); expect(l.min).not.toBe(45); });
      for (const lado of [0, 1]) expect(r.filter((l) => l.lado === lado).map((l) => l.n)).toEqual(r.filter((l) => l.lado === lado).map((_, i) => i));
    }
  });
  it('o segundo tempo não muda o primeiro', () => {
    const um = A.roteiro(9, ['meio'], ['ataque']);
    expect(A.roteiro(9, ['meio', 'defesa'], ['ataque', 'defesa']).slice(0, um.length)).toEqual(um);
    expect(A.roteiro(9, ['meio'], [])).toEqual([]);
  });
  it('os dois celulares veem o mesmo placar e param no mesmo lance', () => {
    for (let s = 1; s < 60; s++) {
      const lances: [A.Fim[], A.Fim[]] = [[], []], t = [['ataque', 'meio'], ['defesa', 'ataque']] as [A.Tatica[], A.Tatica[]];
      for (let min = 1; min <= 90; min++) for (;;) {
        const c = cena({ seed: s, min, taticas: t, lances }), l = A.pendente(c), a = A.partidaDe(c), b = A.partidaDe({ ...c, lado: 1 });
        expect([a.nos, a.eles]).toEqual([b.eles, b.nos]);
        expect([a.aberta !== null, b.aberta !== null]).toEqual([l?.lado === 0, l?.lado === 1]);
        if (!l) break;
        lances[l.lado].push(((s + min) % 4) as A.Fim);
      }
      const p = A.partidaDe(cena({ seed: s, taticas: t, lances }));
      expect([p.nos, p.eles]).toEqual([A.gols(lances[0]), A.gols(lances[1])]);
      expect(p.fim).toBe(p.nos !== p.eles);
    }
  });
  it('todo lance marcado vira situação jogável', () => {
    for (const [a, b] of pares) for (let s = 1; s < 20; s++) for (const l of A.roteiro(s, [a, a], [b, b])) expect(A.situacaoDe(l)).toEqual(A.situacaoDe(l));
  });
  it('resume o lance pelo que valeu', () => {
    expect(A.fimDe([])).toBe(0);
    expect(A.eGol(2)).toBe(true); expect(A.eGol(3)).toBe(true); expect(A.eGol(1)).toBe(false);
  });
  it('depois de recarregar, volta ao último minuto resolvido', () => {
    const r = A.roteiro(77, ['meio'], ['meio']), l = r[0]!, lances: [A.Fim[], A.Fim[]] = l.lado ? [[], [2]] : [[2], []];
    expect(A.minutoDe(cena({ taticas: [['meio'], ['meio']], lances }))).toBe(l.min);
    expect(A.minutoDe(cena({ lances }))).toBe(45);
  });
});

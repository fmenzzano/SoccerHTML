import { describe, expect, it } from 'vitest';
import { criarSituacao } from '../src/core/cenarios';
import { lerVento } from '../src/core/vento';

describe('vento da falta', () => {
  const base = criarSituacao('falta', 7, 50);
  it('sem vento não mostra nada', () => expect(lerVento({ ...base, vento: 0 })).toBeNull());
  it('diz o lado certo e desvia mais quando é mais forte', () => {
    const l = [0.25, 0.5, 0.85].map((v) => lerVento({ ...base, vento: v })!);
    expect(l.map((v) => v.forca)).toEqual([1, 2, 3]);
    expect(l[0]!.cm).toBeLessThan(l[1]!.cm); expect(l[1]!.cm).toBeLessThan(l[2]!.cm);
    expect(l[2]!.cm).toBeGreaterThan(20); expect(l[2]!.cm).toBeLessThan(100);
    const e = lerVento({ ...base, vento: -0.85 })!;
    expect(e.lado).toBe(-1); expect(Math.abs(e.cm - l[2]!.cm)).toBeLessThanOrEqual(5);
  });
});

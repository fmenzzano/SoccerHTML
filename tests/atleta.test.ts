import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OSSOS, PARTES, type Cabecalho } from '../src/scene/ossos';

const b = readFileSync('src/assets/atleta.bin'), n = b.readUInt32LE(0), cab = JSON.parse(b.subarray(4, 4 + n).toString('utf8')) as Cabecalho;

describe('arquivo do atleta novo', () => {
  it('tem as malhas, as partes e os movimentos que a cena pede', () => {
    expect(cab.niveis).toHaveLength(3);
    for (const nv of cab.niveis) { expect(nv.partes.map((p) => p.nome).sort()).toEqual(PARTES.filter((p) => p !== 'gola' && p !== 'sola').sort()); expect(nv.v).toBeLessThan(65536); }
    [37_000, 16_000, 9_000].forEach((max, i) => expect(cab.niveis[i]!.i / 3).toBeLessThan(max));
    expect(cab.clipes.map((c) => c.nome).sort()).toEqual(['chute', 'corrida', 'corte', 'parado', 'trote']);
    const chute = cab.clipes.find((c) => c.nome === 'chute')!;
    expect(chute.contato).toBeGreaterThan(30); expect(chute.contato).toBeLessThan(chute.quadros - 20);
    for (const c of cab.clipes.filter((q) => q.nome === 'corrida' || q.nome === 'trote')) expect(c.passada).toBeGreaterThan(1.5);
  });
  it('todo ponto da malha tem direção de luz: sem isso saem lascas pretas na barra e na meia', () => {
    const al = (x: number) => x + ((4 - (x % 4)) % 4);
    let o = al(4 + n);
    for (const nv of cab.niveis) {
      o = al(o + nv.v * 6);
      let ruins = 0;
      for (let i = 0; i < nv.v; i++) if (Math.hypot(b.readInt8(o + i * 4), b.readInt8(o + i * 4 + 1), b.readInt8(o + i * 4 + 2)) < 100) ruins++;
      expect(ruins).toBe(0);
      o = al(al(o + nv.v * 16) + nv.i * 2);
    }
  });
  it('cabe no celular e não tem sobra nem falta de dados', () => {
    const al = (x: number) => x + ((4 - (x % 4)) % 4);
    let o = al(4 + n);
    for (const nv of cab.niveis) { o = al(o + nv.v * 6); for (let k = 0; k < 4; k++) o = al(o + nv.v * 4); o = al(o + nv.i * 2); }
    for (const c of cab.clipes) o = al(o + c.quadros * (3 + OSSOS.length * 4) * 2);
    expect(Math.abs(o - al(b.length))).toBeLessThan(4);
    expect(b.length).toBeLessThan(1_200_000);
  });
});

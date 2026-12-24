import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AMOSTRAS, PRATICAS, pratica } from '../src/data/situacoes';
import { OSSOS, PARTES, type Cabecalho } from '../src/scene/ossos';

const b = readFileSync('public/atleta.bin'), n = b.readUInt32LE(0), cab = JSON.parse(b.subarray(4, 4 + n).toString('utf8')) as Cabecalho;

describe('arquivo do atleta novo', () => {
  it('tem as malhas, as partes e os movimentos que a cena pede', () => {
    expect(cab.niveis).toHaveLength(2);
    for (const nv of cab.niveis) { expect(nv.partes.map((p) => p.nome).sort()).toEqual([...PARTES].sort()); expect(nv.v).toBeLessThan(65536); }
    expect(cab.niveis[0]!.i / 3).toBeLessThan(35_000); expect(cab.niveis[1]!.i / 3).toBeLessThan(14_000);
    expect(cab.clipes.map((c) => c.nome).sort()).toEqual(['chute', 'corrida', 'corte', 'parado', 'trote']);
    const chute = cab.clipes.find((c) => c.nome === 'chute')!;
    expect(chute.contato).toBeGreaterThan(30); expect(chute.contato).toBeLessThan(chute.quadros - 20);
    for (const c of cab.clipes.filter((q) => q.nome === 'corrida' || q.nome === 'trote')) expect(c.passada).toBeGreaterThan(1.5);
  });
  it('cabe no celular e não tem sobra nem falta de dados', () => {
    const al = (x: number) => x + ((4 - (x % 4)) % 4);
    let o = al(4 + n);
    for (const nv of cab.niveis) { o = al(o + nv.v * 6); for (let k = 0; k < 4; k++) o = al(o + nv.v * 4); o = al(o + nv.i * 2); }
    for (const c of cab.clipes) o = al(o + c.quadros * (3 + OSSOS.length * 4) * 2);
    expect(Math.abs(o - al(b.length))).toBeLessThan(4);
    expect(b.length).toBeLessThan(1_000_000);
  });
});

it('a amostra fica fora da lista comum e abre lances de verdade', () => {
  for (const a of AMOSTRAS) { expect(PRATICAS).not.toContain(a); expect(pratica(a.id)).toBe(a); expect(a.criar(7, 50).bola.z).toBeGreaterThan(5); }
});

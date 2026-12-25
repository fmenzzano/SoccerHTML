import { describe, expect, it } from 'vitest';
import { criarSituacao } from '../src/core/cenarios';
import { ajudarFalta, caminhoDaFalta } from '../src/core/falta';
import { PASSO_QUADRO, novaGravacao, simular } from '../src/core/lance';
import { DT } from '../src/core/campo';
import type { Comando } from '../src/core/tipos';

const a = { finalizacao: 60, forca: 60, efeito: 60, mentalidade: 60 };
const base: Comando = { alvoX: 0, alvoY: 1.7, forca: 0.8, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0 };
const faltas = Array.from({ length: 40 }, (_, i) => criarSituacao('falta', 500 + i, 55));

describe('falta', () => {
  it('a mira chega onde o dedo apontou, sem vento', () => {
    for (const s of faltas) { const m = caminhoDaFalta({ ...s, vento: 0 }, a, { ...base, alvoX: 2 }); expect(Math.abs(m.x - 2)).toBeLessThan(0.2); expect(Math.abs(m.y - 1.7)).toBeLessThan(0.2); }
  });
  it('mirando no alto, a força se ajusta e a bola passa da barreira', () => {
    let antes = 0, depois = 0;
    for (const s of faltas) { const c = { ...base, alvoX: 2.6 * (Math.sign(s.bola.x) || 1), forca: 1 }; if (caminhoDaFalta(s, a, c).bate >= 0) antes++; if (caminhoDaFalta(s, a, ajudarFalta(s, a, c)).bate >= 0) depois++; }
    expect(antes).toBeGreaterThan(20); expect(depois).toBeLessThan(4);
  });
  it('só mexe na falta', () => { const s = criarSituacao('parada', 3, 50), c = { ...base, forca: 0.1 }; expect(ajudarFalta(s, a, c)).toBe(c); });
  it('puxar entorta para o lado do dedo, e mais com Efeito alto', () => {
    const x = (u: number, efeito = 60) => caminhoDaFalta(faltas[0]!, { ...a, efeito }, base, undefined, [{ t: 0.2, u }]).x;
    expect(x(1)).toBeGreaterThan(x(0) + 0.6); expect(x(-1)).toBeLessThan(x(0) - 0.6); expect(x(1, 95)).toBeGreaterThan(x(1, 45));
  });
  it('puxar no meio do voo não muda o trecho que já passou, e o mesmo dedo dá o mesmo lance', () => {
    for (const s of faltas) {
      const c = ajudarFalta(s, a, { ...base, alvoX: 1 }), g1 = novaGravacao(), g2 = novaGravacao(), g3 = novaGravacao(), t = 24 * DT, p = { ...c, puxoes: [{ t, u: 1 }] };
      simular(s, a, c, g1); const r = simular(s, a, p, g2); expect(simular(s, a, p, g3)).toEqual(r);
      expect([...g2.quadros.subarray(0, 24 * PASSO_QUADRO)]).toEqual([...g1.quadros.subarray(0, 24 * PASSO_QUADRO)]);
    }
  });
});

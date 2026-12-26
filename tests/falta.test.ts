import { describe, expect, it } from 'vitest';
import { criarSituacao } from '../src/core/cenarios';
import { ajudarFalta, caminhoDaFalta, curvaDaFalta } from '../src/core/falta';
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
  it('em qualquer nível e mirando em qualquer altura, a mira passa da barreira', () => {
    for (const n of [30, 45, 60, 80, 95]) for (const alvoY of [0.2, 0.6, 1.2, 1.9]) for (const s of faltas) {
      const at = { finalizacao: n, forca: n, efeito: n, mentalidade: n }, c = ajudarFalta(s, at, { ...base, alvoY, forca: 1, alvoX: 2.6 * (Math.sign(s.bola.x) || 1) });
      expect(caminhoDaFalta({ ...s, vento: 0 }, at, c).bate).toBe(-1);
    }
  });
  it('mesmo com o erro do pé, jogador fraco quase nunca para na barreira', () => {
    const at = { finalizacao: 45, forca: 45, efeito: 45, mentalidade: 45 }; let bate = 0;
    for (let i = 0; i < 200; i++) { const s = criarSituacao('falta', i, 45); if (simular(s, at, ajudarFalta(s, at, { ...base, alvoX: 2.2 * (Math.sign(s.bola.x) || 1) })).desfecho === 'bloqueio') bate++; }
    expect(bate).toBeLessThan(40);
  });
  it('curva e força crescem com o nível', () => {
    const c = (efeito: number) => curvaDaFalta({ ...a, efeito }); expect(c(70)).toBeGreaterThan(c(50) * 1.2); expect(c(95)).toBeGreaterThan(c(50) * 1.5);
    const vel = (forca: number) => { let v = 0; for (const s of faltas) { const at = { ...a, forca }; v += simular(s, at, ajudarFalta(s, at, { ...base, forca: 1 })).velocidadeKmh; } return v / faltas.length; };
    expect(vel(90)).toBeGreaterThan(vel(50) + 4);
  });
  it('só mexe na falta', () => { const s = criarSituacao('parada', 3, 50), c = { ...base, forca: 0.1 }; expect(ajudarFalta(s, a, c)).toBe(c); });
  it('traço curvo leva a bola por fora e ela volta para onde o dedo apontou', () => {
    const s = { ...faltas[0]!, vento: 0, defensores: [] }, meio = (efeito: number) => { const p = new Float32Array(1500), m = caminhoDaFalta(s, a, { ...base, efeito }, p); return { x: p[Math.floor(m.n / 2) * 3]!, fim: m.x }; };
    const reto = meio(0), dir = meio(1), esq = meio(-1);
    expect(Math.abs(dir.x - esq.x)).toBeGreaterThan(0.4); expect(Math.abs(dir.fim - reto.fim)).toBeLessThan(0.3); expect(Math.abs(esq.fim - reto.fim)).toBeLessThan(0.3);
  });
  it('a arrastadinha entorta para o lado do dedo, e mais com Efeito alto', () => {
    const x = (u: number, efeito = 60) => caminhoDaFalta(faltas[0]!, { ...a, efeito }, base, undefined, [{ t: 0.2, u }]).x;
    expect(x(1)).toBeGreaterThan(x(0) + 0.6); expect(x(-1)).toBeLessThan(x(0) - 0.6); expect(x(1, 95)).toBeGreaterThan(x(1, 45));
  });
  it('a curva escolhida no meio do voo não muda o trecho que já passou, e o mesmo dedo dá o mesmo lance', () => {
    for (const s of faltas) {
      const c = ajudarFalta(s, a, { ...base, alvoX: 1 }), g1 = novaGravacao(), g2 = novaGravacao(), g3 = novaGravacao(), t = 24 * DT, p = { ...c, puxoes: [{ t, u: 1 }] };
      simular(s, a, c, g1); const r = simular(s, a, p, g2); expect(simular(s, a, p, g3)).toEqual(r);
      expect([...g2.quadros.subarray(0, 24 * PASSO_QUADRO)]).toEqual([...g1.quadros.subarray(0, 24 * PASSO_QUADRO)]);
    }
  });
});

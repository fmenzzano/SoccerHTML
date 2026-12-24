import { describe, expect, it } from 'vitest';
import { lerGesto, reamostrar, type Ponto } from '../src/core/gesto';

const H = 844;
function traco(x0: number, y0: number, x1: number, y1: number, dur: number, curva = 0, n = 20, tremor = 0): Ponto[] {
  const out: Ponto[] = [];
  const L = Math.hypot(x1 - x0, y1 - y0);
  const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const d = Math.sin(Math.PI * k) * curva * L + (i % 2 ? tremor : -tremor);
    out.push({ x: x0 + (x1 - x0) * k + nx * d, y: y0 + (y1 - y0) * k + ny * d, t: k * dur });
  }
  return out;
}

describe('leitura do gesto', () => {
  it('reamostra em 24 pontos mantendo as pontas', () => {
    const p = reamostrar(traco(195, 700, 250, 300, 0.2));
    expect(p).toHaveLength(24);
    expect(p[0]!.x).toBeCloseTo(195);
    expect(p[23]!.y).toBeCloseTo(300);
  });
  it('mede velocidade em alturas de tela e converte em força', () => {
    const g = lerGesto(traco(195, 700, 195, 700 - H * 0.48, 0.2), H);
    expect(g.velocidade).toBeCloseTo(2.4, 1);
    expect(g.forca).toBeCloseTo(0.5, 1);
    expect(lerGesto(traco(195, 700, 195, 300, 0.08), H).forca).toBe(1);
    expect(lerGesto(traco(195, 700, 195, 300, 1), H).forca).toBe(0);
  });
  it('o lado da curva define o efeito', () => {
    expect(lerGesto(traco(195, 700, 195, 300, 0.2, 0.15), H).efeito).toBeGreaterThan(0.4);
    expect(lerGesto(traco(195, 700, 195, 300, 0.2, -0.15), H).efeito).toBeLessThan(-0.4);
  });
  it('ignora tremor', () => {
    const g = lerGesto(traco(195, 700, 260, 300, 0.25, 0, 40, 2), H);
    expect(g.efeito).toBe(0);
  });
  it('cancela traço curto, para baixo ou sem movimento', () => {
    expect(lerGesto(traco(195, 700, 195, 660, 0.1), H).cancelado).toBe(true);
    expect(lerGesto(traco(195, 600, 195, 800, 0.2), H).cancelado).toBe(true);
    expect(lerGesto([{ x: 1, y: 1, t: 0 }], H).cancelado).toBe(true);
  });
  it('não depende do tamanho da tela', () => {
    const a = lerGesto(traco(195, 700, 260, 300, 0.2, 0.1), 844);
    const b = lerGesto(traco(195 * 2, 1400, 520, 600, 0.2, 0.1), 1688);
    expect(a.forca).toBeCloseTo(b.forca, 5);
    expect(a.efeito).toBeCloseTo(b.efeito, 2);
  });
});

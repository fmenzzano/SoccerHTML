import { describe, expect, it } from 'vitest';
import { CAMPO, DT, RAIO_BOLA } from '../src/core/campo';
import { chao, forcas, novaBola, rede, resolverCavadinha, resolverChute, traves, voarAte } from '../src/core/fisica';

describe('física da bola', () => {
  it('chega ao alvo já contando arrasto e efeito', () => {
    for (const [x, y, v, wy] of [[3, 2, 24, 0], [-3.2, 0.3, 30, 50], [0, 1.2, 18, -60], [2.5, 3.4, 26, 30]] as const) {
      const b = novaBola(2, RAIO_BOLA, 20);
      b.wy = wy;
      resolverChute(b, x, y, v, 30);
      const p = voarAte(b, 0);
      expect(p.chegou).toBe(true);
      expect(Math.hypot(p.x - x, p.y - y)).toBeLessThan(0.05);
    }
  });
  it('rotação positiva abre para a direita e volta', () => {
    const b = novaBola();
    b.wy = 55;
    resolverChute(b, 0, 1, 24, 30);
    expect(b.vx).toBeGreaterThan(1);
    expect(voarAte(b, 10).x).toBeGreaterThan(0.4);
    expect(Math.abs(voarAte(b, 0).x)).toBeLessThan(0.05);
  });
  it('aumenta a força quando o pedido não chega', () => {
    const b = novaBola(0, RAIO_BOLA, 28);
    expect(resolverChute(b, 0, 2, 8, 30)).toBeGreaterThan(8);
    expect(voarAte(b, 0).chegou).toBe(true);
  });
  it('cavadinha passa alta no meio do caminho e cai no gol', () => {
    const b = novaBola(1, RAIO_BOLA, 17);
    resolverCavadinha(b, 1, 1.2, 52);
    expect(voarAte(b, 4).y).toBeGreaterThan(2.9);
    expect(voarAte(b, 0).y).toBeCloseTo(1.2, 0);
  });
  it('arrasto freia e gravidade derruba', () => {
    const b = novaBola(0, 5, 20);
    b.vz = -30;
    forcas(b, DT);
    expect(b.vz).toBeGreaterThan(-30);
    expect(b.vy).toBeLessThan(0);
  });
  it('quica mais baixo a cada vez e para', () => {
    const b = novaBola(0, 3, 20);
    let t = 0, picos = 0;
    while (t < 12) { forcas(b, DT); b.y += b.vy * DT; if (chao(b, DT)) picos++; t += DT; }
    expect(picos).toBeGreaterThan(2);
    expect(b.y).toBeCloseTo(RAIO_BOLA, 2);
  });
  it('a trave devolve a bola', () => {
    const b = novaBola(CAMPO.meiaLargura + 0.06, 1, 0.16);
    b.vz = -25;
    expect(traves(b)).toBeGreaterThan(20);
    expect(b.vz).toBeGreaterThan(10);
  });
  it('a rede segura uma bomba', () => {
    const b = novaBola(1, 1.5, -0.2);
    b.vz = -34;
    let estica = 0;
    for (let i = 0; i < 180; i++) {
      forcas(b, DT); b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; chao(b, DT);
      estica = Math.max(estica, rede(b, true, DT));
    }
    expect(estica).toBeGreaterThan(0.2);
    expect(estica).toBeLessThan(1.3);
    expect(b.z).toBeGreaterThan(-2.6);
    expect(b.z).toBeLessThan(0);
  });
});

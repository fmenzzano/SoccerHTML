import { describe, expect, it } from 'vitest';
import { chanceDeCompra, criarDrible, decidirFinta, lerPuxada, type Puxada } from '../src/core/drible';
import type { Ponto } from '../src/core/gesto';
import { banco, descansado, energiaNoJogo, tetoEnergia, VIDA, virarSemana } from '../src/core/vida';
import { carreiraValida, energiaHoje, novaCarreira, proximoJogo } from '../src/core/carreira';

const com = (v: number) => ({ finalizacao: v, forca: v, efeito: v, mentalidade: v, passe: v, drible: v, velocidade: v });
/** Traço de 8 pontos em `ms`, depois de `parado` segundos com o dedo quieto. */
const traco = (dx: number, dy: number, ms = 120, parado = 0): Ponto[] => [{ x: 200, y: 500, t: 0 }, ...Array.from({ length: 8 }, (_, i) => ({ x: 200 + (dx * (i + 1)) / 8, y: 500 + (dy * (i + 1)) / 8, t: parado + ((i + 1) * ms) / 8000 }))];

describe('puxada do drible', () => {
  it('lê lado, diagonal, cima e baixo; toque parado não é gesto', () => {
    const l = (p: Ponto[], soltou = false, chapeu = false) => lerPuxada(p, 800, soltou, chapeu);
    expect(l(traco(40, 0))).toBe(1); expect(l(traco(-40, 5))).toBe(-1);
    expect(l(traco(30, -38))).toBe(1); expect(l(traco(-30, 38))).toBe(-1);
    expect(l(traco(4, -40))).toBe('curto'); expect(l(traco(4, 40))).toBe('baixo');
    expect(l(traco(3, 2), true)).toBeNull();
  });
  it('quem tem o chapéu espera o traço terminar para separar do curto', () => {
    expect(lerPuxada(traco(4, -60), 800, false, true)).toBeNull(); expect(lerPuxada(traco(4, -60), 800, true, true)).toBe('curto');
    expect(lerPuxada(traco(4, -200), 800, false, true)).toBe('longo');
  });
  it('dedo que descansou, ou que andou devagar, ainda puxa', () => {
    expect(lerPuxada(traco(-40, 0, 120, 2), 800, false, false)).toBe(-1); expect(lerPuxada(traco(90, 0, 900), 800, false, false)).toBe(1);
    for (const ms of [1500, 4000]) { expect(lerPuxada(traco(40, 3, ms), 800, false, false)).toBe(1); expect(lerPuxada(traco(-40, 3, ms), 800, true, true)).toBe(-1); expect(lerPuxada(traco(2, -40, ms), 800, true, true)).toBe('curto'); }
  });
  it('depois do bote, o lado livre sempre passa, em qualquer nível', () => {
    for (let n = 1; n < 60; n++) for (const v of [40, 99]) {
      const s = criarDrible(n, 90), b = s.bote!.lado, f = decidirFinta(s, com(v), b === 1 ? -1 : 1, true);
      expect(f).toMatchObject({ ok: true, qual: 'corte', sai: -b, bote: b });
    }
    const s = criarDrible(3, 60), b = s.bote!.lado;
    expect(decidirFinta(s, com(50), b, true).ok).toBe(false); expect(decidirFinta(s, com(80), b, true)).toMatchObject({ ok: true, qual: 'elastico' });
  });
  it('drible que ele não sabe vira corte, e nunca fica sem resposta', () => {
    const s = criarDrible(8, 60);
    for (const q of ['curto', 'longo', 'baixo'] as const) expect(decidirFinta(s, com(50), q, true)).toMatchObject({ ok: true, qual: 'corte' });
    expect(decidirFinta(s, com(95), 'longo', true).qual).toBe('chapeu');
  });
  it('puxar antes do bote vai para o lado puxado: aposta sem a pedalada, boa chance com ela', () => {
    const taxa = (v: number, q: Puxada) => { let ok = 0; for (let n = 1; n <= 400; n++) { const f = decidirFinta(criarDrible(n, 60), com(v), q, false); if (typeof q === 'number') expect(f.sai).toBe(q); if (f.ok) { ok++; if (typeof q === 'number') expect(f.bote).toBe(-q); } } return ok / 400; };
    expect(taxa(50, 1)).toBeGreaterThan(0.4); expect(taxa(50, 1)).toBeLessThan(0.6);
    expect(taxa(65, 1)).toBeGreaterThan(0.7); expect(taxa(65, 1)).toBeLessThan(0.95);
    expect(taxa(95, 'longo')).toBeCloseTo(chanceDeCompra(com(95), 60), 1);
  });
});

describe('energia e banco', () => {
  const c0 = novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed: 1, acertos: 2 }), cheia = { ...c0.semana, feitas: ['tecnico' as const, 'churrasco' as const] };
  it('a energia das telas é a mesma do jogo, e abaixo da metade é banco', () => {
    for (const energia of [20, 40, 49, 50, 80]) {
      const c = { ...c0, energia, moral: 60, semana: cheia }, casa = proximoJogo(c).mandante;
      expect(energiaHoje(c)).toBe(energiaNoJogo(c, casa)); expect(banco(c, casa)).toBe(energiaHoje(c) < VIDA.bancoEnergia ? 'cansaco' : null);
    }
    expect(banco({ ...c0, energia: 40, moral: 60, semana: cheia }, true)).toBe('cansaco'); expect(descansado({ ...c0, energia: 95 })).toBe(100);
  });
  it('gasto aparece inteiro: a energia guardada nunca passa do que cabe na barra', () => {
    const c = novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed: 5, acertos: 2 });
    expect(energiaNoJogo(c, true)).toBe(100); expect(energiaNoJogo({ ...c, energia: c.energia - 12 }, true)).toBe(88);
    const d = { ...c, casa: 7, casas: [7], dinheiro: 1e6 }; virarSemana(d, 95);
    expect(energiaNoJogo(d, true)).toBe(100); expect(energiaNoJogo({ ...d, energia: d.energia - 15 }, true)).toBe(85);
    expect(carreiraValida({ ...c, energia: 100 })!.energia).toBe(tetoEnergia(c));
  });
});

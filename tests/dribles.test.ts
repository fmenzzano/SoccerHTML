import { describe, expect, it } from 'vitest';
import { velocidadeForte } from '../src/config/tuning';
import { emCampo, novaCarreira } from '../src/core/carreira';
import { DRIBLES, NOMES_DRIBLE, bolaNaFinta, criarDrible, depoisDoDrible, ladoDaSaida, melhorDrible, sabe } from '../src/core/drible';
import { aplicarLance, avancar, novaPartida, riscos } from '../src/core/partida';

const base = { seed: 4, mandante: true, neutro: false, forcaNossa: 46, forcaDeles: 52, peso: 'comum', energia: 100, torcida: 50, entra: 0, marcacao: 0, elenco: 60, dez: false, capitao: false, posicao: 'meio' } as const;
const com = (v: number) => ({ finalizacao: v, forca: v, efeito: v, mentalidade: v, passe: v, drible: v, velocidade: v });
describe('repertório de dribles', () => {
  it('abre um por vez, conforme o atributo Drible', () => {
    expect([50, 60, 70, 80, 90, 100].map((v) => NOMES_DRIBLE.filter((d) => sabe(com(v), d)).length)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(melhorDrible(59)).toBe('corte'); expect(melhorDrible(100)).toBe('chapeu');
  });
  it('cansaço não faz esquecer drible', () => {
    const c = novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed: 1, acertos: 2 }), k = { ...c, ficha: { ...c.ficha, drible: 70 } };
    expect(emCampo(k, 0).drible).toBeLessThan(68); expect(sabe(emCampo(k, 0), 'caneta')).toBe(true);
  });
  it('a bola sai do pé, não dá salto e termina onde o chute começa', () => {
    const s = criarDrible(5, 60);
    for (const d of NOMES_DRIBLE) for (const lado of [1, -1] as const) {
      let a = bolaNaFinta(d, 0, lado); expect(Math.hypot(a.x, a.y, a.z)).toBeLessThan(1e-6);
      for (let i = 1; i <= 60; i++) { const b = bolaNaFinta(d, i / 60, lado); expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)).toBeLessThan(0.45); a = b; }
      const p = depoisDoDrible(s, lado, d).bola;
      expect(a.x).toBeCloseTo(p.x - s.bola.x, 5); expect(s.bola.z - a.z - p.z).toBeCloseTo(0.8, 5); expect(a.y).toBeCloseTo(0, 5);
    }
  });
  it('caneta e chapéu vão por dentro; os outros fogem do bote', () => {
    for (const d of NOMES_DRIBLE) expect(ladoDaSaida(d, 1)).toBe(DRIBLES[d].porDentro ? 1 : -1);
  });
  it('drible especial vira frase na narração e dá mais Momento', () => {
    let p = novaPartida(base);
    for (let i = 0; i < 90 && p.aberta === null; i++) p = avancar(p);
    expect(p.aberta).not.toBeNull();
    const a = aplicarLance(p, [{ tipo: 'drible', ok: true, qual: 'caneta' }]), b = aplicarLance(p, [{ tipo: 'drible', ok: true, qual: 'corte' }]);
    expect(a.linhas.at(-1)!.tipo).toBe('caneta'); expect(a.momento).toBeGreaterThan(b.momento);
  });
  it('o chute cresce com a força, e muito mais no topo', () => {
    const v = [60, 70, 80, 90, 100].map((f) => velocidadeForte(f) * 3.6);
    for (let i = 1; i < 5; i++) expect(v[i]!).toBeGreaterThan(v[i - 1]!);
    expect(v[4]! - v[3]!).toBeGreaterThan(v[1]! - v[0]!); expect(v[4]).toBeGreaterThan(155);
  });
});

describe('placar sem bola de neve', () => {
  it('perdendo de muito, o rival desacelera; e Momento ruim tem fundo', () => {
    const p = novaPartida(base), r = (x: object) => riscos({ ...p, ...x }).deles;
    expect(r({ eles: 4 })).toBeLessThan(r({ eles: 1 }) * 0.5); expect(r({ momento: -90 })).toBeCloseTo(r({ momento: -60 }), 6);
    expect(riscos(novaPartida({ ...base, estreia: true })).deles).toBeLessThan(r({}));
  });
  it('mesmo errando tudo, 7 ou mais é raridade', () => {
    let ruins = 0;
    for (let seed = 1; seed <= 300; seed++) { let p = novaPartida({ ...base, seed }); while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: false }]); } if (p.eles >= 7) ruins++; }
    expect(ruins).toBeLessThan(6);
  });
});

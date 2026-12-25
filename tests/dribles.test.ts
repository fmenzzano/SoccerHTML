import { describe, expect, it } from 'vitest';
import { velocidadeForte } from '../src/config/tuning';
import { emCampo, novaCarreira } from '../src/core/carreira';
import { corpoNaCarretilha } from '../src/scene/carretilha';
import { DRIBLES, NOMES_DRIBLE, baterDaFila, bolaNaFinta, PREPARO, criarDrible, decidirFinta, criarFila, depoisDoDrible, janelaDaVez, ladoDaSaida, melhorDrible, proximoMarcador, quantosMarcadores, sabe, temMais } from '../src/core/drible';
import { aplicarLance, avancar, novaPartida, riscos } from '../src/core/partida';

const base = { seed: 4, mandante: true, neutro: false, forcaNossa: 46, forcaDeles: 52, peso: 'comum', energia: 100, torcida: 50, entra: 0, marcacao: 0, elenco: 60, dez: false, capitao: false, posicao: 'meio' } as const;
const com = (v: number) => ({ finalizacao: v, forca: v, efeito: v, mentalidade: v, passe: v, drible: v, velocidade: v });
describe('repertório de dribles', () => {
  it('abre um por vez, conforme o atributo Drible', () => {
    expect([50, 60, 70, 80, 90, 100].map((v) => NOMES_DRIBLE.filter((d) => sabe(com(v), d)).length)).toEqual([1, 2, 3, 6, 7, 8]);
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
  it('carretilha com 75, a do Neymar com 80, no mesmo gesto', () => {
    const s = criarDrible(5, 60), q = (v: number) => decidirFinta(s, com(v), 'duplo', true).qual;
    expect([74, 75, 79, 80, 99].map(q)).toEqual(['corte', 'carretilha', 'carretilha', 'carretilha2', 'carretilha2']);
  });
  it('na carretilha a bola sai do pé do atleta e passa por cima do marcador; o corpo não dá salto', () => {
    for (const d of ['carretilha', 'carretilha2'] as const) for (const lado of [1, -1] as const) for (const pe of [1, -1] as const) {
      let a = corpoNaCarretilha(d, 0, lado, pe); expect(a.x).toBeCloseTo(-pe * 0.42); expect(a.z).toBeCloseTo(-0.75);
      for (let i = 1; i <= 84; i++) {
        const k = i / 84, c = corpoNaCarretilha(d, k, lado, pe), b = bolaNaFinta(d, k, lado);
        expect(Math.hypot(c.x - a.x, c.z - a.z)).toBeLessThan(0.14); a = c;
        // Marcador no chão depois do bote: 1,5 m à frente, 1,25 m para o lado.
        if (Math.hypot(b.x - lado * 1.25, b.z - 1.5) < 0.3) expect(b.y).toBeGreaterThan(1.9);
        if (Math.hypot(b.x - c.x, b.z - c.z) < 0.15 && k > PREPARO[d] + 0.1) expect(b.y).toBeGreaterThan(1.75);
      }
      const f = bolaNaFinta(d, 1, lado); expect(a.x).toBeCloseTo(f.x - pe * 0.42); expect(a.z).toBeCloseTo(f.z - 0.75); expect(a.salto).toBe(0);
    }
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

describe('fila de marcadores', () => {
  it('às vezes tem um, às vezes dois ou três; no meio-campo, até dois', () => {
    const conta = (meio: boolean) => { const n = [0, 0, 0, 0]; for (let s = 0; s < 3000; s++) n[quantosMarcadores(s, meio)]!++; return n.map((x) => x / 3000); };
    const a = conta(false), m = conta(true); expect(a[1]).toBeGreaterThan(0.35); expect(a[2]).toBeGreaterThan(0.33); expect(a[3]).toBeGreaterThan(0.12); expect(m[2]).toBeGreaterThan(0.28); expect(m[3]).toBe(0);
  });
  it('com um só, o lance é o de sempre', () => { for (let s = 0; s < 20; s++) { expect(criarFila(s, 50, 1)).toEqual(criarDrible(s, 50)); expect(criarFila(s, 50, 1).fila).toBeUndefined(); } });
  it('cada drible certo traz o próximo à frente da bola, com menos tempo, até sobrar o chute', () => {
    for (let n = 0; n < 60; n++) {
      let s = criarFila(n, 60, 3), v = 0; const a = com(60);
      while (temMais(s, 1, 'corte')) {
        const antes = s; s = proximoMarcador(s, 1, 'corte'); v++; const m = s.defensores[s.fila!.vez]!;
        expect(Math.hypot(m.x - s.bola.x, m.z - s.bola.z)).toBeCloseTo(3); expect(m.z).toBeLessThan(s.bola.z); expect(s.bola.z).toBeLessThan(antes.bola.z); expect(janelaDaVez(a, s)).toBeLessThan(janelaDaVez(a, antes)); expect(s.defensores).toHaveLength(3); expect(s.defensores[0]).toEqual(antes.defensores[0]);
      }
      expect(v).toBe(2); const f = depoisDoDrible(s, 1); expect(f.tipo).toBe('rolando'); expect(f.fila).toBeUndefined(); expect(f.bola.z).toBeGreaterThan(8);
    }
  });
  it('perto do gol ninguém mais sai no bote', () => { const s = criarFila(3, 60, 3); expect(temMais({ ...s, bola: { ...s.bola, z: 17 } }, 1, 'corte')).toBe(false); });
  it('bater no meio da fila: o batido corre atrás e o próximo fica no caminho', () => {
    const s = proximoMarcador(criarFila(4, 60, 2), 1, 'corte'), b = baterDaFila(s, s.bola, s.defensores);
    expect(b.defensores.map((d) => d.tipo)).toEqual(['marcador', 'barreira']); expect(b.temAnel).toBe(true); expect(b.goleiro.z).toBeGreaterThan(depoisDoDrible(s, 1).goleiro.z);
  });
  it('a jogada inteira conta: dribles, gol e uma frase só; perder o segundo pesa menos que perder o primeiro', () => {
    const p = { ...novaPartida(base), min: 30, momento: 0, dez: true, chances: [{ min: 30, tipo: 'drible' as const, seed: 1, alivio: false }], aberta: 0 };
    const ok = { tipo: 'drible' as const, ok: true, qual: 'corte' as const }, nao = { tipo: 'drible' as const, ok: false }, gol = { tipo: 'chute' as const, gol: true, destaques: [], quase: false };
    const g = aplicarLance(p, [ok, ok, ok, gol]); expect([g.eu.dribles, g.eu.driblesCertos, g.eu.gols, g.nos]).toEqual([3, 3, 1, p.nos + 1]); expect(g.linhas.slice(p.linhas.length).map((l) => l.tipo)).toEqual(['fila', 'meuGol']);
    const um = aplicarLance(p, [nao]), dois = aplicarLance(p, [ok, nao]); expect(dois.momento).toBeGreaterThan(um.momento); expect(dois.abalo ?? 0).toBeLessThanOrEqual(um.abalo ?? 0); expect(dois.contra).toBe(true);
  });
  it('no meio-campo, perder o segundo não deixa o time embalado', () => {
    const p = { ...novaPartida(base), min: 30, chances: [{ min: 30, tipo: 'dribleMeio' as const, seed: 1, alivio: false }], aberta: 0 };
    expect(aplicarLance(p, [{ tipo: 'drible', ok: true }, { tipo: 'drible', ok: true }]).embalo).toBe(true); expect(!!aplicarLance(p, [{ tipo: 'drible', ok: true }, { tipo: 'drible', ok: false }]).embalo).toBe(false);
  });
});

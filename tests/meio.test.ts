import { describe, expect, it } from 'vitest';
import { criarDribleMeio } from '../src/core/drible';
import { aplicarLance, avancar, novaPartida, type Entrada, type Partida } from '../src/core/partida';
import { criarPasseMeio, impedido, simularPasse } from '../src/core/passe';
import { ATE_A_REDE, Jogada, TUNEL } from '../src/ui/jogada';

const ENTRADA: Entrada = { seed: 1, mandante: true, forcaNossa: 60, forcaDeles: 60, peso: 'comum', energia: 100, marcacao: 0, elenco: 60, dez: false, capitao: false, posicao: 'meio', torcida: 50, entra: 0 };
const ate = (p: Partida, f: (p: Partida) => boolean) => { while (!p.fim && !f(p)) p = p.aberta !== null ? aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: true }]) : avancar(p); return p; };

describe('lances de meio-campo', () => {
  it('ficam longe do gol, sem impedimento, e o passe certo encerra o lance', () => {
    let certos = 0;
    for (let s = 1; s <= 60; s++) {
      const q = criarPasseMeio(s, 50, 50), d = criarDribleMeio(s, 50);
      expect(q.bola.z).toBeGreaterThan(44); expect(d.bola.z).toBeGreaterThan(42); expect(impedido(q, 0, 3)).toBe(false);
      const m = q.companheiros![0]!, r = simularPasse(q, { finalizacao: 60, forca: 60, efeito: 60, mentalidade: 60, passe: 80 }, { alvoX: m.x + m.vx, alvoY: m.z + m.vz, forca: 0.5, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.2 });
      expect(r.continua ?? null).toBeNull(); if (r.desfecho === 'recebido') certos++;
    }
    expect(certos).toBeGreaterThan(30);
  });
  it('aparecem no jogo e, quando dão certo, o time ataca no minuto seguinte', () => {
    let meio = 0, total = 0, gols = 0, ataques = 0;
    for (let seed = 1; seed <= 400; seed++) {
      let p = novaPartida({ ...ENTRADA, seed });
      p = ate(p, (x) => x.aberta !== null && x.chances[x.aberta]!.tipo === 'passeMeio');
      total += p.chances.length; meio += p.chances.filter((c) => c.tipo.endsWith('Meio')).length;
      if (p.fim) continue;
      const q = aplicarLance(p, [{ tipo: 'passe', ok: true }]); expect(q.linhas.at(-1)!.tipo).toBe('passeMeio');
      if (q.min >= 89) continue;
      const d = avancar(q); expect(['embalo', 'golEmbalo']).toContain(d.linhas.at(-1)!.tipo); expect(d.embalo).toBe(false); expect(d.nos).toBe(q.nos + (d.linhas.at(-1)!.tipo === 'golEmbalo' ? 1 : 0)); ataques++; gols += d.nos - q.nos;
    }
    expect(meio / total).toBeGreaterThan(0.08); expect(gols / ataques).toBeGreaterThan(0.05); expect(gols / ataques).toBeLessThan(0.25);
  });
  it('o time marca sem você em boa parte dos jogos', () => {
    let com = 0;
    for (let seed = 1; seed <= 300; seed++) if (ate(novaPartida({ ...ENTRADA, seed }), () => false).linhas.some((l) => l.tipo === 'golNosso')) com++;
    expect(com / 300).toBeGreaterThan(0.45); expect(com / 300).toBeLessThan(0.8);
  });
});

describe('encenação no campinho', () => {
  it('ninguém para nem salta, e a bola do gol entra no lado certo na hora do placar', () => {
    const p = novaPartida(ENTRADA), j = new Jogada({ p, sit: null });
    let parado = 0;
    for (let i = 0; i < 1200; i++) {
      const antes = j.times.flat().map((q) => [q.x, q.y] as const); j.passo(1 / 60);
      const anda = j.times.flat().map((q, k) => Math.hypot(q.x - antes[k]![0], q.y - antes[k]![1])); expect(Math.max(...anda)).toBeLessThan(0.8);
      if (anda.filter((d) => d > 0.004).length < 11) parado++;
    }
    expect(parado).toBeLessThan(60);
    for (const lado of [0, 1] as const) {
      j.finalizar(lado, 'gol'); for (let t = 0; t < ATE_A_REDE + 60; t += 1000 / 60) j.passo(1 / 60);
      expect(j.festa?.lado).toBe(lado); expect(lado ? j.bola.x < 0 : j.bola.x > 100).toBe(true); expect(Math.abs(j.bola.y - 32)).toBeLessThan(4);
      for (let i = 0; i < 240; i++) j.passo(1 / 60); expect(j.festa).toBeNull();
    }
  });
});

describe('apito final', () => {
  const partida = novaPartida(ENTRADA), rodar = (j: Jogada, s: number) => { for (let t = 0; t < s; t += 1 / 60) j.passo(1 / 60); };
  it('para a bola e leva todo mundo ao túnel antes de o resultado abrir', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const j = new Jogada({ p: { ...partida, seed }, sit: null });
      rodar(j, 4 + seed * 0.7); j.encerrar(); rodar(j, 0.1);
      const bola = { ...j.bola }; rodar(j, 3.3);
      expect(j.bola.x).toBeCloseTo(bola.x, 1); expect(j.bola.y).toBeCloseTo(bola.y, 1);
      const dentro = j.times.flat().filter((q) => q.y > TUNEL.y - 1 && Math.abs(q.x - TUNEL.x) < 7).length;
      expect(dentro).toBeGreaterThanOrEqual(18);
    }
  });
  it('espera o gol do último minuto terminar', () => {
    const j = new Jogada({ p: partida, sit: null });
    rodar(j, 1); j.finalizar(0, 'gol'); j.encerrar(); rodar(j, 0.5);
    expect(j.apito).toBeLessThan(0);
    rodar(j, 6); expect(j.apito).toBeGreaterThan(0);
  });
});

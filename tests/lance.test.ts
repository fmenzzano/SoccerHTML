import { describe, expect, it } from 'vitest';
import { T, porAtributo } from '../src/config/tuning';
import { ATLETA_LAB, criarRebote, criarSituacao } from '../src/core/cenarios';
import { DT } from '../src/core/campo';
import { CHUTES, pontuar, situacaoDesafio } from '../src/core/desafio';
import { PASSO_QUADRO, avaliarContato, erroBase, fatorForca, novaGravacao, sigmaChute, simular } from '../src/core/lance';
import type { Comando } from '../src/core/tipos';

const cmd = (p: Partial<Comando> = {}): Comando => ({
  alvoX: 2.8, alvoY: 1.6, forca: 0.6, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0, ...p,
});

describe('lance', () => {
  it('é determinístico: mesma seed e mesmo gesto, mesmos quadros', () => {
    const s = criarSituacao('falta', 99, 60);
    const a = novaGravacao(), b = novaGravacao();
    expect(simular(s, ATLETA_LAB, cmd({ efeito: 0.7 }), a)).toEqual(simular(s, ATLETA_LAB, cmd({ efeito: 0.7 }), b));
    expect(a.n).toBe(b.n);
    expect(a.quadros).toEqual(b.quadros);
  });

  it('o goleiro nunca se teletransporta', () => {
    const g = novaGravacao();
    let maior = 0;
    for (let i = 0; i < 300; i++) {
      const s = criarSituacao(i % 2 ? 'rolando' : 'parada', i, 95);
      simular(s, ATLETA_LAB, cmd({ alvoX: i % 3 ? 3.4 : -3.4, alvoY: (i % 5) * 0.5 + 0.15, forca: (i % 10) / 10, tempoJogo: 0.2 }), g);
      for (let q = 1; q < g.n; q++) for (const o of [6, 12]) {
        const x = (k: number) => g.quadros[q * PASSO_QUADRO + o + k]! - g.quadros[(q - 1) * PASSO_QUADRO + o + k]!;
        maior = Math.max(maior, Math.hypot(x(0), x(1), x(2)));
      }
    }
    const teto = porAtributo(T.goleiro.velMao, 99) + porAtributo(T.goleiro.velPasso, 99) + 4;
    expect(maior / DT).toBeLessThan(teto);
  });

  it('segue as tabelas de precisão do GDD', () => {
    expect(erroBase(20)).toBeCloseTo(1.1);
    expect(erroBase(95)).toBeCloseTo(0.18);
    expect(fatorForca(0.8)).toBe(1);
    expect(fatorForca(1)).toBeCloseTo(1.7);
    expect(avaliarContato(0)).toBe('perfeito');
    expect(avaliarContato(-0.15)).toBe('bom');
    expect(avaliarContato(0.5)).toBe('ruim');
  });

  it('demorar com marcador por perto piora a mira', () => {
    const s = criarSituacao('rolando', 5, 50);
    expect(sigmaChute(s, ATLETA_LAB, cmd({ tempoJogo: 0.8 }))).toBeGreaterThan(sigmaChute(s, ATLETA_LAB, cmd({ tempoJogo: 0 })));
  });

  it('mirar por cima do travessão nunca vira gol sem desvio', () => {
    for (let i = 0; i < 200; i++) {
      const r = simular(criarSituacao('parada', i, 40), ATLETA_LAB, cmd({ alvoY: 4.4 }));
      expect(r.gol).toBe(false);
      expect(r.causa).toBe('Mirou por cima');
    }
  });

  it('9 em cada 10 chutes chegam perto de onde o gesto indicou (atleta do laboratório)', () => {
    let perto = 0;
    const n = 1000;
    for (let i = 0; i < n; i++) {
      const s = criarSituacao('parada', i, 40);
      s.goleiro.x = 60; // sem goleiro no caminho: mede só a mira
      const r = simular(s, ATLETA_LAB, cmd({ alvoX: i % 2 ? 2.6 : -2.6, alvoY: 1.2 }));
      if (r.chegada && Math.hypot(r.chegada.x - r.comando.alvoX, r.chegada.y - 1.2) < 0.9) perto++;
    }
    expect(perto / n).toBeGreaterThan(0.9);
  });

  it('gera sobra jogável, e só uma', () => {
    let sobras = 0;
    for (let i = 0; i < 1200; i++) {
      const s = criarSituacao('parada', i, 50);
      const r = simular(s, ATLETA_LAB, cmd({ alvoX: 1.5 }));
      if (!r.rebote) continue;
      sobras++;
      const s2 = criarRebote(s, r.rebote);
      expect(simular(s2, ATLETA_LAB, cmd({ alvoX: -2, tempoJogo: 0.2 })).rebote).toBeNull();
    }
    expect(sobras).toBeGreaterThan(5);
  });
});

describe('desafio', () => {
  it('mesma seed, mesmos dez chutes', () => {
    for (let i = 0; i < CHUTES; i++) expect(situacaoDesafio(7, i)).toEqual(situacaoDesafio(7, i));
    expect(situacaoDesafio(7, 0)).not.toEqual(situacaoDesafio(8, 0));
  });
  it('sequência de gols vale mais', () => {
    const s = criarSituacao('parada', 3, 20);
    const r = { ...simular(s, ATLETA_LAB, cmd()), gol: true, destaques: [] };
    expect(pontuar(r, 3).total).toBe(pontuar(r, 0).total + 30);
  });
});

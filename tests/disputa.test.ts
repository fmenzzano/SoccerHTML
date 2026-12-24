import { describe, expect, it } from 'vitest';
import { novaPartida, type Partida } from '../src/core/partida';
import { fimCobranca, textoLinha, type FimCobranca } from '../src/data/textos';
import { EU, Jogada, PENAL, batedor } from '../src/ui/jogada';

const base = novaPartida({ seed: 7, mandante: true, forcaNossa: 60, forcaDeles: 60, peso: 'decisivo', energia: 90, marcacao: 0, elenco: 50, dez: true, capitao: false, posicao: 'meio', torcida: 50, entra: 0, mata: true });
const p: Partida = { ...base, min: 90, nos: 1, eles: 1, disputa: { comeca: 'nos', nos: [], eles: [] } };
const anda = (j: Jogada, s: number) => { for (let t = 0; t < s; t += 1 / 60) j.passo(1 / 60); };

describe('disputa de pênaltis no campinho', () => {
  it('cada desfecho termina onde a regra decidiu, dos dois lados', () => {
    for (const lado of [0, 1] as const) for (const fim of ['gol', 'defesa', 'cima', 'trave'] as FimCobranca[]) for (let n = 0; n < 5; n++) {
      const j = new Jogada({ p, sit: null });
      anda(j, 2); j.cobrar(lado, n, fim); anda(j, PENAL.bate - 0.1);
      expect(Math.hypot(j.bola.x - 88, j.bola.y - 32)).toBeLessThan(0.5);
      let rede = 0, maisLonge = 0;
      for (let t = 0; t < PENAL.fim - PENAL.bate; t += 1 / 60) { j.passo(1 / 60); rede = Math.max(rede, j.rede); maisLonge = Math.max(maisLonge, j.bola.x); }
      if (fim === 'gol') { expect(rede).toBeGreaterThan(0.9); expect(j.bola.x).toBeGreaterThan(98); expect(Math.abs(j.bola.y - 32)).toBeLessThan(4); }
      else { expect(rede).toBe(0); if (fim === 'cima') expect(maisLonge).toBeGreaterThan(103); else { expect(maisLonge).toBeLessThan(98); expect(j.bola.x).toBeLessThan(95); } }
    }
  });
  it('entre as cobranças os times esperam no meio e só um goleiro fica no gol', () => {
    const j = new Jogada({ p, sit: null }); anda(j, 4);
    for (const time of j.times) for (const q of time.slice(1)) expect(Math.abs(q.x - 52)).toBeLessThan(4);
    expect(j.times.filter((t) => t[0]!.x > 95)).toHaveLength(1);
  });
  it('a terceira nossa é sua, e ninguém repete antes de todos baterem', () => {
    expect(batedor(0, 2)).toBe(EU);
    for (const l of [0, 1] as const) expect(new Set(Array.from({ length: 10 }, (_, n) => batedor(l, n))).size).toBe(10);
  });
  it('a frase e a cena contam a mesma história', () => {
    const v = { nome: 'Zé', eles: 'Rival', nos: 'Nós' }, conta: Record<FimCobranca, RegExp> = { gol: /Gol|marca|converte/i, defesa: /goleiro/, cima: /por cima|isola/, trave: /trave/ };
    for (const tipo of ['penNosso', 'penNossoNao', 'penDeles', 'penDelesNao'] as const) for (let n = 0; n < 100; n++) expect(textoLinha(tipo, n, v)).toMatch(conta[fimCobranca(tipo, n)]);
  });
});

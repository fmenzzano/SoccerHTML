import { describe, expect, it } from 'vitest';
import { energiaNoJogo } from '../src/core/vida';
import * as K from '../src/core/carreira';
import { LIMITE, contratar, faltaPara, itemDe, travaItem } from '../src/core/desempenho';
import { avancar, aplicarLance } from '../src/core/partida';
import { PERFORMANCE } from '../src/data/desempenho';

const nova = (m: Partial<K.Carreira> = {}): K.Carreira => ({ ...K.novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed: 5, acertos: 2 }), dinheiro: 500000, energia: 50, ...m });
const jogar = (c0: K.Carreira, m: Partial<K.Carreira> = {}) => { const c = K.comecarPartida({ ...c0, dilema: null, propostas: [], fimTemporada: null, ...m }); let p = c.partida!; while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: false }]); } return K.encerrarPartida({ ...c, partida: p }); };

describe('itens de performance', () => {
  it('sobem o overall por cima e o que ele rende em campo, sem mexer na ficha', () => {
    const c = nova(), d = contratar(c, 'final'), mais = K.maisOverall(d) - K.maisOverall(c);
    expect(mais).toBe(11); expect(K.media(d.ficha)).toBe(K.media(c.ficha)); expect(d.dinheiro).toBe(500000 - 45000); expect(energiaNoJogo(d, true)).toBe(100);
    expect(K.emCampo(d, 100).finalizacao).toBeGreaterThan(K.emCampo(c, 100).finalizacao + 9);
  });
  it('valem pelos jogos prometidos, só contam quando você joga e avisam no fim', () => {
    let c = contratar(nova(), 'fisioelite'); expect(c.efeitos).toEqual([{ id: 'fisioelite', jogos: 5 }]);
    c = jogar(c); expect(c.efeitos![0]!.jogos).toBe(4);
    c = jogar(c, { desfalque: { motivo: 'lesao', jogos: 1 } }); expect(c.efeitos![0]!.jogos).toBe(4);
    for (let i = 0; i < 3; i++) c = jogar(c);
    expect(c.efeitos![0]!.jogos).toBe(1); c = jogar(c); expect(c.efeitos).toEqual([]); expect(c.posJogo!.acabou).toEqual(['fisioelite']); expect(K.maisOverall(c)).toBe(K.maisOverall(nova()));
  });
  it('no máximo dois juntos, sem repetir, com espera e só com dinheiro', () => {
    let c = contratar(contratar(nova(), 'cafe'), 'video'); expect(c.efeitos).toHaveLength(LIMITE);
    expect([travaItem(c, 'cafe'), travaItem(c, 'final')]).toEqual(['ativo', 'limite']); expect(contratar(c, 'final')).toBe(c);
    c = jogar(c); expect(faltaPara(c, 'cafe')).toBe(1); expect(travaItem(c, 'cafe')).toBe('espera'); c = jogar(c); expect(travaItem(c, 'cafe')).toBe(null);
    expect(travaItem(nova({ dinheiro: 10 }), 'cafe')).toBe('dinheiro');
  });
  it('save estranho não trava, e o mais caro é o mais forte por jogo', () => {
    const v = JSON.parse(JSON.stringify({ ...nova(), efeitos: [{ id: 'x', jogos: 3 }, { id: 'cafe', jogos: -1 }, { id: 'video', jogos: 2 }] })); expect(K.carreiraValida(v)!.efeitos).toEqual([{ id: 'video', jogos: 2 }]);
    const soma = (id: string) => K.maisOverall({ ...nova(), efeitos: [{ id, jogos: 1 }] }); expect(PERFORMANCE.every((q) => soma(q.id) <= soma('final'))).toBe(true); expect(itemDe('nada')).toBeUndefined();
  });
});

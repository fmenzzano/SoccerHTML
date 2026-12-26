import { describe, expect, it } from 'vitest';
import { bagunca } from '../scripts/bagunca';
import * as K from '../src/core/carreira';
import { podeProcurar, procurar } from '../src/core/janela';
import { comprarVeraneio } from '../src/core/patrimonio';
import { tetoEnergia } from '../src/core/vida';
import { VERANEIOS } from '../src/data/vida';

const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 8, acertos: 2 });

describe('robô bagunceiro', () => {
  // Seeds que passam por Brasil, Europa, torneios, playoff, janela e dilemas.
  it.each([1, 20, 41])('ações em qualquer ordem não quebram a carreira nem mudam o save (seed %i)', (s) => { expect(bagunca(s, 3)).toEqual([]); });
});

describe('bugs achados pelo robô', () => {
  it('procurar um clube que não existe mais não derruba a janela', () => {
    const c: K.Carreira = nova(); c.janela = { pedidos: 3, respostas: [], renova: c.salario, assinou: false, pediuMais: false, negociou: [] };
    expect(podeProcurar(c, 'NAOEXISTE')).toBe(false); expect(procurar(c, 'NAOEXISTE')).toBe(c);
  });
  it('comprar casa de folga não deixa energia acima do teto', () => {
    const c = { ...nova(), dinheiro: 1e8 }, d = VERANEIOS.reduce((x, _, n) => comprarVeraneio(x, n), { ...c, energia: tetoEnergia(c) } as K.Carreira);
    expect(d.patrimonio.veraneios).toHaveLength(VERANEIOS.length); expect(d.energia).toBeLessThanOrEqual(tetoEnergia(d));
    expect(K.carreiraValida(structuredClone(d))!.energia).toBe(d.energia);
  });
  it('chuteira ou ano estragado no save não custa a carreira', () => {
    const c = nova(), v = K.carreiraValida({ ...c, calcada: null, historico: [null] })!;
    expect(v.calcada).toBe('surrada'); expect(v.historico).toEqual([]); expect(K.carreiraValida(structuredClone(v))).toBeTruthy();
  });
});

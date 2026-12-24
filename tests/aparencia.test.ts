import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { aparenciaValida, luxo, mudarVisual } from '../src/core/aparencia';
import { APARENCIA, LUXOS, type Luxo } from '../src/data/aparencia';

const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 7, acertos: 2 });
describe('visual e luxo', () => {
  it('troca só o que existe', () => {
    const c = mudarVisual(nova(), { corte: 'dreads', cor: 3, cabeca: 'jesus', camisa: 'fora' });
    expect(c.aparencia).toEqual({ ...APARENCIA, corte: 'dreads', cor: 3, cabeca: 'jesus', camisa: 'fora' });
    expect(aparenciaValida({ corte: 'toString', cor: 99, barba: 3 })).toEqual(APARENCIA); expect(aparenciaValida(null)).toEqual(APARENCIA);
  });
  it('namoro só a partir dos 18 anos', () => {
    expect(mudarVisual(nova(), { companhia: 'namorada' }).aparencia.companhia).toBe('ninguem');
    expect(mudarVisual({ ...nova(), idade: 18 }, { companhia: 'namorado' }).aparencia.companhia).toBe('namorado');
  });
  it('luxo cobra uma vez, depois só guarda e usa, e vale conquista', () => {
    let c: K.Carreira = { ...nova(), dinheiro: 3000 };
    expect(luxo(c, 'relogio')).toBe(c);
    c = luxo(c, 'oculos'); expect([c.dinheiro, c.luxos, c.usa]).toEqual([500, ['oculos'], ['oculos']]); expect(c.conquistas).toContain('luxo1');
    c = luxo(c, 'oculos'); expect([c.dinheiro, c.luxos, c.usa]).toEqual([500, ['oculos'], []]);
    c = luxo(c, 'oculos'); expect(c.usa).toEqual(['oculos']);
    c = { ...c, dinheiro: 5e6 }; for (const k of Object.keys(LUXOS) as Luxo[]) if (!c.luxos.includes(k)) c = luxo(c, k);
    expect(c.conquistas).toContain('luxo6');
  });
  it('save antigo ganha o visual padrão, e valor estranho não derruba a carreira', () => {
    const v = JSON.parse(JSON.stringify(nova())); delete v.aparencia; delete v.luxos; delete v.usa;
    expect(K.carreiraValida(v)).toEqual(nova());
    const e = K.carreiraValida({ ...v, aparencia: { corte: 'x' }, luxos: ['jato', 'jato', 'nave'], usa: ['relogio', 'jato'] })!;
    expect([e.aparencia, e.luxos, e.usa]).toEqual([APARENCIA, ['jato'], ['jato']]);
  });
});

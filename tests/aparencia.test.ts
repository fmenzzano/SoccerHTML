import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { aparenciaValida, comprarAcessorio, luxo, mudarPele, mudarVisual } from '../src/core/aparencia';
import { APARENCIA, BARBAS, CORTES, LUXOS, TIPOS_BARBA, TIPOS_CORTE, type Luxo } from '../src/data/aparencia';

const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 7, acertos: 2 });
describe('visual e luxo', () => {
  it('troca só o que existe', () => {
    const c = mudarVisual(nova(), { corte: 'dreads', cor: 3, camisa: 'fora' });
    expect(c.aparencia).toEqual({ ...APARENCIA, corte: 'dreads', cor: 3, camisa: 'fora' });
    expect(aparenciaValida({ corte: 'toString', cor: 99, barba: 3 })).toEqual(APARENCIA); expect(aparenciaValida(null)).toEqual(APARENCIA);
  });
  it('o tom de pele muda depois de criar, dentro da lista', () => {
    expect(mudarPele(nova(), 4).pele).toBe(4); for (const x of [-1, 8, 1.5, NaN]) expect(mudarPele(nova(), x).pele).toBe(2);
  });
  it('acessório se compra uma vez e já sai no corpo; sem comprar, não veste', () => {
    let c: K.Carreira = { ...nova(), dinheiro: 500 };
    expect(mudarVisual(c, { cabeca: 'jesus' })).toBe(c); expect(comprarAcessorio(c, 'brilhante', { brinco: 'brilhante' })).toBe(c);
    c = comprarAcessorio(c, 'jesus', { cabeca: 'jesus' }); expect([c.dinheiro, c.aparencia.cabeca]).toEqual([100, 'jesus']);
    expect(comprarAcessorio(c, 'jesus', { cabeca: 'jesus' })).toBe(c);
    c = mudarVisual(mudarVisual(c, { cabeca: 'nada' }), { cabeca: 'jesus' }); expect([c.dinheiro, c.aparencia.cabeca]).toEqual([100, 'jesus']);
  });
  it('save antigo continua dono do que já usava', () => {
    const v = JSON.parse(JSON.stringify(nova())); delete v.acessorios; v.aparencia = { ...v.aparencia, cabeca: 'faixa', brinco: 'argola' };
    const c = K.carreiraValida(v)!; expect(c.acessorios).toEqual(['faixa', 'argola']); expect(c.aparencia.cabeca).toBe('faixa');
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
  it('brinco de save antigo vira ouro e a cor não custa nada', () => {
    const antiga: Record<string, unknown> = { ...APARENCIA, brinco: 'argola' }; delete antiga.metal;
    expect(aparenciaValida(antiga).metal).toBe('ouro'); expect(aparenciaValida({ ...antiga, metal: 'uranio' }).metal).toBe('ouro');
    const c = nova(); expect(mudarVisual(c, { metal: 'azul' })).toMatchObject({ dinheiro: c.dinheiro, aparencia: { metal: 'azul' } });
  });
  it('todo corte e toda barba aparecem uma vez só no editor', () => {
    for (const [tipos, todos] of [[TIPOS_CORTE, CORTES], [TIPOS_BARBA, BARBAS]] as const) { const k = Object.values(tipos).flatMap((t) => Object.keys(t)); expect(new Set(k).size).toBe(k.length); expect(k.sort()).toEqual(Object.keys(todos).sort()); }
  });
});

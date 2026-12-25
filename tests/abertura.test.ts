import { describe, expect, it } from 'vitest';
import { ABRE, faltaAbrir, proximaAbertura } from '../src/core/abertura';
import { avisoDaVez, avisos } from '../src/core/avisos';
import { novaCarreira } from '../src/core/carreira';

const nova = () => novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed: 1, acertos: 2 });
describe('o jogo se abre aos poucos', () => {
  it('novato vê só chuteira e performance; o resto abre com os jogos', () => {
    const c = nova(), com = (jogos: number) => ({ ...c, marcas: { ...c.marcas, jogos } });
    expect(faltaAbrir(c, 'chuteiras')).toBe(0); expect(faltaAbrir(c, 'performance')).toBe(0); expect(faltaAbrir(c, 'casa')).toBe(ABRE.casa);
    expect(proximaAbertura(c)).toEqual({ falta: 5, blocos: ['casa', 'carro'] }); expect(proximaAbertura(com(5))).toEqual({ falta: 3, blocos: ['luxo'] }); expect(proximaAbertura(com(12))).toBeNull();
  });
  it('carreira antiga sem o contador já vem aberta', () => {
    const c = nova(); expect(proximaAbertura({ ...c, marcas: {}, temporada: { ...c.temporada, jogos: 14 } })).toBeNull();
  });
  it('com dinheiro sobrando, o novato não é mandado para a imobiliária, e casa nunca ocupa o Início', () => {
    const c = { ...nova(), dinheiro: 60_000 }, d = { ...c, marcas: { ...c.marcas, jogos: 20 } };
    expect(avisos(c).some((a) => a.secao === 'casa')).toBe(false); expect(avisos(d).some((a) => a.secao === 'casa')).toBe(true); expect(avisoDaVez(d)?.secao).not.toBe('casa');
  });
});

import { describe, expect, it } from 'vitest';
import { CLUBES, clubeBase } from '../src/data/clubes';
import { ESTRANGEIROS } from '../src/data/mundo';
import { SELECOES } from '../src/data/selecoes';
import { COM_EXCECAO, uniforme, uniformeReserva } from '../src/data/uniformes';
import { figurino } from '../src/ui/carreira';

describe('uniformes', () => {
  it('Real Madrid joga todo de branco e troca para o verde contra time branco', () => {
    const real = clubeBase('ESP.RMA'), k = uniforme(real);
    expect([k.camisa, k.calcao, k.meiao]).toEqual(['#fafafa', '#fafafa', '#fafafa']);
    expect(figurino(clubeBase('SAN'), real, 0, 'surrada').eles.camisa).toBe(uniformeReserva(real).camisa);
  });
  it('toda exceção aponta para um clube que existe', () => {
    const ids = new Set([...CLUBES, ...ESTRANGEIROS, ...SELECOES].map((c) => c.id));
    expect(COM_EXCECAO.filter((id) => !ids.has(id))).toEqual([]);
    expect(new Set(COM_EXCECAO).size).toBe(COM_EXCECAO.length);
  });
});

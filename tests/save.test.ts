import { describe, expect, it } from 'vitest';
import { salvoInicial, validar } from '../src/save/local';

describe('save', () => {
  it('mantém um estado válido', () => {
    const s = { ...salvoInicial(), recorde: 900, recordeGols: 7, desafio: { seed: 4, marcas: [{ gol: true, pontos: 100 }] } };
    expect(validar(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('dado corrompido volta ao padrão em vez de quebrar', () => {
    expect(validar(null)).toEqual(salvoInicial());
    expect(validar({ schemaVersion: 99, recorde: 5 })).toEqual(salvoInicial());
    expect(validar({ schemaVersion: 1, recorde: 'x', desafio: { seed: 1, marcas: 'oi' } })).toEqual(salvoInicial());
  });
});

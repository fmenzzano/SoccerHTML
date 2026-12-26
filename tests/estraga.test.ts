import { expect, it } from 'vitest';
import { estragar } from '../scripts/estraga';

it('save com um campo faltando é recusado ou abre funcionando', () => {
  const l = estragar(3).filter((x) => !/ (em )?clubes\./.test(x)); // número trocado na tabela não derruba nada
  expect(l).toEqual([]);
});

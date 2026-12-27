/** Como cada robô resolve um lance da partida, contando os acertos. */
import type { Rng } from '../src/core/rng';
import { jogarChance as jogar, type Robo } from '../src/core/robo';
import type { Atributos, Etapa, Situacao } from '../src/core/tipos';

/** Acertos e tentativas de cada tipo de lance. */
export const conta: Record<string, [number, number]> = {};
const marca = (k: string, ok: boolean) => { const c = (conta[k] ??= [0, 0]); c[1]++; if (ok) c[0]++; };
export const jogarChance = (s: Situacao, a: Atributos, robo: Robo, rng: Rng): Etapa[] => jogar(s, a, robo, rng, marca);

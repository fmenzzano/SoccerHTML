import { T, porAtributo } from '../config/tuning';
import { criarSituacao } from './cenarios';
import { posicaoBase } from './goleiro';
import { Rng, derivar } from './rng';
import type { Atributos, Situacao } from './tipos';

export function criarDrible(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 17));
  const x = rng.entre(-5, 5), z = rng.entre(21, 25), d = Math.hypot(x, z);
  const g = posicaoBase(x, z, 1.2);
  return {
    tipo: 'drible', seed, bola: { x, z, vx: 0, vz: -1.5 }, goleiro: { nivel, x: g.x, z: g.z },
    defensores: [{ tipo: 'zaga', x: x - (x / d) * 3, z: z - (z / d) * 3, altura: T.defensor.altura, pulo: 9 }],
    vento: 0, temAnel: false, bote: { lado: rng.sinal(), quando: rng.entre(0.55, 1.25) },
  };
}

/** No meio-campo: passou pelo marcador, o time sobe com você. */
export function criarDribleMeio(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 29)), s = criarDrible(seed, nivel), x = rng.entre(-13, 13), z = rng.entre(43, 49), d = Math.hypot(x, z), g = posicaoBase(x, z, 2);
  return { ...s, meio: true, bola: { ...s.bola, x, z }, goleiro: { nivel, x: g.x, z: g.z }, defensores: s.defensores.map((m) => ({ ...m, x: x - (x / d) * 3, z: z - (z / d) * 3 })) };
}

export function janelaDrible(a: Atributos, nivel: number): number {
  const k = Math.max(0, Math.min(1, (nivel - 40) / 50));
  return porAtributo(T.drible.janela, a.drible ?? 50) * (1 - k * (1 - T.drible.marcadorForte));
}

/** Depois da finta: chute de bola rolando, mais perto, com o marcador batido. */
export function depoisDoDrible(s: Situacao, lado: 1 | -1): Situacao {
  const p = criarSituacao('rolando', derivar(s.seed, 41), s.goleiro.nivel, 'normal');
  const x = s.bola.x + lado * 1.7, z = s.bola.z - 4.2;
  const g = posicaoBase(x, z, 0.9);
  return { ...p, ...(s.nivelTime === undefined ? {} : { nivelTime: s.nivelTime }), bola: { x, z, vx: lado * 0.3, vz: -2.2 }, goleiro: { nivel: s.goleiro.nivel, x: g.x, z: g.z }, defensores: [{ tipo: 'marcador', x: x - lado * 3, z: z + 3.4, altura: T.defensor.altura, pulo: 9 }] };
}

export function criarPenalti(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 19));
  const r = rng.next();
  return {
    tipo: 'penalti', seed, bola: { x: 0, z: 11, vx: 0, vz: 0 }, goleiro: { nivel, x: 0, z: 0.15 }, defensores: [], vento: 0, temAnel: false,
    palpite: r < 0.12 ? { x: 0, y: 1.1 } : { x: (r < 0.56 ? -1 : 1) * rng.entre(2.0, 2.9), y: rng.entre(0.3, 1.5) },
  };
}

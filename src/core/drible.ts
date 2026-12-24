import { T, porAtributo } from '../config/tuning';
import { criarSituacao } from './cenarios';
import { posicaoBase } from './goleiro';
import { Rng, derivar } from './rng';
import type { Atributos, NomeDrible, Situacao } from './tipos';

export type { NomeDrible };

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

/** Repertório: cada drible aparece quando o atributo Drible chega no nível. */
export interface Drible { nome: string; nivel: number; gesto: string; efeito: string; /** Segundos da finta. */ tempo: number; /** Onde a bola termina, contado do começo: para o lado e para a frente. */ sai: number; anda: number; /** Vai por dentro do marcador, no lado do bote. */ porDentro?: boolean }
export const DRIBLES: Record<NomeDrible, Drible> = {
  corte: { nome: 'Corte', nivel: 0, gesto: 'Depois do bote, arraste para o lado livre', efeito: 'O básico que funciona', tempo: 0.6, sai: 1.7, anda: 4.2 },
  pedalada: { nome: 'Pedalada', nivel: 60, gesto: 'Antes do bote, arraste para um lado', efeito: 'Ele cai para esse lado e você sai pelo outro', tempo: 0.7, sai: 1.7, anda: 4.2 },
  caneta: { nome: 'Caneta', nivel: 68, gesto: 'Depois do bote, arraste curto para cima', efeito: 'Entre as pernas: sai mais perto do gol', tempo: 0.7, sai: 1.25, anda: 5.6, porDentro: true },
  elastico: { nome: 'Elástico', nivel: 76, gesto: 'Arraste para o mesmo lado do bote', efeito: 'A bola vai e volta: o lado errado vira drible', tempo: 0.75, sai: 1.8, anda: 4.6 },
  roleta: { nome: 'Roleta', nivel: 84, gesto: 'Depois do bote, arraste para baixo', efeito: 'Gira em cima da bola e protege do marcador', tempo: 0.9, sai: 1.9, anda: 5 },
  chapeu: { nome: 'Chapéu', nivel: 92, gesto: 'Depois do bote, arraste longo para cima', efeito: 'Por cima dele: sai na cara do gol', tempo: 1, sai: 1.25, anda: 6.4, porDentro: true },
};
export const NOMES_DRIBLE = Object.keys(DRIBLES) as NomeDrible[];
/** Drible é técnica: cansaço encurta a reação, mas não faz esquecer o que você sabe. */
export const sabe = (a: Atributos, d: NomeDrible) => (a.repertorio ?? a.drible ?? 50) >= DRIBLES[d].nivel;
/** O drible mais novo que este nível já faz. */
export const melhorDrible = (nivel: number): NomeDrible => NOMES_DRIBLE.filter((d) => nivel >= DRIBLES[d].nivel).at(-1)!;
/** Lado em que a bola termina, conforme o lado do bote. */
export const ladoDaSaida = (d: NomeDrible, bote: 1 | -1): 1 | -1 => (DRIBLES[d].porDentro ? bote : bote === 1 ? -1 : 1);
/** O marcador fica 1,5 m à frente e 1,25 m para o lado do bote. */
const NO_MARCADOR = 1.5;
const liso = (k: number) => k * k * (3 - 2 * k);
/** Caminho da bola na finta, `k` de 0 a 1: para o lado, para a frente e altura. */
export function bolaNaFinta(d: NomeDrible, k: number, lado: 1 | -1): { x: number; z: number; y: number } {
  // Os últimos 80 cm são da corrida que emenda no chute.
  const q = DRIBLES[d], fim = q.sai * lado, anda = q.anda - 0.8, sai = 1 - (1 - k) * (1 - k);
  if (d === 'elastico') { const vai = Math.sin((Math.min(1, k / 0.3) * Math.PI) / 2), volta = liso(Math.max(0, (k - 0.3) / 0.7)); return { x: -lado * 0.7 * vai * (1 - volta) + fim * volta, z: anda * k * k * (1.6 - 0.6 * k), y: 0 }; }
  if (d === 'roleta') { const solta = liso(Math.max(0, (k - 0.3) / 0.7)); return { x: fim * solta, z: anda * (0.3 * k + 0.7 * solta), y: 0 }; }
  if (q.porDentro) { const z = d === 'caneta' ? anda * sai : anda * k; return { x: fim * Math.min(1, z / NO_MARCADOR), z, y: d === 'chapeu' ? Math.sin(Math.PI * Math.min(1, k / 0.9)) * 2.6 : 0 }; }
  return { x: fim * sai, z: anda * k, y: 0 };
}

export function janelaDrible(a: Atributos, nivel: number): number {
  const k = Math.max(0, Math.min(1, (nivel - 40) / 50));
  return porAtributo(T.drible.janela, a.drible ?? 50) * (1 - k * (1 - T.drible.marcadorForte));
}

/** Depois da finta: chute de bola rolando, mais perto, com o marcador batido. */
export function depoisDoDrible(s: Situacao, lado: 1 | -1, d: NomeDrible = 'corte'): Situacao {
  const p = criarSituacao('rolando', derivar(s.seed, 41), s.goleiro.nivel, 'normal');
  const x = s.bola.x + lado * DRIBLES[d].sai, z = s.bola.z - DRIBLES[d].anda;
  const g = posicaoBase(x, z, 0.9);
  return { ...p, ...(s.nivelTime === undefined ? {} : { nivelTime: s.nivelTime }), bola: { x, z, vx: lado * 0.3, vz: -2.2 }, goleiro: { nivel: s.goleiro.nivel, x: g.x, z: g.z }, defensores: [{ tipo: 'marcador', x: x - lado * (DRIBLES[d].porDentro ? 2.6 : 3), z: z + 3.4, altura: T.defensor.altura, pulo: 9 }] };
}

export function criarPenalti(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 19));
  const r = rng.next();
  return {
    tipo: 'penalti', seed, bola: { x: 0, z: 11, vx: 0, vz: 0 }, goleiro: { nivel, x: 0, z: 0.15 }, defensores: [], vento: 0, temAnel: false,
    palpite: r < 0.12 ? { x: 0, y: 1.1 } : { x: (r < 0.56 ? -1 : 1) * rng.entre(2.0, 2.9), y: rng.entre(0.3, 1.5) },
  };
}

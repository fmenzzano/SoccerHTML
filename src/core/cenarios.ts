import { T } from '../config/tuning';
import { CAMPO } from './campo';
import { posicaoBase } from './goleiro';
import { Rng, derivar } from './rng';
import type { Atributos, Defensor, Situacao, TipoCenario } from './tipos';

export const ATLETA_LAB: Atributos = { finalizacao: 60, forca: 60, efeito: 60, mentalidade: 60 };

export type Colocacao = 'normal' | 'adiantado' | 'esquerda' | 'direita';

function goleiro(rng: Rng, bx: number, bz: number, nivel: number, col?: Colocacao): Situacao['goleiro'] {
  const c = col ?? rng.escolher<Colocacao>(['normal', 'normal', 'normal', 'esquerda', 'direita', 'adiantado']);
  const base = posicaoBase(bx, bz, c === 'adiantado' && bz > 13 ? rng.entre(3.2, 4.2) : rng.entre(0.5, 1.0));
  const desvio = c === 'esquerda' ? -rng.entre(0.7, 1.1) : c === 'direita' ? rng.entre(0.7, 1.1) : rng.entre(-0.15, 0.15);
  return { nivel, x: base.x + desvio, z: base.z };
}

export function criarSituacao(tipo: Exclude<TipoCenario, 'rebote'>, seed: number, nivel: number, col?: Colocacao): Situacao {
  const rng = new Rng(derivar(seed, 3));
  if (tipo === 'parada') {
    const x = rng.entre(-4, 4), z = rng.entre(16, 19);
    return { tipo, seed, bola: { x, z, vx: 0, vz: 0 }, goleiro: goleiro(rng, x, z, nivel, col), defensores: [], vento: 0, temAnel: false };
  }
  if (tipo === 'rolando') {
    const lado = rng.sinal();
    const x = rng.entre(-5, 5), z = rng.entre(15, 21);
    const s: Situacao = {
      tipo, seed,
      bola: { x, z, vx: -lado * rng.entre(0.8, 1.8), vz: -rng.entre(1.6, 2.8) },
      goleiro: goleiro(rng, x, z, nivel, col),
      defensores: [],
      vento: 0,
      temAnel: true,
    };
    // Um marcador vem de lado, fechando parte do gol; às vezes há um segundo na sobra.
    const ang = rng.entre(0.5, 0.95) * lado;
    const d = rng.entre(6, 7.5);
    s.defensores.push({ tipo: 'marcador', x: x + Math.sin(ang) * d, z: z - Math.cos(ang) * d, altura: T.defensor.altura, pulo: 9 });
    if (rng.next() < 0.35) {
      s.defensores.push({ tipo: 'barreira', x: x * 0.5 - lado * rng.entre(0.8, 2), z: z * 0.5, altura: T.defensor.altura, pulo: 9 });
    }
    return s;
  }
  const x = rng.entre(-8, 8), z = rng.entre(19, 25);
  const dist = Math.hypot(x, z);
  const n = dist < 22 ? 5 : 4;
  // A barreira cobre o canto do lado da bola; o goleiro cuida do outro.
  const cobre = x >= 0 ? 1 : -1;
  const px = cobre * CAMPO.meiaLargura * 0.62;
  const ux = (px - x) / Math.hypot(px - x, z), uz = -z / Math.hypot(px - x, z);
  const cx = x + ux * CAMPO.distBarreira, cz = z + uz * CAMPO.distBarreira;
  const defs: Defensor[] = [];
  const pulo = rng.entre(0.1, 0.2);
  for (let i = 0; i < n; i++) {
    const k = (i - (n - 1) / 2) * 0.52;
    defs.push({ tipo: 'barreira', x: cx - uz * k, z: cz + ux * k, altura: T.defensor.altura + rng.entre(-0.08, 0.08), pulo: pulo + rng.entre(0, 0.05) });
  }
  const g = goleiro(rng, x, z, nivel, col ?? 'normal');
  g.x -= cobre * 0.7;
  const vento = rng.entre(-1, 1) * T.defensor.ventoMax;
  return { tipo, seed, bola: { x, z, vx: 0, vz: 0 }, goleiro: g, defensores: defs, vento: Math.abs(vento) < 0.2 ? 0 : vento, temAnel: false };
}

/** Segundo chute com a sobra: goleiro ainda se levantando, anel mais rápido. */
export function criarRebote(anterior: Situacao, r: { x: number; z: number; goleiroX: number; goleiroZ: number }): Situacao {
  const gx = Math.max(-3.4, Math.min(3.4, r.goleiroX));
  return {
    tipo: 'rebote',
    seed: derivar(anterior.seed, 501),
    bola: { x: r.x, z: Math.max(6, r.z), vx: 0, vz: 0 },
    goleiro: { nivel: anterior.goleiro.nivel, x: gx * 0.75, z: Math.max(0.5, Math.min(1.2, r.goleiroZ)) },
    defensores: [],
    vento: 0,
    temAnel: true,
  };
}

import { criarSituacao, type Colocacao } from './cenarios';
import { derivar } from './rng';
import type { Destaque, Resultado, Situacao } from './tipos';

export const CHUTES = 10;

type Etapa = { tipo: 'parada' | 'rolando' | 'falta'; nivel: number; col?: Colocacao };

/** Começa fácil e aperta: do goleiro da várzea ao paredão. */
const ROTEIRO: readonly Etapa[] = [
  { tipo: 'parada', nivel: 38 },
  { tipo: 'rolando', nivel: 42 },
  { tipo: 'parada', nivel: 48, col: 'adiantado' },
  { tipo: 'falta', nivel: 46 },
  { tipo: 'rolando', nivel: 52 },
  { tipo: 'rolando', nivel: 58 },
  { tipo: 'falta', nivel: 58 },
  { tipo: 'parada', nivel: 66 },
  { tipo: 'rolando', nivel: 70 },
  { tipo: 'falta', nivel: 76 },
];

export function situacaoDesafio(seed: number, i: number): Situacao {
  const e = ROTEIRO[i % CHUTES]!;
  return criarSituacao(e.tipo, derivar(seed, i), e.nivel, e.col);
}

export const BONUS: Record<Destaque, { nome: string; pontos: number }> = {
  angulo: { nome: 'No ângulo', pontos: 60 },
  cobertura: { nome: 'Cavadinha', pontos: 60 },
  falta: { nome: 'De falta', pontos: 40 },
  curva: { nome: 'Com efeito', pontos: 30 },
  bomba: { nome: 'Bomba', pontos: 25 },
  trave: { nome: 'Beijou a trave', pontos: 20 },
  rebote: { nome: 'No rebote', pontos: 0 },
  frango: { nome: 'Frango', pontos: 0 },
};

export interface Pontos { total: number; itens: { nome: string; pontos: number }[] }

/** `sequencia` é quantos gols seguidos vieram antes deste. */
export function pontuar(r: Resultado, sequencia: number): Pontos {
  if (!r.gol) return r.desfecho === 'trave' ? { total: 10, itens: [{ nome: 'Na trave', pontos: 10 }] } : { total: 0, itens: [] };
  const itens = [{ nome: 'Gol', pontos: r.destaques.includes('rebote') ? 60 : 100 }];
  for (const d of r.destaques) if (BONUS[d].pontos) itens.push(BONUS[d]);
  if (r.comando.contato === 'perfeito') itens.push({ nome: 'Contato perfeito', pontos: 20 });
  if (sequencia > 0) itens.push({ nome: `${sequencia + 1} seguidos`, pontos: Math.min(5, sequencia) * 10 });
  return { total: itens.reduce((s, i) => s + i.pontos, 0), itens };
}

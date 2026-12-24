/** Quanto rende um nível de atleta, para o robô mediano. `npx tsx scripts/niveis.ts <nível> [chutes]`; rode um processo por nível. */
import { velocidadeForte } from '../src/config/tuning';
import { criarSituacao } from '../src/core/cenarios';
import { criarDrible, depoisDoDrible, janelaDrible, melhorDrible } from '../src/core/drible';
import { Rng } from '../src/core/rng';
import { chutarRobo } from './robos';

const N = Number(process.argv[3] ?? 800);
{
  const v = Number(process.argv[2] ?? 60);
  const a = { finalizacao: v, forca: v, efeito: v, mentalidade: v, passe: v, drible: v, velocidade: v }, rng = new Rng(7);
  const taxa = (cria: (s: number) => ReturnType<typeof criarSituacao> | null) => { let g = 0; for (let i = 0; i < N; i++) { const s = cria(i + 1); if (s && chutarRobo(s, a, 'medio', rng).gol) g++; } return `${Math.round((g / N) * 100)}%`; };
  const par = (f: (nivel: number) => (s: number) => ReturnType<typeof criarSituacao> | null) => `${taxa(f(66))} ${taxa(f(86))}`;
  console.log(v, '|', Math.round(velocidadeForte(v) * 3.6), '|', par((n) => (s) => criarSituacao('rolando', s, n)), '|', par((n) => (s) => criarSituacao('falta', s, n)), '|',
    par((n) => (s) => (0.52 + rng.gauss() * 0.11 < janelaDrible(a, n) && rng.next() > 0.05 ? depoisDoDrible(criarDrible(s, n), 1, melhorDrible(v)) : null)));
}

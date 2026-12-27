/** Robôs jogam amistosos online com cada par de táticas. `npx tsx scripts/amistoso.ts [jogos por par] [iniciante|medio|experiente]` */
import { ATLETA_AMISTOSO, TATICAS, fimDe, eGol, roteiro, situacaoDe } from '../src/core/amistoso';
import { Rng, derivar } from '../src/core/rng';
import { jogarChance } from './chance';
import type { Robo } from './robos';

const N = Number(process.argv[2] ?? 300), robo = (process.argv[3] ?? 'medio') as Robo, outro = (process.argv[4] ?? robo) as Robo, rng = new Rng(5);
console.log('você x rival | lances | gols | vitória, empate, derrota');
let lances = 0, gols = 0; const tipos: Record<string, [number, number]> = {};
for (const a of TATICAS) for (const b of TATICAS) {
  const q = [0, 0] as [number, number], g = [0, 0] as [number, number]; let v = 0, e = 0;
  for (let i = 0; i < N; i++) {
    const pl = [0, 0] as [number, number];
    for (const l of roteiro(derivar(i + 1, 3), [a, a], [b, b])) {
      const fez = eGol(fimDe(jogarChance(situacaoDe(l), ATLETA_AMISTOSO, l.lado ? outro : robo, rng))), t = (tipos[l.tipo] ??= [0, 0]);
      q[l.lado]++; lances++; t[1]++; if (fez) { pl[l.lado]++; gols++; t[0]++; }
    }
    g[0] += pl[0]; g[1] += pl[1]; if (pl[0] > pl[1]) v++; else if (pl[0] === pl[1]) e++;
  }
  const p = (x: number) => (x / N).toFixed(1), c = (x: number) => `${Math.round((x / N) * 100)}%`;
  console.log(`${a} x ${b}`.padEnd(16), '|', p(q[0]), p(q[1]), '|', p(g[0]), p(g[1]), '|', c(v), c(e), c(N - v - e));
}
console.log(`cada lance vira gol: ${Math.round((gols / lances) * 100)}%`, Object.entries(tipos).map(([k, [x, y]]) => `${k} ${Math.round((x / y) * 100)}%`).join(', '));

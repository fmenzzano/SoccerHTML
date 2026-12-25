/** Quanto sai de cada real no Trader, por moeda e por jeito de vender. Uso: npx tsx scripts/trader.ts [operações] */
import { derivar } from '../src/core/rng';
import { caminho, recebe } from '../src/core/trader';
import { MOEDAS, type Moeda } from '../src/data/vida';

const N = Number(process.argv[2] ?? 60000), pc = (n: number) => `${((n / N) * 100).toFixed(1)}%`.padStart(6);
const jeitos: [string, (v: number[]) => number][] = [
  ['até o fim', (v) => v.length - 1],
  ['na metade do tempo', (v) => Math.min(36, v.length - 1)],
  ['ao subir 50%', (v) => { const i = v.findIndex((x) => x >= 1.5); return i < 0 ? v.length - 1 : i; }],
  ['ao dobrar ou cair 30%', (v) => { const i = v.findIndex((x) => x >= 2 || x <= 0.7); return i < 0 ? v.length - 1 : i; }],
];
for (const k of Object.keys(MOEDAS) as Moeda[]) {
  const l = Array.from({ length: N }, (_, i) => caminho(derivar(7, i), k));
  console.log(`\n${MOEDAS[k].nome}: chegou a dobrar em algum momento ${pc(l.filter((v) => Math.max(...v) >= 2.05).length)}, bateu o teto ${pc(l.filter((v) => Math.max(...v) >= 10).length)}`);
  for (const [nome, f] of jeitos) {
    const r = l.map((v) => recebe(1000, v[f(v)]!) / 1000);
    console.log(`  vende ${nome.padEnd(22)} volta ${(r.reduce((a, b) => a + b, 0) / N).toFixed(3)} por real | pó ${pc(r.filter((x) => x === 0).length)} | menos da metade ${pc(r.filter((x) => x > 0 && x < 0.5).length)} | perde ${pc(r.filter((x) => x >= 0.5 && x < 1).length)} | ganha ${pc(r.filter((x) => x >= 1 && x < 2).length)} | dobra ou mais ${pc(r.filter((x) => x >= 2).length)}`);
  }
}

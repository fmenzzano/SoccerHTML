/** Quanto entra no pênalti online, pelo canto do goleiro. `npx tsx scripts/duelo.ts [nível do goleiro]` */
import { ATLETA_DUELO, CANTOS, cobranca } from '../src/core/duelo';
import { simular } from '../src/core/lance';
const nivel = Number(process.argv[2]) || undefined, imp = Number(process.argv[3]) || 0, N = 600;
const taxa = (x: number, y: number, forca: number, canto: number) => {
  let g = 0;
  for (let i = 0; i < N; i++) { const s = cobranca(i * 7919, 1, 0, canto); if (nivel) s.goleiro.nivel = nivel; if (imp) s.palpite!.impulso = imp; g += Number(simular(s, ATLETA_DUELO, { alvoX: x, alvoY: y, forca, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0 }).gol); }
  return `${Math.round((g / N) * 100)}%`.padStart(5);
};
console.log('% de gol. Colunas: canto do goleiro, 0 a 5 (0 a 2 embaixo, 3 a 5 no alto)', CANTOS.map((c) => `${c.x};${c.y}`).join(' '));
for (const [nome, x, y] of [['baixo no canto', -2.9, 0.4], ['baixo comum', -2.2, 0.5], ['meia altura', -2.6, 1.1], ['ângulo', -3.1, 2.0], ['alto comum', -2.3, 1.7], ['meio baixo', 0, 0.5], ['meio alto', 0, 1.8]] as const)
  for (const f of [0.35, 0.75]) console.log(nome.padEnd(16), f, CANTOS.map((_, c) => taxa(x, y, f, c)).join(''));

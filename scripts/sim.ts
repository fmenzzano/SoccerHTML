/** npm run sim [chutes]: robôs chutam e o relatório compara com as metas do GDD. */
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { serie, type Robo } from './robos';

const N = Number(process.argv[2] ?? 10000);
interface Caso { nome: string; atr: number; goleiro: number; robo: Robo; meta?: [number, number] }
const CASOS: Caso[] = [
  { nome: 'Iniciante, atributo 45', atr: 45, goleiro: 45, robo: 'iniciante', meta: [30, 35] },
  { nome: 'Médio, atributo 45', atr: 45, goleiro: 45, robo: 'medio' },
  { nome: 'Experiente, atributo 45', atr: 45, goleiro: 45, robo: 'experiente', meta: [45, 50] },
  { nome: 'Experiente, atributo 85, goleiro de elite', atr: 85, goleiro: 88, robo: 'experiente', meta: [50, 60] },
  { nome: 'Laboratório: médio, atributo 60', atr: 60, goleiro: 50, robo: 'medio' },
];
const TIPOS = ['parada', 'rolando', 'falta'] as const;

if (process.argv[3] !== undefined) {
  const c = CASOS[Number(process.argv[3])]!;
  console.log(JSON.stringify(TIPOS.map((t) => serie(t, c.atr, c.goleiro, c.robo, N))));
} else {
  const roda = promisify(execFile);
  const tudo = await Promise.all(CASOS.map(async (_, i) => {
    const { stdout } = await roda(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'scripts/sim.ts', String(N), String(i)]);
    return JSON.parse(stdout) as ReturnType<typeof serie>[];
  }));
  const pc = (x: number) => `${(x * 100).toFixed(1)}%`;
  let falhou = false;
  let md = `# Balanceamento\n\nGerado por \`npm run sim\`, com ${N.toLocaleString('pt-BR')} chutes por cenário e atleta.\n\n` +
    '"Chute comum" é a média entre bola parada e bola rolando.\n\n## Conversão\n\n| Situação | Meta | Chute comum | Parada | Rolando | Falta | Resultado |\n|---|---|---|---|---|---|---|\n';
  CASOS.forEach((c, i) => {
    const r = tudo[i]!;
    const comum = (r[0]!.gol + r[1]!.gol) / 2;
    const ok = !c.meta || (comum * 100 >= c.meta[0] - 0.5 && comum * 100 <= c.meta[1] + 0.5);
    if (!ok) falhou = true;
    md += `| ${c.nome} | ${c.meta ? `${c.meta[0]} a ${c.meta[1]}%` : 'sem meta'} | **${pc(comum)}** | ${r.map((x) => pc(x.gol)).join(' | ')} | ${c.meta ? (ok ? 'dentro' : 'FORA') : ''} |\n`;
  });
  md += '\n## Como termina o que não foi gol\n\n| Situação | Cenário | Encaixe | Espalmada | Trave | Fora | Bloqueio |\n|---|---|---|---|---|---|---|\n';
  CASOS.forEach((c, i) => TIPOS.forEach((t, k) => {
    const q = tudo[i]![k]!;
    md += `| ${c.nome} | ${t} | ${['encaixe', 'espalmada', 'trave', 'fora', 'bloqueio'].map((d) => pc((q.cont[d] ?? 0) / q.n)).join(' | ')} |\n`;
  }));
  md += '\n## Fidelidade ao gesto\n\nEntre as bolas que chegaram à linha de fundo, fração de todos os chutes que cruzou a menos de 1,2 m do alvo. Bolas defendidas ou bloqueadas não contam a favor.\n\n';
  CASOS.forEach((c, i) => { md += `- ${c.nome}: ${pc(tudo[i]![0]!.perto)} (bola parada)\n`; });
  md += `\n## Limites desta simulação\n\n- Os robôs são hipóteses sobre o erro do dedo (\`scripts/robos.ts\`), não medições de pessoas. Só o teste no celular confirma a calibragem.\n- Pênalti, carreira, dinheiro e títulos entram nas próximas fases.\n`;
  writeFileSync('docs/BALANCEAMENTO.md', md);
  console.log(md.split('## Como')[0]);
  if (falhou) { console.error('Conversão fora da meta.'); process.exitCode = 1; }
}

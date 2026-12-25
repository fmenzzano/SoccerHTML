/** Quem ganha o prêmio de melhor do mundo, e com que ano você ganha. Uso: melhor.ts [carreiras] */
import { ATRIBUTOS, aceitarProposta, comecarPartida, encerrarPartida, novaCarreira, type Carreira, type Ficha } from '../src/core/carreira';
import { corrida, type Candidato } from '../src/core/melhor';
import { Rng, derivar } from '../src/core/rng';
import { campeaoT } from '../src/core/torneio';
import { nomeJogador } from '../src/data/jogadores';

const N = Number(process.argv[2] ?? 6);
/** Clube, overall, chance de vencer cada jogo e gols por jogo. */
const CASOS: [string, string, number, number, number][] = [['Brasil, comum', 'PAL', 72, 0.6, 0.6], ['Brasil, craque', 'FLA', 82, 0.75, 1], ['Europa, bom', 'ING.TOT', 80, 0.62, 0.65], ['Europa, craque', 'ESP.RMA', 88, 0.78, 1]];
const ganhou: Record<string, number> = {};
/** A pergunta direta: no ano da Copa, com o Brasil campeão e tantos gols seus. */
const direto: Record<string, [number, number, number]> = {};
for (const [nome, clube, over, vence, g] of CASOS) {
  const conta: Record<string, [number, number, number]> = {}; let anos = 0;
  for (let i = 0; i < N; i++) {
    let c: Carreira = novaCarreira({ nome: 'Robô', pe: 'direito', estilo: 'matador', seed: 300 + i, acertos: 2 }); const rng = new Rng(derivar(55, i));
    // Entra no clube já no primeiro dia, com a tabela zerada.
    const pais = Object.values(c.fora).find((l) => l.some((k) => k.id === clube)), meu = pais ?? c.clubes;
    if (!meu.some((k) => k.id === clube)) throw new Error(`não achei ${clube}`);
    c = aceitarProposta({ ...c, propostas: [{ clube, salario: 5000, validade: 9 }] }, 0);
    for (let ano = 1; ano <= 4; ano++) {
      let antes: Carreira = c;
      while (c.ano === ano) {
        c = { ...c, dilema: null, desfalque: null, energia: 90, fama: over, moral: 80, propostas: [], fimTemporada: null, janela: null, idade: 25, ficha: Object.fromEntries(ATRIBUTOS.map((k) => [k, over])) as Ficha };
        antes = c; const d = comecarPartida(c), p = d.partida!, v = rng.next() < vence, gols = rng.next() < g / 3 ? 3 : rng.next() < g / 2 ? 1 : 0, nos = Math.max(v ? 1 : 0, gols), eles = v ? 0 : nos + 1;
        c = encerrarPartida({ ...d, partida: { ...p, fim: true, min: 90, nos, eles, eu: { ...p.eu, gols, assist: rng.next() < 0.4 ? 1 : 0, chutes: 3, passes: 3, passesCertos: 3 } } });
      }
      if (antes.torneio?.tipo === 'copa') for (const [q, gols, taca] of [['campeão, 2 gols', 2, 1], ['campeão, 5 gols', 5, 1], ['campeão e artilheiro', 99, 1], ['artilheiro, sem a taça', 99, 0]] as const) {
        const t = structuredClone(antes.torneio), max = Math.max(...t.times.flatMap((k) => k.elenco.map((j) => j[2]))), f = t.resultados.at(-1)![0]!; t.eu = 'sBRA'; t.meus = { jogos: 8, gols: gols === 99 ? Math.max(7, max + 1) : gols, assist: 2 };
        if (taca) { if (f.a !== 'sBRA' && f.b !== 'sBRA') f.a = 'sBRA'; f.passa = 'sBRA'; } else if (f.passa === 'sBRA') { f.passa = f.a === 'sBRA' ? f.b : f.a; }
        const pos = corrida({ ...antes, torneio: t }).findIndex((x) => x.eu) + 1, r = (direto[`${nome} (${over}): ${q}`] ??= [0, 0, 0]); r[0]++; r[1] += Number(pos === 1); r[2] += Number(pos <= 3);
      }
      const m = c.fimTemporada!.mundo!, h = c.historico.at(-1)!, eu: Candidato | undefined = corrida(antes).find((x) => x.eu), t = antes.torneio;
      const quando = [h.torneio === 'copa' ? 'Copa do Mundo' : '', h.champions ? 'Champions' : '', h.liberta ? 'Libertadores' : '', h.torneio === 'america' ? 'Copa América' : ''].filter(Boolean).join(' + ') + (t && t.tipo === 'copa' && t.eu && campeaoT(t) && eu?.feitos?.includes('artCopa') ? ' + artilheiro da Copa' : '') || (h.titulo ? 'só a liga' : 'nada');
      const q = (conta[quando] ??= [0, 0, 0]); q[0]++; q[1] += Number(m.pos === 1); q[2] += Number(m.pos <= 3); anos++;
      if (m.pos !== 1) { const x = m.podio[0]!, k = `${nomeJogador(x.craque)} (${x.over})`; ganhou[k] = (ganhou[k] ?? 0) + 1; for (const f of x.feitos ?? []) ganhou[`com ${f}`] = (ganhou[`com ${f}`] ?? 0) + 1; }
    }
  }
  console.log(`\n${nome} (overall ${over}), ${anos} anos`);
  for (const [k, [n, um, tres]] of Object.entries(conta).sort((a, b) => b[1][0] - a[1][0])) console.log(`  ${k}: ${n} anos, melhor do mundo em ${Math.round((um / n) * 100)}%, pódio em ${Math.round((tres / n) * 100)}%`);
}
console.log('\nAno de Copa do Mundo');
for (const [k, [n, um, tres]] of Object.entries(direto)) console.log(`  ${k}: melhor do mundo em ${Math.round((um / n) * 100)}%, pódio em ${Math.round((tres / n) * 100)}%`);
console.log('\nQuando não foi você:', Object.entries(ganhou).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, n]) => `${k} ${n}`).join(', '));

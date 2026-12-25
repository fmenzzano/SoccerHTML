/** Torneios do meio do ano: quem ganha sem você, e até onde um robô leva o Brasil. Uso: selecao.ts [torneios] [iniciante|medio|experiente] [copa|america|clubes] */
import { ATRIBUTOS, comecarPartida, emCampo, encerrarPartida, novaCarreira, todos, type Carreira, type Ficha } from '../src/core/carreira';
import { noTorneio } from '../src/core/selecao';
import { aplicarLance, avancar, situacaoDaChance } from '../src/core/partida';
import { Rng, derivar } from '../src/core/rng';
import { FASES_T, PAUSA, campeaoT, novoTorneio, paradaT, terminarT, type TipoTorneio } from '../src/core/torneio';
import { clubeBase } from '../src/data/clubes';
import { BRASIL } from '../src/data/selecoes';
import { jogarChance } from './chance';
import type { Robo } from './robos';

const N = Number(process.argv[2] ?? 60), robo = (process.argv[3] ?? 'medio') as Robo, tipo = (process.argv[4] ?? 'copa') as TipoTorneio;
const base = novaCarreira({ nome: 'Robô', pe: 'direito', estilo: 'matador', seed: 7, acertos: 2 }), cs = todos(base), ano = { america: 2, clubes: 3, copa: 4 }[tipo];
const campeas: Record<string, number> = {};
for (let i = 0; i < 300; i++) { const rng = new Rng(derivar(41, i)), t = terminarT(novoTorneio(tipo, ano, cs, [], rng), rng), q = clubeBase(campeaoT(t)!).nome; campeas[q] = (campeas[q] ?? 0) + 1; }
console.log(`${tipo} sem você: ${Object.entries(campeas).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${(n / 3).toFixed(0)}%`).join(', ')}`);
for (const nivel of [70, 80, 90]) {
  const onde: Record<string, number> = {}; let v = 0, j = 0, g = 0, a = 0;
  for (let i = 0; i < N; i++) {
    const rng = new Rng(derivar(77, i)), t = novoTorneio(tipo, ano, cs, tipo === 'clubes' ? ['PAL'] : [], rng);
    let c: Carreira = { ...base, clube: 'PAL', seed: 900 + i, ano, rodada: PAUSA, fama: 60, moral: 75, elenco: 75, ficha: Object.fromEntries(ATRIBUTOS.map((k) => [k, nivel])) as Ficha, torneio: { ...t, eu: tipo === 'clubes' ? 'PAL' : BRASIL } };
    while (noTorneio(c)) {
      c = comecarPartida({ ...c, energia: 68 });
      let p = c.partida!;
      while (!p.fim) { p = avancar(p); if (p.aberta !== null) { const x = emCampo(c, p.energia); p = aplicarLance(p, jogarChance(situacaoDaChance(p, x.velocidade), x, robo, rng)); } }
      j++; g += p.eu.gols; a += p.eu.assist; if (p.nos > p.eles) v++;
      c = { ...encerrarPartida({ ...c, partida: p }), propostas: [] };
    }
    const q = paradaT(c.torneio!, c.torneio!.eu!); onde[q] = (onde[q] ?? 0) + 1;
  }
  console.log(`${robo}, overall ${nivel}: vence ${(v / j * 100).toFixed(0)}%, ${(g / j).toFixed(2)} gols e ${(a / j).toFixed(2)} assist. por jogo | ${['fase de grupos', ...FASES_T[tipo].slice(3).map((x) => x.toLowerCase()), 'campeão'].map((k) => `${k} ${((onde[k] ?? 0) / N * 100).toFixed(0)}%`).join(', ')}`);
}

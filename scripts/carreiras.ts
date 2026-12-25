/** Robôs jogam carreiras inteiras: gols por jogo, evolução, dinheiro e conversão de cada lance. */
import { comprarBem, energiaNoJogo, livres, responder, responderQuiz, assinarPatrocinio, pode, VIDA } from '../src/core/vida';
import { TREINO, acertarTreino, comecarTreino, precoTreino, travaTreino } from '../src/core/treino';
import { CARROS, CASAS, NEGOCIOS, VERANEIOS } from '../src/data/vida';
import { comprarNegocio, comprarVeraneio, estiloDeVida, fortuna, quantos } from '../src/core/patrimonio';
import { ATRIBUTOS, aceitarProposta, bancoHoje, comecarPartida, comprar, emCampo, encerrarPartida, proximoJogo, evoluir, media, meuClube, novaCarreira, type Carreira } from '../src/core/carreira';
import { paisDe, type Pais } from '../src/data/europa';
import { CHUTEIRAS } from '../src/data/chuteiras';
import { aplicarLance, avancar, situacaoDaChance, mudarPostura, type Postura } from '../src/core/partida';
import { dilemaDe, escolher, fecharDilema } from '../src/core/dilemas';
import { paradaT } from '../src/core/torneio';
import { Rng, derivar } from '../src/core/rng';
import { conta, jogarChance } from './chance';

const N = Number(process.argv[2] ?? 24), TEMP = Number(process.argv[3] ?? 12);
const SO = process.argv[4], EMPENHO = (process.argv[5] || undefined) as Postura | undefined, PAIS = (process.argv[6] ?? 'BR') as Pais;
for (const robo of (['iniciante', 'medio', 'experiente'] as const).filter((r) => !SO || r === SO)) {
  for (const k of Object.keys(conta)) delete conta[k];
  const linhas = Array.from({ length: TEMP }, () => ({ m: 0, g: 0, a: 0, j: 0, din: 0, div: 0, nota: 0, sal: 0 }));
  let arts = 0, mels = 0, chs = 0, naCh = 0, foraDoBrasil = 0, viagens = 0;
  let chamado = 0, primeira = 0; const tor: Record<string, number> = {};
  let libs = 0, naLib = 0, mundiais = 0, copas = 0, fases = 0, playoffs = 0, subiuPlay = 0, pen = 0, jogosAno = 0;
  let treinos = 0, v = 0, e = 0, d = 0, tit = 0, nch = 0, reservas = 0, energias = 0, dil = 0, foras = 0, estilos = 0, fort = 0;
  const fim = { conq: 0, casa: 0, carro: 0, tor: 0, patro: 0 };
  for (let i = 0; i < N; i++) {
    let c: Carreira = novaCarreira({ nome: 'Robô', pe: 'direito', estilo: 'matador', seed: 500 + i, acertos: 2, pais: PAIS });
    const rng = new Rng(derivar(99, i));
    for (let t = 0; t < TEMP && !c.aposentado; t++) {
      while (c.ano === t + 1) {
        // Semana: gasta um espaço enquanto sobrar perna para o jogo.
        const fora = proximoJogo(c).mandante, folga = (custo: number) => energiaNoJogo(c, fora) - VIDA.descanso - custo > 58;
        if (c.moral < 45 && livres(c)) c = responder(c, 'tecnico', rng.next() < 0.65 ? 0 : 1);
        if (c.elenco < 55 && pode(c, 'churrasco') && folga(VIDA.churrasco)) c = responder(c, 'churrasco', rng.next() < 0.65 ? 0 : 1);
        if (pode(c, 'evento') && folga(VIDA.evento)) c = responderQuiz(c, [0, 1, 2].filter(() => rng.next() < 0.65).length);
        // Treina o mais baixo enquanto houver perna; paga pelo segundo só se for barato para ele.
        for (;;) {
          const k = ATRIBUTOS.filter((q) => !travaTreino(c, q)).sort((x, y) => c.ficha[x] - c.ficha[y])[0];
          if (!k || energiaNoJogo(c, fora) - TREINO.energia < 58 || precoTreino(c) > c.dinheiro * 0.15) break;
          c = comecarTreino(c, k); treinos++;
          const taxa = { iniciante: 0.3, medio: 0.48, experiente: 0.62 }[robo];
          for (let q = 0, n = 0; q < TREINO.tentativas; q++) if (rng.next() < taxa) c = acertarTreino(c, k, n++);
        }
        c = assinarPatrocinio(c);
        // Compra a melhor casa e o melhor carro que cabem com folga; com o que sobra, negócios. Cada compra põe em uso.
        const melhor = (tipo: 'casa' | 'carro', folga: number) => { const l = tipo === 'casa' ? CASAS : CARROS, tenho = l[tipo === 'casa' ? c.casa : c.carro]!.preco, n = l.reduce((m, q, k) => (q.preco * folga < c.dinheiro && q.preco > Math.max(tenho * 1.8, m < 0 ? 0 : l[m]!.preco) ? k : m), -1); if (n >= 0) c = comprarBem(c, tipo, n); };
        melhor('casa', 1.4); melhor('carro', 1.6);
        for (const q of NEGOCIOS) if (quantos(c, q.id) < q.max && c.dinheiro > q.preco * 1.7) c = comprarNegocio(c, q.id);
        VERANEIOS.forEach((q, n) => { if (c.dinheiro > q.preco * 2.5) c = comprarVeraneio(c, n); });
        if (bancoHoje(c)) reservas++;
        energias += energiaNoJogo(c, fora);
        for (;;) { const k = ATRIBUTOS.reduce((m, q) => (c.ficha[q] < c.ficha[m] ? q : m)); const n = evoluir(c, k); if (n === c) break; c = n; }
        for (const q of CHUTEIRAS) if (!c.chuteiras.includes(q.id) && c.dinheiro > q.preco * 1.5 && (q.id.startsWith('canhao'))) c = comprar(c, q.id);
        if (c.propostas.length) c = aceitarProposta(c, 0);
        c = { ...c, fimTemporada: null };
        if (c.dilema) { dil++; c = fecharDilema(escolher(c, rng.inteiro(0, dilemaDe(c.dilema.id)!.opcoes.length - 1))); if (c.desfalque) foras++; }
        c = comecarPartida(c);
        if (EMPENHO) c = { ...c, partida: mudarPostura(c.partida!, EMPENHO) };
        let p = c.partida!;
        while (!p.fim) {
          p = avancar(p);
          if (p.aberta !== null) { nch++; const a = emCampo(c, p.energia); p = aplicarLance(p, jogarChance(situacaoDaChance(p, a.velocidade), a, robo, rng)); }
        }
        if (p.nos > p.eles) v++; else if (p.nos === p.eles) e++; else d++;
        if (p.disputa) pen++;
        jogosAno++;
        c = encerrarPartida({ ...c, partida: p });
        if (c.fimTemporada?.playoff && c.posJogo?.comp === 'playoff') { playoffs++; if (c.fimTemporada.subiu) subiuPlay++; }
        if (c.posJogo?.comp === 'copa' && c.posJogo.passou) fases++;
      }
      const h = c.historico[t]!, l = linhas[t]!;
      l.m += media(c.ficha); l.g += h.gols / h.jogos; l.a += h.assist / h.jogos; l.j++; l.din += c.dinheiro; l.div += meuClube(c).div === 'A' ? 1 : 0; l.nota += h.media; l.sal += c.salario;
      if (c.torneio?.ano === h.ano) { const q = c.torneio; if (q.eu) { chamado++; if (!h.torneio) { const k = `${q.tipo} ${paradaT(q, q.eu)}`; tor[k] = (tor[k] ?? 0) + 1; } else tor[`${q.tipo} CAMPEÃO`] = (tor[`${q.tipo} CAMPEÃO`] ?? 0) + 1; } }
      if (h.titulo) tit++;
      if (h.artilheiro) arts++;
      if (h.melhor) mels++;
      if (h.copa) copas++;
      if (h.liberta) libs++;
      if (h.champions) chs++;
      if (paisDe(h.clube) !== 'BR') { foraDoBrasil++; if (c.fimTemporada?.vaga) naCh++; }
      if (h.mundial) mundiais++;
      if (c.fimTemporada?.vaga && paisDe(h.clube) === 'BR') naLib++;
    }
    primeira += (c.marcas.convocacoes ?? 0) ? 1 : 0;
    viagens += c.passaporte.length - 1;
    estilos += estiloDeVida(c); fort += fortuna(c);
    fim.conq += c.conquistas.length / N; fim.casa += c.casa / N; fim.carro += c.carro / N; fim.tor += c.torcida / N; fim.patro += (c.marcas.patrocinios ?? 0) / N;
  }
  const J = v + e + d;
  console.log(`\n== ${robo}: V ${(v / J * 100).toFixed(0)}% E ${(e / J * 100).toFixed(0)}% D ${(d / J * 100).toFixed(0)}% | títulos/carreira ${(tit / N).toFixed(1)} | artilheiro ${(arts / N).toFixed(1)}, melhor ${(mels / N).toFixed(1)} | lances/jogo ${(nch / J).toFixed(1)}`);
  console.log(Object.entries(conta).map(([k, [a, b]]) => `${k} ${(a / b * 100).toFixed(0)}%`).join(' · '));
  console.log(`treinos por jogo ${(treinos / J).toFixed(2)} | banco ${(reservas / J * 100).toFixed(1)}% | dilemas a cada ${(J / dil).toFixed(1)} jogos, fora em ${(foras / J * 100).toFixed(1)}% | estilo ${(estilos / N).toFixed(0)}, fortuna ${Math.round(fort / N)} | energia no apito ${(energias / J).toFixed(0)} | no fim: ${Object.entries(fim).map(([k, x]) => `${k} ${x.toFixed(1)}`).join(', ')}`);
  console.log(`copa: ${(fases / N / TEMP).toFixed(1)} fases por ano, ${copas} taças em ${N * TEMP} anos | ${pen} disputas de pênaltis | playoffs ${playoffs}, subiu em ${subiuPlay} | ${(jogosAno / N / TEMP).toFixed(1)} jogos por ano`);
  console.log(`Libertadores: vaga em ${naLib} de ${N * TEMP} anos, ${libs} títulos, ${mundiais} mundiais`);
  console.log(`Europa: ${foraDoBrasil} anos lá, vaga na Champions em ${naCh}, ${chs} títulos | países novos por carreira ${(viagens / N).toFixed(1)}`);
  console.log(`torneios com você: ${chamado}, seleção em ${primeira} de ${N} carreiras | ${Object.entries(tor).sort().map(([k, x]) => `${k} ${x}`).join(', ')}`);
  console.log('temp média gols/j assist/j nota  caixa  salário  %SérieA');
  linhas.forEach((l, i) => { if (l.j && [0, 1, 2, 4, 6, 8, 10, 11].includes(i)) console.log(String(i + 1).padStart(3), (l.m / l.j).toFixed(0).padStart(5), (l.g / l.j).toFixed(2).padStart(6), (l.a / l.j).toFixed(2).padStart(7), (l.nota / l.j).toFixed(1).padStart(6), (l.din / l.j).toFixed(0).padStart(9), (l.sal / l.j).toFixed(0).padStart(7), (l.div / l.j * 100).toFixed(0).padStart(5)); });
}

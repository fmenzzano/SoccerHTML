import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { DATAS_CH, FASES_CH, LIGA_CH, PASSAM_CH, campeaoCh, fasesCh, novaChampions, passarChampions, tabelaCh, vagasEuropa, vivoNaCh } from '../src/core/champions';
import { DATAS_EUROPA, FASES, campanha, campeao, novaCopa, passarFase } from '../src/core/copa';
import { classificar, jogarAte, novoPais, rodadasDe, virarTemporada, type Clube } from '../src/core/liga';
import { aplicarLance, avancar, type Partida } from '../src/core/partida';
import { passos } from '../src/core/jornada';
import { Rng } from '../src/core/rng';
import { textoNoticia } from '../src/data/textos';
import { nomeCraque } from '../src/data/craques';
import { CLUBES_EUROPA, EUROPA_2027, EUROPEUS, LISTA_PAISES, OUTROS_CHAMPIONS, PAISES, paisDe, type Pais, type PaisEuropeu } from '../src/data/europa';

const nova = (pais: Pais = 'BR', seed = 7) => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed, acertos: 2, pais });
function jogar(c: K.Carreira, placar?: [number, number]): K.Carreira {
  c = K.comecarPartida(c);
  let p: Partida = c.partida!;
  while (!p.fim) {
    if (placar && p.min === 89 && p.aberta === null && !p.disputa) p = { ...p, nos: placar[0], eles: placar[1], prox: 99, contra: false };
    p = avancar(p);
    if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: true, destaques: [], quase: false }]);
  }
  return K.encerrarPartida({ ...c, partida: p });
}
const sem = (c: K.Carreira): K.Carreira => ({ ...c, propostas: [] });
const ligas = (rng: Rng) => Object.fromEntries(EUROPEUS.map((p) => [p, novoPais(p, rng)])) as Record<PaisEuropeu, Clube[]>;
const oferta = (c: K.Carreira, clube: string, validade = 12): K.Carreira => ({ ...c, propostas: [{ clube, salario: 5000, validade }] });

describe('ligas da Europa', () => {
  it('224 clubes ou mais, sem código nem nome repetido no país, e cores válidas', () => {
    const tamanhos = { ING: [20, 24], ESP: [20, 22], ITA: [20, 20], ALE: [18, 18], FRA: [18, 18], POR: [18, 18] };
    for (const p of EUROPEUS) {
      const l = CLUBES_EUROPA[p];
      expect((['A', 'B'] as const).map((d) => l.filter((c) => c.div === d).length)).toEqual(tamanhos[p]);
      expect(new Set(l.map((c) => c.id)).size).toBe(l.length); expect(new Set(l.map((c) => c.nome)).size).toBe(l.length);
      for (const c of l) { expect(c.c1).toMatch(/^#[0-9a-f]{6}$/); expect(c.c2).toMatch(/^#[0-9a-f]{6}$/); expect(c.forca).toBeGreaterThan(40); expect(paisDe(c.id)).toBe(p); }
      expect(rodadasDe(p)).toBeLessThan(l.filter((c) => c.div === 'A').length);
    }
    for (const p of EUROPEUS) expect(EUROPA_2027.filter((x) => paisDe(x) === p)).toHaveLength(PAISES[p].vagas);
    expect(EUROPA_2027.length + OUTROS_CHAMPIONS.length).toBe(36);
  });
  it('vinte anos de cada liga: divisões do mesmo tamanho, três sobem, três caem, e gigante segue gigante', () => {
    for (const p of EUROPEUS) {
      const rng = new Rng(3), cs = novoPais(p, rng), n = cs.filter((c) => c.div === 'A').length;
      for (let ano = 1; ano <= 20; ano++) {
        jogarAte(cs, 5, ano, rng); expect(cs.every((c) => c.j === 5)).toBe(true);
        jogarAte(cs, rodadasDe(p), ano, rng); expect(cs.every((c) => c.j === rodadasDe(p))).toBe(true);
        const { sobem, caem } = virarTemporada(cs, rng, [], p);
        expect([sobem.length, caem.length, cs.filter((c) => c.div === 'A').length]).toEqual([3, 3, n]);
        for (const c of cs) { expect(c.forca).toBeLessThanOrEqual(93); expect(nomeCraque(c.craque)).toBeTruthy(); }
      }
    }
    const rng = new Rng(8), fr = novoPais('FRA', rng);
    for (let ano = 1; ano <= 15; ano++) { jogarAte(fr, 17, ano, rng); virarTemporada(fr, rng, [], 'FRA'); }
    expect(classificar(fr, 'A').sort((a, b) => b.forca - a.forca).slice(0, 5).map((c) => c.id)).toContain('FRA.PSG');
  });
  it('copa nacional: os maiores entram na segunda fase e as seis fases dão um campeão', () => {
    for (const p of EUROPEUS) {
      const rng = new Rng(5), cs = novoPais(p, rng);
      let q = novaCopa(cs, rng);
      const maior = q.isentos![0]!;
      expect(q.chaves.length).toBe(cs.length - 32); expect(q.isentos!.length + q.chaves.length * 2).toBe(cs.length);
      expect(campanha(q, maior)).toEqual({ venceu: 0, vivo: true });
      q = passarFase(q, cs, rng);
      expect(new Set(q.chaves.flat()).size).toBe(32); expect(campanha(q, maior)).toEqual({ venceu: 1, vivo: true });
      while (q.fase < FASES.length) q = passarFase(q, cs, rng);
      expect(campanha(q, campeao(q)!).vivo).toBe(true); expect(campanha(q, campeao(q)!).venceu).toBe(6);
    }
  });
});

describe('Champions', () => {
  it('36 clubes, quatro jogos cada, dois em casa, ninguém contra o próprio país nem duas vezes', () => {
    for (let s = 0; s < 60; s++) {
      const rng = new Rng(s), l = ligas(rng), cs = Object.values(l).flat();
      let q = novaChampions(s % 2 ? EUROPA_2027 : vagasEuropa(l, 'ING.LIN'), cs, rng);
      expect(new Set(q.clubes).size).toBe(36);
      const js = q.agenda.flat();
      expect(js).toHaveLength(72); expect(new Set(js.map((x) => [...x].sort().join())).size).toBe(72);
      for (const [a, b] of js) if (a[3] === '.' && b[3] === '.') expect(paisDe(a)).not.toBe(paisDe(b));
      for (const r of q.agenda) expect(new Set(r.flat()).size).toBe(36);
      for (const id of q.clubes) expect(js.filter(([a]) => a === id)).toHaveLength(2);
      while (q.fase < LIGA_CH) q = passarChampions(q, cs, rng);
      const t = tabelaCh(q); expect(t.every((x) => x.jogos === 4)).toBe(true);
      expect(q.chaves[0]).toEqual([t[0]!.id, t[15]!.id]); expect(t.filter((x) => vivoNaCh(q, x.id))).toHaveLength(PASSAM_CH);
      for (const n of [4, 2, 1, 0]) { q = passarChampions(q, cs, rng); expect(q.chaves).toHaveLength(n); }
      expect(q.fase).toBe(FASES_CH.length); expect(fasesCh(q, campeaoCh(q)!)).toBe(5);
    }
  });
  it('vagas: o campeão entra no lugar do último do país dele', () => {
    const l = ligas(new Rng(1)), base = vagasEuropa(l, null), com = vagasEuropa(l, 'POR.AMR');
    expect(base).toHaveLength(23); expect(com).toHaveLength(23); expect(com).toContain('POR.AMR'); expect(com.filter((x) => paisDe(x) === 'POR')).toContain(classificar(l.POR, 'A')[0]!.id);
    expect(vagasEuropa(l, 'xRIV')).toEqual(base);
  });
  it('datas não batem com a copa nacional e cabem em 17 rodadas', () => { for (const d of DATAS_CH) { expect(DATAS_EUROPA as readonly number[]).not.toContain(d); expect(d).toBeLessThan(17); } });
});

describe('carreira na Europa', () => {
  it('começa na segunda divisão do país escolhido e fecha a temporada em todos eles', () => {
    for (const p of LISTA_PAISES) {
      let c = nova(p);
      expect(K.meuPais(c)).toBe(p); expect(K.meuClube(c).div).toBe('B'); expect(Object.keys(c.fora)).toHaveLength(6);
      expect(K.clubesIniciais(7, p).every((x) => paisDe(x.id) === p)).toBe(true);
      let liga = 0;
      while (c.ano === 1) { const { comp } = K.proximoJogo(c); if (comp === 'liga') liga++; c = sem(jogar(c)); if (c.ano === 1) expect(c.clubes.every((x) => x.j === c.rodada)).toBe(true); }
      expect(liga).toBe(rodadasDe(p)); expect(c.historico[0]!.clube).toBe(c.clube); expect(c.champions.clubes).toHaveLength(36); expect(c.champions.fase).toBe(0);
      for (const l of [c.clubes, ...Object.values(c.fora)]) expect(l.every((x) => x.j === 0)).toBe(true);
      expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
    }
  });
  it('ganhar tudo na Alemanha: campeonato, copa, Champions e Mundial contra o campeão da América', () => {
    let c = nova('ALE'); c = { ...c, clube: 'ALE.BAY' }; const comps: string[] = [];
    while (c.ano === 1) {
      const j = K.proximoJogo(c); comps.push(j.comp);
      if (j.comp === 'champions') expect(c.rodada).toBe(DATAS_CH[j.fase]);
      if (j.comp === 'mundial' && j.fase === 1) expect(c.liberta.grupos.flat()).toContain(j.rival.id);
      if (j.comp === 'mundial') expect(K.aceitarProposta(oferta(c, 'FLA'), 0).clube).toBe('ALE.BAY');
      c = sem(jogar(c, [3, 0]));
      if (j.comp === 'champions') expect(c.posJogo!.passou).toBe(j.fase < 3 ? undefined : true);
    }
    const n = (k: string) => comps.filter((x) => x === k).length;
    expect([n('liga'), n('copa'), n('champions'), n('mundial'), n('liberta'), n('playoff')]).toEqual([17, 5, 8, 2, 0, 0]);
    expect(c.historico[0]).toMatchObject({ titulo: true, copa: true, champions: true, mundial: true }); expect(K.totais(c).titulos).toBe(4);
    expect(c.conquistas).toEqual(expect.arrayContaining(['champions1', 'reino1', 'copafora1', 'mundial1'])); expect(c.conquistas).not.toContain('a1'); expect(c.conquistas).not.toContain('copa1');
    expect(c.champions.clubes).toContain('ALE.BAY'); expect(c.fimTemporada!.vaga).toBe(true);
  });
  it('vai e volta: a liga nova está na mesma rodada, a antiga continua, e a artilharia recomeça', () => {
    let c = nova();
    while (c.rodada < 9) c = sem(jogar(c));
    const gols = c.temporada.gols, antes = K.meuClube(c).id;
    c = K.aceitarProposta(oferta(c, 'POR.GIL'), 0);
    expect(K.meuPais(c)).toBe('POR'); expect(c.rodada).toBe(9); expect(c.clubes.every((x) => x.j === 9)).toBe(true); expect(c.fora.BR!.every((x) => x.j === 9)).toBe(true); expect(c.fora.POR).toBeUndefined();
    expect(c.copa.chaves.flat().every((x) => paisDe(x) === 'POR')).toBe(true); expect(c.temporada.fora).toBe(gols); expect(c.noticia.tipo).toBe('exterior'); expect(c.conquistas).toContain('paises2');
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
    while (c.ano === 1) c = sem(jogar(c));
    expect(c.historico[0]!.clube).toBe('POR.GIL'); expect(c.liberta.grupos.flat().filter((x) => c.fora.BR!.some((k) => k.id === x))).toHaveLength(8);
    c = K.aceitarProposta(oferta(c, antes), 0);
    expect(K.meuPais(c)).toBe('BR'); expect(c.clubes).toHaveLength(64); expect(c.copa.chaves).toHaveLength(32);
    while (c.ano === 2) c = sem(jogar(c));
    expect(c.ano).toBe(3);
  });
  it('fora da janela ninguém muda de país, nem por proposta nem por pedido', () => {
    const c = { ...nova(), rodada: 13 };
    expect(K.aceitarProposta(oferta(c, 'POR.GIL', 16), 0).clube).toBe(c.clube);
    const forte = { ...nova(), ficha: { finalizacao: 80, forca: 80, efeito: 80, passe: 80, drible: 80, velocidade: 80, mentalidade: 80 } };
    expect(K.candidatar({ ...forte, rodada: 11 }, 'POR.GIL').candidatura).toBeNull(); expect(K.candidatar({ ...forte, rodada: 3 }, 'POR.GIL').candidatura).toBe('POR.GIL');
    const r = jogar(K.candidatar({ ...forte }, 'POR.GIL')); expect(r.propostas.map((p) => p.clube)).toContain('POR.GIL');
  });
  it('jogador famoso recebe proposta de fora, e na Europa o Brasil chama de volta', () => {
    const ficha = { finalizacao: 74, forca: 74, efeito: 74, passe: 74, drible: 74, velocidade: 74, mentalidade: 74 }, vistos = { ida: 0, volta: 0 };
    for (let s = 0; s < 40; s++) {
      const a = { ...nova('BR', s), clube: 'FLA', rodada: 18, fama: 80, ficha }, b = { ...nova('POR', s), clube: 'POR.BRA', rodada: 16, fama: 80, ficha };
      let x: K.Carreira = a, y: K.Carreira = b;
      for (const k of [x, y]) k.clubes = k.clubes.map((q) => ({ ...q, j: k.rodada }));
      while (x.ano === 1) x = jogar(sem(x)); while (y.ano === 1) y = jogar(sem(y));
      if (x.propostas.some((p) => paisDe(p.clube) !== 'BR')) vistos.ida++;
      if (y.propostas.some((p) => paisDe(p.clube) === 'BR')) vistos.volta++;
      for (const p of [...x.propostas, ...y.propostas]) expect(p.validade).toBe(3);
    }
    expect(vistos.ida).toBeGreaterThan(8); expect(vistos.volta).toBeGreaterThan(0);
  });
  it('save de antes da Europa ganha as outras ligas sem mexer no que é seu', () => {
    let c = nova();
    while (c.rodada < 6) c = sem(jogar(c));
    const v = JSON.parse(JSON.stringify(c)); delete v.fora; delete v.champions;
    const n = K.carreiraValida(v)!;
    expect(n).toMatchObject({ clube: c.clube, dinheiro: c.dinheiro, rodada: c.rodada, copa: c.copa, liberta: c.liberta }); expect(Object.keys(n.fora)).toHaveLength(6); expect(n.champions.fase).toBe(DATAS_CH.filter((d) => d <= 6).length);
    expect(K.carreiraValida(JSON.parse(JSON.stringify({ ...v, mundial: { jogo: 1, rivais: ['xTOL', 'xPSG'] } })))!.mundial).toBeTruthy();
    expect(K.proximoJogo({ ...n, mundial: { jogo: 1, rivais: ['xTOL', 'xPSG'] } }).rival.forca).toBeGreaterThan(80);
    expect(K.carreiraValida({ ...c, fora: { ...c.fora, ITA: [] } })).toBeNull(); expect(K.carreiraValida({ ...c, clube: 'ZZZ.ABC' })).toBeNull();
    let d = n; while (d.ano === 1) d = sem(jogar(d)); expect(d.ano).toBe(2);
  });
  it('a Jornada e as notícias falam do país certo', () => {
    const a = passos(nova('ITA')).map((p) => p.titulo), b = passos(nova()).map((p) => p.titulo);
    expect(a).toEqual(expect.arrayContaining(['Chegar à 1ª divisão', 'Ganhar a Copa da Itália', 'Ser campeão italiano', 'Ganhar a Champions League'])); expect(a.join()).not.toMatch(/Libertadores|Série/);
    expect(b).toEqual(expect.arrayContaining(['Jogar na Europa', 'Ganhar a Libertadores']));
    expect(textoNoticia({ tipo: 'copaCaiu', a: 'x' }, 'Tião', 'Porto', 'Braga', 'POR').titulo).toBe('Fim da linha na Taça de Portugal');
    expect(textoNoticia({ tipo: 'chCampeao' }, 'Tião', 'Juventus', 'Porto', 'ITA').titulo).toBe('A Juventus é campeã da Europa!');
  });
  it('carreira inteira mudando de país a cada ano, sem travar', () => {
    let c = nova('FRA', 11), n = 0;
    const destinos = ['ING.LIN', 'BSP', 'ESP.ELD', 'ITA.ARE', 'FLA', 'ALE.OSN', 'POR.BEN', 'FRA.PSG', 'PON', 'ING.ARS'];
    while (!c.aposentado) { const ano = c.ano; c = sem(jogar(c)); if (c.ano !== ano && !c.aposentado) c = K.aceitarProposta(oferta(c, destinos[ano % destinos.length]!), 0); expect(++n).toBeLessThan(20 * 40); }
    expect(new Set(c.historico.map((h) => paisDe(h.clube))).size).toBe(7); expect(c.conquistas).toContain('paises4');
  });
});

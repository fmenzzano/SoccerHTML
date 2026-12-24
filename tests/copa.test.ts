import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { DATAS, FASES, campeao, chaveDe, novaCopa, novoPlayoff, passarFase, passarPlayoff, quemSobe, simularPlayoffs, soma } from '../src/core/copa';
import { classificar, novoMundo, virarTemporada } from '../src/core/liga';
import { aplicarLance, avancar, decidida, passou, placarPenaltis, type Disputa, type Partida } from '../src/core/partida';
import { CRAQUES, ehCraque, nomeCraque } from '../src/data/craques';
import { Rng } from '../src/core/rng';

const nova = (seed = 7) => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed, acertos: 2 });
/** Joga até o fim; `placar` força o resultado de antes do apito final. */
function jogar(c: K.Carreira, gol: boolean, placar?: [number, number]): K.Carreira {
  c = K.comecarPartida(c);
  let p: Partida = c.partida!;
  while (!p.fim) {
    if (placar && p.min === 89 && p.aberta === null && !p.disputa) {
      p = { ...p, nos: placar[0], eles: placar[1], prox: 99, contra: false, embalo: false };
      // O último minuto também pode ter gol: usa um sorteio em que ele passa em branco.
      for (let q = avancar(p); q.nos !== placar[0] || q.eles !== placar[1]; q = avancar(p)) p = { ...p, seed: p.seed + 1 };
    }
    p = avancar(p);
    if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol, destaques: [], quase: false }]);
  }
  return K.encerrarPartida({ ...c, partida: p });
}

describe('Copa do Brasil', () => {
  it('64 clubes, seis fases, cada um some ao perder e sobra um campeão', () => {
    for (let s = 0; s < 30; s++) {
      const rng = new Rng(s), cs = novoMundo(rng);
      let q = novaCopa(cs, rng);
      expect(new Set(q.chaves.flat()).size).toBe(64);
      for (const [a, b] of q.chaves) expect([a, b].filter((x) => cs.find((c) => c.id === x)!.div === 'A').length).toBeLessThan(2);
      for (let f = 0; f < FASES.length; f++) {
        expect(q.chaves).toHaveLength(32 >> f); expect(campeao(q)).toBeNull();
        q = passarFase(q, cs, rng);
        for (const x of q.resultados[f]!) { expect(x.pen === null).toBe(x.ga !== x.gb); if (x.pen) expect(x.passa === x.a).toBe(x.pen[0] > x.pen[1]); else expect(x.passa === x.a).toBe(x.ga > x.gb); }
      }
      expect(campeao(q)).toBe(q.resultados[5]![0]!.passa); expect(cs.every((c) => c.j === 0)).toBe(true);
    }
  });
  it('a carreira joga a Copa nas datas, sem mexer na tabela, e para quando perde', () => {
    let c = nova();
    const fases: number[] = [];
    while (c.ano === 1) {
      const j = K.proximoJogo(c), antes = K.meuClube(c).j;
      if (j.comp === 'copa') { fases.push(j.fase); expect(c.rodada).toBe(DATAS[j.fase]); }
      c = { ...jogar(c, true, j.comp === 'copa' && j.fase === 2 ? [0, 1] : undefined), propostas: [] };
      if (j.comp === 'copa') { expect(K.meuClube(c).j).toBe(antes); expect(c.posJogo!.passou).toBe(!!chaveDe(c.copa, c.clube)); expect(c.posJogo!.outros).toHaveLength((32 >> j.fase) - 1); }
      if (c.ano === 1) expect(c.copa.fase).toBe(DATAS.filter((d) => d < c.rodada || (d === c.rodada && !chaveDe(c.copa, c.clube)) || (d === c.rodada && c.copa.resultados[DATAS.indexOf(d)])).length);
    }
    expect(fases[0]).toBe(0); expect(fases.length).toBeLessThanOrEqual(3); expect(fases).toEqual(fases.map((_, i) => i));
    expect(c.copa).toMatchObject({ fase: 0, resultados: [] });
  });
  it('ganhar as seis dá taça, prêmio e conquista, e conta como título', () => {
    let c = nova(), copa = 0;
    while (c.ano === 1) {
      const j = K.proximoJogo(c), dinheiro = c.dinheiro;
      c = { ...jogar(c, true, j.comp === 'copa' ? [3, 0] : undefined), propostas: [], casa: 0, carro: 0 };
      if (j.comp === 'copa') { copa++; expect(c.posJogo!.premio).toBeGreaterThan(0); expect(c.dinheiro).toBeGreaterThan(dinheiro); if (j.fase === 5) { expect(c.noticia.tipo).toBe('copaCampeao'); expect(K.totais(c).titulos).toBe(1); } }
    }
    expect(copa).toBe(6); expect(c.historico[0]!.copa).toBe(true); expect(K.totais(c).titulos).toBeGreaterThanOrEqual(1); expect(c.conquistas).toContain('copa1');
  });
  it('save sem Copa entra nela no ponto do ano, e jogo em andamento segue sendo do campeonato', () => {
    const velho = (c: K.Carreira) => { const x = JSON.parse(JSON.stringify(c)); delete x.copa; delete x.playoff; return x; };
    const c = K.carreiraValida(velho({ ...nova(), rodada: 9 }))!;
    expect(c.copa.fase).toBe(3); expect(c.playoff).toBeNull(); expect(K.proximoJogo(c).comp).toBe('liga');
    const meio = { ...nova(), rodada: 5 }, jogo = { ...K.comecarPartida(meio), };
    expect(K.proximoJogo(K.carreiraValida(velho(jogo))!).comp).toBe('liga');
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it('trocar de clube no dia da Copa nunca trava o calendário', () => {
    for (const id of ['FLA', 'GOI', 'REM', 'CRB']) {
      let c = nova();
      while (c.rodada < 2) c = { ...jogar(c, true), propostas: [] };
      c = K.aceitarProposta({ ...c, propostas: [{ clube: id, salario: 900, validade: 9 }] }, 0);
      for (let i = 0; i < 8; i++) c = { ...jogar(c, true), propostas: [] };
      expect(c.rodada).toBeGreaterThan(5);
    }
  });
});

describe('craques', () => {
  it('cada um começa no seu clube, sem repetir, e segue único depois de vinte temporadas', () => {
    const rng = new Rng(4), cs = novoMundo(rng), astros = () => cs.map((c) => c.craque).filter(ehCraque);
    expect(astros()).toHaveLength(CRAQUES.filter(([id]) => id[3] !== '.').length); expect(nomeCraque(cs.find((c) => c.id === 'SAN')!.craque)).toBe('Neymito');
    expect(new Set(CRAQUES.map(([, n]) => n)).size).toBe(CRAQUES.length);
    let mudou = false;
    for (let i = 0; i < 20; i++) { virarTemporada(cs, rng, simularPlayoffs(cs, rng)); expect(new Set(astros()).size).toBe(astros().length); for (const c of cs) expect(nomeCraque(c.craque)).toBeTruthy(); mudou ||= cs.find((c) => c.id === 'SAN')!.craque !== 100; }
    expect(mudou).toBe(true); expect(astros().length).toBeGreaterThan(5);
  });
  it('save antigo recebe os craques uma vez só', () => {
    const c = nova(), velho = JSON.parse(JSON.stringify({ ...c, clubes: c.clubes.map((x) => ({ ...x, craque: 3 })) })); delete velho.craques;
    const d = K.carreiraValida(velho)!; expect(ehCraque(d.clubes.find((x) => x.id === 'COR')!.craque)).toBe(true);
    const e = { ...d, clubes: d.clubes.map((x) => ({ ...x, craque: 5 })) }; expect(K.carreiraValida(e)!.clubes.every((x) => x.craque === 5)).toBe(true);
  });
});

describe('pênaltis', () => {
  const d = (nos: string, eles: string): Disputa => ({ comeca: 'nos', nos: [...nos].map((x) => x === 'o'), eles: [...eles].map((x) => x === 'o') });
  it('acaba quando não dá mais para alcançar, e depois da quinta decide par a par', () => {
    expect(decidida(d('ooo', 'xxx'))).toBe(true); expect(decidida(d('ooo', 'xx'))).toBe(false); expect(decidida(d('oo', 'xx'))).toBe(false);
    expect(decidida(d('ooooo', 'oooo'))).toBe(false); expect(decidida(d('ooooo', 'oooox'))).toBe(true); expect(decidida(d('ooooo', 'ooox'))).toBe(true);
    expect(decidida(d('oooooo', 'ooooo'))).toBe(false); expect(decidida(d('oooooo', 'ooooox'))).toBe(true); expect(decidida(d('oooooo', 'oooooo'))).toBe(false);
  });
  it('empate na Copa vai para a disputa, a terceira é sua, e o placar do jogo não muda', () => {
    let suas = 0, passei = 0;
    for (let s = 0; s < 60; s++) {
      const b = { ...nova(s), rodada: 2 }, c = K.comecarPartida(b);
      let p: Partida = { ...c.partida!, min: 89, nos: 1, eles: 1, prox: 99 };
      p = avancar(p);
      if (!p.disputa) continue;
      const gols = p.nos;
      while (!p.fim) { p = avancar(p); if (p.aberta !== null) { expect(p.disputa!.nos).toHaveLength(2); suas++; p = aplicarLance(p, [{ tipo: 'chute', gol: s % 2 === 0, destaques: [], quase: false }]); expect(p.disputa!.nos[2]).toBe(s % 2 === 0); } }
      expect(p.nos).toBe(gols); expect(p.eu.gols).toBe(0); expect(p.nos).toBe(p.eles);
      const [n, e] = placarPenaltis(p.disputa!); expect(n).not.toBe(e); expect(passou(p)).toBe(n > e);
      const f = K.encerrarPartida({ ...c, partida: p }); expect(f.posJogo).toMatchObject({ passou: n > e, pen: [n, e] }); expect(!!chaveDe(f.copa, f.clube)).toBe(n > e);
      if (n > e) passei++;
    }
    expect(suas).toBeGreaterThan(40); expect(passei).toBeGreaterThan(10); expect(passei).toBeLessThan(suas);
  });
  it('no campeonato empate continua empate', () => {
    const c = K.comecarPartida(nova()); let p: Partida = { ...c.partida!, min: 89, nos: 1, eles: 1, prox: 99 };
    p = avancar(p); expect(p.fim).toBe(true); expect(p.disputa).toBeUndefined();
  });
});

describe('playoffs da Série B', () => {
  const tabela = (seed: number) => { const cs = novoMundo(new Rng(seed)); cs.filter((c) => c.div === 'B').forEach((c, i) => { c.v = 20 - i; c.j = 19; }); return cs; };
  it('3º contra 6º e 4º contra 5º; empate na soma é de quem fez mais pontos', () => {
    const cs = tabela(1), t = classificar(cs, 'B').map((c) => c.id), q = novoPlayoff(cs);
    expect(q.chaves.map((k) => [k.melhor, k.pior])).toEqual([[t[2], t[5]], [t[3], t[4]]]);
    expect(quemSobe({ melhor: 'X', pior: 'Y', jogos: [[0, 2], [2, 0]] })).toBe('X'); expect(quemSobe({ melhor: 'X', pior: 'Y', jogos: [[0, 2], [1, 0]] })).toBe('Y');
    const meu = passarPlayoff(q, cs, new Rng(3), { chave: q.chaves[1]!, jogo: [4, 1] }); expect(soma(meu.chaves[1]!)).toEqual([4, 1]); expect(meu.chaves[0]!.jogos).toHaveLength(1);
  });
  it('sobem quatro da B: os dois primeiros e os dois dos playoffs', () => {
    for (let s = 0; s < 40; s++) {
      const cs = tabela(s), t = classificar(cs, 'B').map((c) => c.id), rng = new Rng(s), v = simularPlayoffs(cs, rng), { sobem } = virarTemporada(cs, rng, v);
      expect(sobem.slice(0, 4).sort()).toEqual([t[0]!, t[1]!, ...v].sort());
      for (const d of ['A', 'B', 'C'] as const) expect(classificar(cs, d)).toHaveLength(d === 'C' ? 24 : 20);
    }
  });
  it.each([[[2, 0], [0, 1], true], [[0, 3], [1, 0], false]] as [[number, number], [number, number], boolean][])('na carreira: ida %j, volta %j, sobe %s', (ida, volta, sobe) => {
    let c = { ...nova(), rodada: 18 };
    // Seu clube na quarta posição folgada: resta uma rodada e depois os dois jogos.
    c.clubes = c.clubes.map((x) => { const i = c.clubes.filter((y) => y.div === x.div && y.id !== c.clube).indexOf(x), p = x.id === c.clube ? 3 : i >= 3 ? i + 1 : i; return { ...x, j: 18, v: 0, e: 0, d: 0, gp: 0, gc: 0, ...(x.div === 'B' ? { v: 80 - p * 4 } : {}) }; });
    c = jogar(c, false);
    expect(c.ano).toBe(1); expect(c.playoff!.jogo).toBe(0); expect(c.noticia).toEqual({ tipo: 'playoff', n: 4 });
    expect(K.candidatar(c, 'CRB')).toBe(c); expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
    expect(K.proximoJogo(c)).toMatchObject({ comp: 'playoff', mandante: false, fase: 0 });
    c = jogar(c, false, ida); expect(c.ano).toBe(1); expect(c.posJogo!.passou).toBeUndefined();
    expect(K.proximoJogo(c)).toMatchObject({ comp: 'playoff', mandante: true, fase: 1 });
    c = jogar(c, false, volta);
    expect(c.ano).toBe(2); expect(c.playoff).toBeNull(); expect(c.fimTemporada).toMatchObject({ subiu: sobe, playoff: true, pos: 4 }); expect(K.meuClube(c).div).toBe(sobe ? 'A' : 'B');
    expect(c.posJogo).toMatchObject({ passou: sobe, ida });
  });
});

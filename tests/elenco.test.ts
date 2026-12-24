import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { ELENCO, creditar, envelhecer, forma, mercado, overDe, quemMarca, ranking } from '../src/core/elenco';
import { jogarAte, novoMundo, novoPais, virarTemporada, type Clube } from '../src/core/liga';
import { simularPlayoffs } from '../src/core/copa';
import { artilharia } from '../src/core/premios';
import { Rng } from '../src/core/rng';
import { avancar, aplicarLance } from '../src/core/partida';
import { CLUBES } from '../src/data/clubes';
import { ESTRANGEIROS } from '../src/data/mundo';
import { JOGADORES, NOVOS, elencoDe, nomeJogador, posicaoDe } from '../src/data/jogadores';

const nova = (seed = 5) => K.novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed, acertos: 2 });
const jogar = (c0: K.Carreira) => { const c = K.comecarPartida({ ...c0, dilema: null, propostas: [], fimTemporada: null }); let p = c.partida!; while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: false }]); } return { antes: { ...c, partida: p }, depois: K.encerrarPartida({ ...c, partida: p }) }; };
const quem = (cs: Clube[], nome: string) => cs.find((c) => c.elenco.some((j) => nomeJogador(j[0]) === nome))?.id;

describe('jogadores reais', () => {
  it('os elencos carregam inteiros, com os craques no clube certo', () => {
    expect(JOGADORES.length).toBeGreaterThan(4000);
    for (const j of JOGADORES) { expect(j.nome.length).toBeGreaterThan(1); expect('GDMA').toContain(j.setor); expect(j.over).toBeGreaterThan(40); expect(j.over).toBeLessThanOrEqual(92); expect(j.idade).toBeGreaterThan(14); expect(j.idade).toBeLessThan(50); }
    const c = nova(), cs = K.todos(c);
    expect([quem(cs, 'Kylian Mbappé'), quem(cs, 'Lionel Messi'), quem(cs, 'Neymar'), quem(cs, 'Cristiano Ronaldo'), quem(cs, 'Victor Osimhen')]).toEqual(['ESP.RMA', 'xMIA', 'SAN', 'xNSR', 'EU:GAL']);
    expect(nomeJogador(ranking(cs)[0]!.craque)).toBe('Kylian Mbappé');
    const ids = new Set([...CLUBES, ...ESTRANGEIROS].map((x) => x.id)); expect(cs).toHaveLength(ids.size);
    for (const k of cs) { expect(k.elenco.length).toBeGreaterThanOrEqual(5); expect(k.elenco.some((j) => posicaoDe(j[0]) !== 'G')).toBe(true); }
    expect(CLUBES.filter((k) => elencoDe(k.id).length === 0).length).toBeLessThanOrEqual(6);
    for (const [a, b] of Object.values(NOVOS)) expect([a.length, b.length]).toEqual([20, 20]);
  });
  it('os gols do time caem na conta de quem joga nele, e atacante marca mais', () => {
    const cs = novoMundo(); jogarAte(cs, 38, 1, new Rng(2));
    for (const c of cs) expect(c.elenco.reduce((s, j) => s + j[2], 0)).toBe(c.gp);
    const por = { G: 0, D: 0, M: 0, A: 0 }; for (const c of cs) for (const j of c.elenco) por[posicaoDe(j[0])] += j[2];
    expect(por.G).toBe(0); expect(por.A).toBeGreaterThan(por.M); expect(por.M).toBeGreaterThan(por.D);
  });
  it('fazer mais gols que o esperado sobe o overall, sumir derruba, e sempre pouco', () => {
    const c = novoMundo().find((x) => x.id === 'FLA')!, j = c.elenco.find((x) => posicaoDe(x[0]) === 'A')!;
    expect(forma(c, j)).toBe(0); Object.assign(c, { j: 20, gp: 28, gc: 20 });
    j[2] = 25; expect(forma(c, j)).toBe(ELENCO.forma[1]); expect(overDe(c, j)).toBe(j[1] + 3);
    j[2] = 0; expect(forma(c, j)).toBeLessThan(0); expect(forma(c, j)).toBeGreaterThanOrEqual(ELENCO.forma[0]);
  });
  it('vinte anos: ninguém se repete, o nível do futebol não foge e os velhos param', () => {
    const cs = [...novoMundo(), ...novoPais('ESP')], rng = new Rng(7), nivel = () => { const r = ranking(cs); return [r[0]!.over, r[99]!.over, r[Math.floor(r.length / 2)]!.over]; }, antes = nivel(), n = cs.reduce((s, c) => s + c.elenco.length, 0);
    const br = cs.filter((c) => !c.id.includes('.')), es = cs.filter((c) => c.id.includes('.')); let mudancas = 0;
    for (let ano = 1; ano <= 20; ano++) {
      jogarAte(br, 19, ano, rng); jogarAte(es, 19, ano, rng); virarTemporada(br, rng, simularPlayoffs(br, rng)); virarTemporada(es, rng, [], 'ESP'); mudancas += mercado(cs, rng).length;
      const todos = cs.flatMap((c) => c.elenco.map((j) => j[0])); expect(todos).toHaveLength(n); expect(new Set(todos.filter((x) => x > 0)).size).toBe(todos.filter((x) => x > 0).length);
      for (const c of cs) for (const j of c.elenco) { expect(j[3]).toBeLessThan(46); if (j[0] < 0) expect(nomeJogador(j[0])).toContain(' '); expect(j[2]).toBe(0); }
    }
    nivel().forEach((x, i) => expect(Math.abs(x - antes[i]!)).toBeLessThanOrEqual(6)); expect(mudancas).toBeGreaterThan(20);
  });
  it('em um ano, quase ninguém muda mais de três pontos', () => {
    const cs = novoMundo(), rng = new Rng(3); jogarAte(cs, 19, 1, rng); const antes = new Map(cs.flatMap((c) => c.elenco.map((j) => [j[0], j[1]] as const)));
    envelhecer(cs, rng); const d = cs.flatMap((c) => c.elenco.filter((j) => antes.has(j[0])).map((j) => Math.abs(j[1] - antes.get(j[0])!)));
    expect(Math.max(...d)).toBeLessThanOrEqual(6); expect(d.filter((x) => x > 3).length / d.length).toBeLessThan(0.05);
  });
  it('o nome do gol na narração é o que entra na artilharia', () => {
    let c = nova(), vistos = 0;
    for (let i = 0; i < 8; i++) {
      const { antes, depois } = jogar(c), p = antes.partida!, { rival, comp } = K.proximoJogo(antes), eu = K.meuClube(antes);
      if (comp === 'liga') { const soma = (k: Clube, n: number) => k.elenco.find((j) => j[0] === n)![2], lista = p.linhas.filter((l) => l.gol && l.tipo !== 'meuGol');
        for (const l of lista) { const k = l.quem === 'eles' ? rival : eu, n = K.autor(k, p, l.min), d = depois.clubes.find((x) => x.id === k.id)!; expect(soma(d, n)).toBeGreaterThan(soma(k, n)); vistos++; } }
      c = depois;
    }
    expect(vistos).toBeGreaterThan(3); expect(artilharia(c, 'B')[0]!.v).toBeGreaterThan(0);
    // O resto do mundo joga junto.
    expect(c.fora.ESP!.every((x) => x.j === c.rodada)).toBe(true); expect(c.resto.every((x) => x.j === c.rodada)).toBe(true);
  });
  it('save antigo ganha os elencos uma vez, sem perder tabela nem gols', () => {
    const c = jogar(nova()).depois, limpa = (l: Clube[]) => l.map((x) => { const y = { ...x, craque: 3 } as Partial<Clube>; delete y.elenco; return y; });
    const v = JSON.parse(JSON.stringify({ ...c, clubes: limpa(c.clubes), fora: Object.fromEntries(Object.entries(c.fora).map(([p, l]) => [p, limpa(l)])) })); delete v.resto; delete v.efeitos;
    const d = K.carreiraValida(v)!; expect(quem(d.clubes, 'Neymar')).toBe('SAN'); expect(d.clubes.map((x) => [x.id, x.gp, x.gols])).toEqual(c.clubes.map((x) => [x.id, x.gp, x.gols]));
    creditar(d.clubes[0]!, d.clubes[0]!.elenco[1]![0]); expect(K.carreiraValida(JSON.parse(JSON.stringify(d)))!.clubes).toEqual(d.clubes);
    expect(jogar(d).depois.rodada).toBeGreaterThan(d.rodada - 1);
  });
  it('quem marca é sempre alguém do elenco', () => { const c = novoMundo()[0]!; for (let i = 0; i < 200; i++) expect(c.elenco.some((j) => j[0] === quemMarca(c, i))).toBe(true); });
});

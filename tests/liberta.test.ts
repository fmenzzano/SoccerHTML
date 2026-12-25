import { describe, expect, it } from 'vitest';
import { novasMetas } from '../src/core/metas';
import * as K from '../src/core/carreira';
import { BRASIL_2027, DATAS_LIB, FASES_LIB, GRUPOS, campeaoLib, fasesLib, grupoDe, hojeNaLiberta, novaLiberta, passarLiberta, tabelaGrupo, vagasBrasil, vivoNaLib, type Liberta } from '../src/core/liberta';
import { DATAS, chaveDe } from '../src/core/copa';
import { classificar, lambda, novoMundo } from '../src/core/liga';
import { aplicarLance, avancar, type Partida } from '../src/core/partida';
import { Rng } from '../src/core/rng';
import { clubeBase, CLUBES } from '../src/data/clubes';
import { AMERICA, ESTRANGEIROS } from '../src/data/mundo';

const novaCom = (clube: string, seed = 7): K.Carreira => { const c = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed, acertos: 2 }); return { ...c, clube, copa: c.copa }; };
function jogar(c: K.Carreira, placar?: [number, number]): K.Carreira {
  c = K.comecarPartida(c);
  let p: Partida = c.partida!;
  while (!p.fim) {
    if (placar && p.min === 89 && p.aberta === null && !p.disputa) p = { ...p, nos: placar[0], eles: placar[1], prox: 99, contra: false };
    p = avancar(p);
    if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: true, destaques: [], quase: false }]);
  }
  return { ...K.encerrarPartida({ ...c, partida: p }), propostas: [] };
}

describe('Libertadores', () => {
  it('clubes de fora sem repetir sigla nem nome, e nenhum colide com os do Brasil', () => {
    expect(AMERICA).toHaveLength(24);
    const ids = [...CLUBES, ...ESTRANGEIROS].map((c) => c.id); expect(new Set(ids).size).toBe(ids.length);
    for (const e of ESTRANGEIROS) expect(clubeBase(e.id).nome).toBe(e.nome);
  });
  it('32 clubes, um brasileiro por grupo, três jogos cada, dois passam e sobra um campeão', () => {
    for (let s = 0; s < 40; s++) {
      const rng = new Rng(s), cs = novoMundo();
      let l = novaLiberta(BRASIL_2027, rng);
      expect(new Set(l.grupos.flat()).size).toBe(32);
      for (const g of l.grupos) expect(g.filter((x) => (BRASIL_2027 as readonly string[]).includes(x))).toHaveLength(1);
      while (l.fase < GRUPOS) { expect(new Set(l.chaves.flat()).size).toBe(32); l = passarLiberta(l, cs, rng); }
      const pares = l.resultados.flat().map((x) => [x.a, x.b].sort().join()); expect(new Set(pares).size).toBe(48);
      for (const g of l.grupos) { const t = tabelaGrupo(l, g); expect(t.every((x) => x.jogos === 3)).toBe(true); expect(t.reduce((a, x) => a + x.saldo, 0)).toBe(0); expect(t.filter((x) => vivoNaLib(l, x.id)).map((x) => x.id)).toEqual(t.slice(0, 2).map((x) => x.id)); }
      expect(l.chaves).toHaveLength(8); expect(new Set(l.chaves.flat()).size).toBe(16);
      for (const [a, b] of l.chaves) { expect(grupoDe(l, a)).not.toBe(grupoDe(l, b)); expect(tabelaGrupo(l, grupoDe(l, a)!)[0]!.id).toBe(a); }
      for (const n of [4, 2, 1, 0]) { l = passarLiberta(l, cs, rng); expect(l.chaves).toHaveLength(n); }
      expect(l.fase).toBe(FASES_LIB.length); expect(fasesLib(l, campeaoLib(l)!)).toBe(5); expect(vivoNaLib(l, campeaoLib(l)!)).toBe(true);
    }
  });
  it('vagas: campeões entram, sempre oito, e os seis primeiros nunca ficam fora', () => {
    const cs = novoMundo(), t = classificar(cs, 'A').map((c) => c.id);
    expect(vagasBrasil(cs, [null, null])).toEqual(t.slice(0, 8));
    const v = vagasBrasil(cs, ['xRIV', 'ILI']); expect(v).toHaveLength(8); expect(v).toContain('ILI'); expect(v).not.toContain('xRIV'); for (const id of t.slice(0, 6)) expect(v).toContain(id);
    expect(vagasBrasil(cs, ['ILI', 'ASA']).filter((x) => t.slice(0, 6).includes(x))).toHaveLength(6);
    expect(new Set(vagasBrasil(cs, [t[0]!, t[0]!])).size).toBe(8);
  });
  it('datas não caem no mesmo dia da Copa do Brasil', () => { for (const d of DATAS_LIB) expect(DATAS as readonly number[]).not.toContain(d); });
});

describe('Libertadores na carreira', () => {
  it('ganhar tudo: América, Mundial, taças, conquistas e vaga; a tabela só conta o campeonato', () => {
    let c = novaCom('SAN'); c = { ...c, metas: novasMetas(c) }; const comps: string[] = [];
    while (c.ano === 1) {
      const j = K.proximoJogo(c); comps.push(j.comp);
      if (j.comp === 'liberta') { expect(c.rodada).toBe(DATAS_LIB[j.fase]); expect(hojeNaLiberta(c.liberta, 'SAN')).toBeTruthy(); }
      if (j.comp === 'mundial') { expect(K.candidatar(c, 'FLA')).toBe(c); expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c); }
      c = jogar(c, [3, 0]);
      if (c.ano === 1) expect(c.clubes.every((x) => x.j === c.rodada)).toBe(true);
      if (j.comp === 'liberta' && j.fase === 1) expect(c.posJogo!.passou).toBeUndefined();
      if (j.comp === 'liberta' && j.fase === 2) expect(c.posJogo!.passou).toBe(true);
    }
    const n = (k: string) => comps.filter((x) => x === k).length;
    expect([n('liga'), n('copa'), n('liberta'), n('mundial')]).toEqual([19, 6, 7, 2]);
    expect(c.historico[0]).toMatchObject({ titulo: true, copa: true, liberta: true, mundial: true }); expect(K.totais(c).titulos).toBe(4);
    expect(c.fimTemporada).toMatchObject({ liberta: true, mundial: true, vaga: true }); expect(grupoDe(c.liberta, 'SAN')).toBeTruthy(); expect(c.mundial).toBeNull();
    expect(c.conquistas).toEqual(expect.arrayContaining(['liberta1', 'mundial1', 'copa1']));
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it('só a final da Libertadores e o Mundial são em campo neutro, sem vantagem para ninguém', () => {
    const c = novaCom('SAN'), par = (fase: number) => K.comecarPartida({ ...c, rodada: DATAS_LIB[fase]!, liberta: { ...c.liberta, fase, chaves: [['SAN', 'xRIV']] } }).partida!;
    expect(par(5).neutro).toBeUndefined(); expect(par(6).neutro).toBe(true); expect(par(6).momento).toBe(0);
    expect(K.comecarPartida({ ...c, rodada: 19, mundial: { jogo: 0, rivais: ['xTOL', 'xPSG'] } }).partida!.neutro).toBe(true);
    expect(lambda(70, 70, null)).toBeCloseTo((lambda(70, 70, true) + lambda(70, 70, false)) / 2);
  });
  it('cair no grupo encerra; perder a semifinal do Mundial fecha o ano sem travar', () => {
    let c = novaCom('SAN'), lib = 0;
    while (c.ano === 1) { const { comp } = K.proximoJogo(c); if (comp === 'liberta') lib++; c = jogar(c, comp === 'liberta' ? [0, 4] : undefined); }
    expect(lib).toBe(3); expect(c.historico[0]!.liberta).toBeUndefined();
    let d = novaCom('SAN'), m = 0;
    while (d.ano === 1) { const { comp } = K.proximoJogo(d); if (comp === 'mundial') m++; d = jogar(d, comp === 'mundial' ? [0, 1] : [2, 0]); }
    expect(m).toBe(1); expect(d.historico[0]).toMatchObject({ liberta: true }); expect(d.historico[0]!.mundial).toBeUndefined();
  });
  it('clube da Série B campeão da Copa ganha a vaga, e playoff e Mundial cabem no mesmo ano', () => {
    let c = novaCom('ILI');
    expect(grupoDe(c.liberta, 'ILI')).toBeUndefined();
    while (c.ano === 1) { const { comp } = K.proximoJogo(c); c = jogar(c, comp === 'copa' ? [2, 0] : [1, 1]); }
    expect(c.fimTemporada!.vaga).toBe(true); expect(grupoDe(c.liberta, 'ILI')).toBeTruthy();
    // Quarto lugar na B e campeão da América: playoff primeiro, Mundial depois.
    let e: K.Carreira = { ...novaCom('ILI'), rodada: 18 }; const l: Liberta = { ...novaLiberta(['ILI', ...BRASIL_2027.slice(1)], new Rng(1)), fase: 6, chaves: [['ILI', 'xRIV']], resultados: [[], [], [], [], [], []] };
    e = { ...e, liberta: l, copa: { fase: 6, chaves: [], resultados: [[{ a: 'FLA', b: 'PAL', ga: 1, gb: 0, pen: null, passa: 'FLA' }]] } };
    e.clubes = e.clubes.map((x) => { const i = e.clubes.filter((y) => y.div === x.div && y.id !== 'ILI').indexOf(x), p = x.id === 'ILI' ? 3 : i >= 3 ? i + 1 : i; return { ...x, j: 18, v: x.div === 'B' ? 80 - p * 4 : 0 }; });
    const comps: string[] = [];
    while (e.ano === 1) { comps.push(K.proximoJogo(e).comp); e = jogar(e, [2, 0]); }
    expect(comps).toEqual(['liberta', 'liga', 'playoff', 'playoff', 'mundial', 'mundial']); expect(e.fimTemporada).toMatchObject({ subiu: true, playoff: true, liberta: true, mundial: true });
  });
  it('save sem Libertadores entra nela no ponto do ano', () => {
    const velho = (c: K.Carreira) => { const x = JSON.parse(JSON.stringify(c)); delete x.liberta; delete x.mundial; return x; };
    for (const r of [0, 1, 7, 9, 18]) { const c = K.carreiraValida(velho({ ...novaCom('ILI'), rodada: r }))!; expect(c.liberta.fase).toBe(DATAS_LIB.filter((d) => d <= r).length); expect(c.mundial).toBeNull(); }
    const meio = K.comecarPartida({ ...novaCom('SAN'), liberta: { ...novaCom('SAN').liberta, fase: 2, chaves: [] }, rodada: 4 });
    expect(K.proximoJogo(K.carreiraValida(velho(meio))!).comp).toBe('liga');
  });
  it('vinte temporadas em clube grande sem travar, com oito brasileiros por ano', () => {
    let c = novaCom('FLA'), n = 0;
    while (!c.aposentado && c.ano <= 20) {
      const ano = c.ano; c = jogar(c);
      if (c.ano !== ano) { expect(c.liberta.grupos.flat().filter((x) => !x.startsWith('x'))).toHaveLength(8); expect(c.copa.chaves).toHaveLength(32); expect(!!grupoDe(c.liberta, c.clube)).toBe(c.fimTemporada!.vaga); }
      expect(++n).toBeLessThan(20 * 40);
    }
    expect(chaveDe(c.copa, 'FLA')).toBeTruthy();
  });
});

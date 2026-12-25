import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { avancar, aplicarLance } from '../src/core/partida';
import { Rng } from '../src/core/rng';
import { abrirTorneio, listaDe, noTorneio, presoNoTorneio } from '../src/core/selecao';
import { BICHO_T, FASES_T, GRUPOS_T, PAUSA, artilheirosT, campeaoT, classificadosT, grupoT, novoTorneio, passarT, terminarT, tipoDoAno, vivoT, type TipoTorneio } from '../src/core/torneio';
import { JOGADORES, elencoDe } from '../src/data/jogadores';
import { BRASIL, SELECOES, VAGAS_COPA, selecao } from '../src/data/selecoes';
import { comArtigo, deQuem } from '../src/data/clubes';
import { textoNoticia } from '../src/data/textos';

const base = K.novaCarreira({ nome: 'Teste', pe: 'direito', estilo: 'matador', seed: 5, acertos: 2 }), cs = K.todos(base);
const ANO: Record<TipoTorneio, number> = { america: 2, clubes: 3, copa: 4 }, TAM: Record<TipoTorneio, number> = { america: 16, clubes: 32, copa: 48 }, TIPOS = ['america', 'clubes', 'copa'] as const;
const craque = (ano: number, over = 82, extra: Partial<K.Carreira> = {}): K.Carreira => { const c: K.Carreira = { ...structuredClone(base), ano, rodada: PAUSA, ficha: Object.fromEntries(K.ATRIBUTOS.map((k) => [k, over])) as K.Ficha, ...extra }; abrirTorneio(c); return c; };
/** Joga errando tudo: o time resolve sozinho. */
const jogo = (c0: K.Carreira, nos?: number): K.Carreira => { const c = K.comecarPartida({ ...c0, energia: 90 }); let p = c.partida!; while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, []); } if (nos !== undefined) p = { ...p, nos, eles: 0, disputa: undefined } as unknown as typeof p; return K.encerrarPartida({ ...c, partida: p }); };

describe('seleções', () => {
  it('todo convocável existe, e nenhum nome da seleção repete quem já está em clube', () => {
    const nomes = new Set(JOGADORES.map((j) => j.nome));
    for (const s of SELECOES) { expect(s.nomes.filter((n) => !nomes.has(n))).toEqual([]); for (const k of elencoDe(s.id)) expect(JOGADORES.filter((j) => j.nome === JOGADORES[k - 1000]!.nome)).toHaveLength(1); }
    expect(new Set(SELECOES.map((s) => s.id)).size).toBe(SELECOES.length);
    for (const [conf, n] of Object.entries(VAGAS_COPA)) expect(SELECOES.filter((s) => s.conf === conf).length).toBeGreaterThanOrEqual(n);
  });
  it('país tem o artigo certo', () => {
    expect([comArtigo('Brasil'), comArtigo('Argentina'), comArtigo('Portugal'), deQuem('Japão'), deQuem('Portugal')]).toEqual(['o Brasil', 'a Argentina', 'Portugal', 'do Japão', 'de Portugal']);
  });
});

describe.each(TIPOS)('torneio %s', (tipo) => {
  const t = novoTorneio(tipo, ANO[tipo], cs, ['REM'], new Rng(9));
  it('tem o tamanho certo, grupos de quatro sem repetir time', () => {
    expect(tipoDoAno(ANO[tipo])).toBe(tipo); expect(t.times).toHaveLength(TAM[tipo]); expect(new Set(t.grupos.flat()).size).toBe(TAM[tipo]); expect(t.grupos.every((g) => g.length === 4)).toBe(true);
    expect(BICHO_T[tipo]).toHaveLength(FASES_T[tipo].length);
    if (tipo === 'clubes') expect(t.times.some((k) => k.id === 'REM')).toBe(true); else expect(t.times.some((k) => k.id === BRASIL)).toBe(true);
    for (const k of t.times) { expect(k.elenco.length).toBeGreaterThanOrEqual(5); expect(new Set(k.elenco.map((j) => j[0])).size).toBe(k.elenco.length); }
  });
  it('vai até a taça com as chaves certas, e os gols batem com a artilharia', () => {
    let x = t; const r = new Rng(3);
    while (campeaoT(x) === null) { x = passarT(x, r); if (x.fase === GRUPOS_T) { const l = classificadosT(x); expect(new Set(l).size).toBe(l.length); expect(Math.log2(l.length) % 1).toBe(0); expect(x.chaves).toHaveLength(l.length / 2); expect(x.chaves.filter(([a, b]) => grupoT(x, a) === grupoT(x, b)).length).toBeLessThanOrEqual(1); } }
    expect(x.fase).toBe(FASES_T[tipo].length); expect(x.resultados.at(-1)).toHaveLength(1);
    expect(artilheirosT(x).reduce((s, g) => s + g.gols, 0)).toBe(x.resultados.flat().reduce((s, g) => s + g.ga + g.gb, 0));
  });
});

it('sem você, ganha quase sempre um dos grandes', () => {
  let grandes = 0, br = 0;
  for (let i = 0; i < 120; i++) { const r = new Rng(500 + i), q = campeaoT(terminarT(novoTorneio('copa', 4, cs, [], r), r))!; if (selecao(q)!.forca >= 84) grandes++; if (q === BRASIL) br++; }
  expect(grandes).toBeGreaterThan(70); expect(br).toBeLessThan(25);
});

describe('na carreira', () => {
  it('só chama quem tem nível, e quem fica fora vê o resultado', () => {
    const fora = craque(4, 50); expect(fora.torneio!.eu).toBeNull(); expect(campeaoT(fora.torneio!)).not.toBeNull(); expect(noTorneio(fora)).toBe(false); expect(K.proximoJogo(fora).comp).toBe('liga');
    const c = craque(4); expect(listaDe(c, 'copa')).toBe('titular'); expect(noTorneio(c)).toBe(true); expect(K.proximoJogo(c)).toMatchObject({ comp: 'torneio', fase: 0 }); expect(K.meuTime(c).id).toBe(BRASIL); expect(c.marcas.convocacoes).toBe(1);
    expect(craque(1).torneio).toBeFalsy();
  });
  it('jogo da seleção não mexe na rodada nem na relação com o clube, e a fama cresce', () => {
    const c = craque(4), d = jogo(c);
    expect(d.rodada).toBe(c.rodada); expect([d.moral, d.elenco, d.torcida, d.jogosClube]).toEqual([c.moral, c.elenco, c.torcida, c.jogosClube]); expect(d.fama).toBeGreaterThan(c.fama); expect(d.marcas.jogosSelecao).toBe(1); expect(d.posJogo).toMatchObject({ comp: 'torneio', time: BRASIL });
    // Gol pela seleção é da seleção: o elenco dos clubes fica como estava.
    expect(K.todos(d).flatMap((k) => k.elenco.map((j) => j[2]))).toEqual(K.todos(c).flatMap((k) => k.elenco.map((j) => j[2])));
    expect(K.meuClube(d).j).toBe(K.meuClube(c).j); expect(d.torneio!.fase).toBe(1);
  });
  it.each(TIPOS)('ganhar todos os jogos dá a taça: %s', (tipo) => {
    let c = craque(ANO[tipo], 82, tipo === 'clubes' ? { clube: 'PAL', clubes: base.clubes } : {}), n = 0; expect(c.torneio!.eu).toBe(tipo === 'clubes' ? 'PAL' : BRASIL); expect(presoNoTorneio(c)).toBe(tipo === 'clubes');
    while (noTorneio(c)) { c = jogo(c, 2); n++; expect(textoNoticia(c.noticia, 'Ana', 'Palmeiras', 'Portugal', 'BR').texto).not.toMatch(/undefined/); }
    expect(n).toBe(FASES_T[tipo].length); expect(c.temporada.torneio).toBe(tipo); expect(c.marcas[tipo === 'america' ? 'copasAmerica' : tipo === 'copa' ? 'copasMundo' : 'mundiaisClubes']).toBe(1); expect(vivoT(c.torneio!, c.torneio!.eu!)).toBe(true); expect(K.proximoJogo(c).comp).toBe('liga'); expect(K.totais(c).titulos).toBe(1);
  });
  it('eliminado, o resto do torneio termina e o campeonato volta', () => {
    let c = craque(4); while (noTorneio(c)) { const d = K.comecarPartida({ ...c, energia: 90 }); let p = d.partida!; while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, []); } c = K.encerrarPartida({ ...d, partida: { ...p, nos: 0, eles: 3, disputa: undefined } as unknown as typeof p }); }
    expect(c.torneio!.fase).toBe(FASES_T.copa.length); expect(campeaoT(c.torneio!)).not.toBe(BRASIL); expect(c.posJogo!.passou).toBe(false); expect(K.proximoJogo(c).comp).toBe('liga');
  });
  it('save vai e volta, e torneio quebrado some sem derrubar a carreira', () => {
    const c = craque(4), ida = K.carreiraValida(JSON.parse(JSON.stringify(c)))!; expect(K.proximoJogo(ida).rival.id).toBe(K.proximoJogo(c).rival.id);
    expect(K.carreiraValida({ ...JSON.parse(JSON.stringify(c)), torneio: { tipo: 'copa' } })!.torneio).toBeNull();
  });
});

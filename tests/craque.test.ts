import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { COSTUME, contratar, rendeAgora, somaEfeitos } from '../src/core/desempenho';
import { corrida } from '../src/core/melhor';
import { andamento, novasMetas, premioMetas } from '../src/core/metas';
import { aplicarLance, cerco, novaPartida, pesoDoCraque, riscos, minutosPorLance, type Entrada, type Partida } from '../src/core/partida';
import { escola, escolaDe, saltoDoAno } from '../src/core/treino';
import { esfriar } from '../src/core/vida';

const base: Entrada = { seed: 7, mandante: true, forcaNossa: 74, forcaDeles: 74, peso: 'comum', energia: 90, marcacao: 15, elenco: 70, dez: true, capitao: true, posicao: 'meio', torcida: 50, entra: 0, nivel: 62 };
const jogo = (o: Partial<Entrada> = {}) => novaPartida({ ...base, ...o });
const lance = (p: Partida, tipo: 'rolando' | 'lancamento' | 'passe' | 'falta', etapas: Parameters<typeof aplicarLance>[1]) => aplicarLance({ ...p, min: 30, aberta: 0, chances: [{ min: 30, tipo, seed: 1, alivio: false }] }, etapas);
const perdeu: Parameters<typeof aplicarLance>[1] = [{ tipo: 'chute', gol: false, quase: false, destaques: [] }];
const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });

describe('marcação dobrada', () => {
  it('cresce com o que você sobra, com o peso do jogo e com os seus gols; novato não sente', () => {
    expect(cerco(jogo())).toBe(0); expect(cerco(jogo({ nivel: undefined, peso: 'decisivo' }))).toBe(0);
    const forte = jogo({ nivel: 80 }), final = jogo({ nivel: 80, peso: 'decisivo' });
    expect(cerco(final)).toBeGreaterThan(cerco(forte)); expect(cerco({ ...forte, eu: { ...forte.eu, gols: 2 } })).toBeGreaterThan(cerco(forte)); expect(cerco({ ...final, eu: { ...final.eu, gols: 9 } })).toBe(1);
    expect(minutosPorLance(final)).toBeGreaterThanOrEqual(minutosPorLance(jogo())); expect(final.linhas.some((l) => l.tipo === 'cerco')).toBe(true);
  });
  it('jogo ganho: o time segura e o quinto gol sai mais difícil', () => {
    const p = jogo(); expect(minutosPorLance({ ...p, nos: 4 })).toBeGreaterThan(minutosPorLance(p)); expect(riscos({ ...p, nos: 5 }).nosso).toBeLessThan(riscos(p).nosso);
  });
});

describe('erro do craque', () => {
  it('gol feito perdido pesa mais que passe, e passe mais que lançamento; assistência que o colega perdeu não pesa', () => {
    const p = jogo(), a = (x: Partida) => x.abalo ?? 0;
    const gol = lance(p, 'rolando', perdeu), passe = lance(p, 'passe', [{ tipo: 'passe', ok: false }]), longo = lance(p, 'lancamento', [{ tipo: 'passe', ok: false }]), colega = lance(p, 'passe', [{ tipo: 'passe', ok: true }, { tipo: 'companheiro', gol: false }]);
    expect(a(gol)).toBeGreaterThan(a(passe)); expect(a(passe)).toBeGreaterThan(a(longo)); expect(a(longo)).toBeGreaterThan(0); expect(a(colega)).toBe(0);
    expect(gol.eu.feitos).toBe(1); expect(longo.eu.dificeis).toBe(1); expect(gol.linhas.at(-1)!.tipo).toBe('abalo');
    expect(riscos({ ...gol, momento: 0 }).deles).toBeGreaterThan(riscos({ ...p, momento: 0 }).deles * 1.5); expect(riscos({ ...gol, momento: 0 }).nosso).toBeLessThan(riscos({ ...p, momento: 0 }).nosso);
  });
  it('novato quase não abala o time, e namoro bom segura', () => {
    expect(pesoDoCraque({ dez: false, capitao: false, marcacao: 0 })).toBe(0); expect(lance(jogo({ dez: false, capitao: false, marcacao: 0 }), 'rolando', perdeu).abalo).toBeUndefined();
    expect(lance(jogo({ calma: 0.25 }), 'rolando', perdeu).abalo!).toBeLessThan(lance(jogo(), 'rolando', perdeu).abalo!);
  });
  it('final é o jogo mais duro da copa', () => {
    const c = nova(), na = (fase: number) => K.durezaDoJogo({ ...c, playoff: null, mundial: { rivais: ['xRIV', 'xRIV'], jogo: fase } } as K.Carreira);
    expect(na(1)).toBeGreaterThan(na(0)); expect(K.durezaDoJogo(c)).toBe(0);
  });
});

describe('metas, relações e evolução', () => {
  it('toda carreira tem metas possíveis, que sobem com o que você fez', () => {
    const c = nova(), l = c.metas!.lista; expect(l.map((m) => m.tipo)).toEqual(['liga', 'copa', 'gols']); for (const m of l) expect(m.alvo).toBeGreaterThan(0);
    const astro = { ...c, fama: 90, historico: [{ ano: 0, clube: c.clube, div: 'B', pos: 1, jogos: 30, gols: 50, assist: 20, media: 8, titulo: true }] } as K.Carreira, m = novasMetas(astro).lista;
    expect(m[2]!.alvo).toBeGreaterThan(l[2]!.alvo); expect(m[0]!.alvo).toBeLessThanOrEqual(l[0]!.alvo);
  });
  it('gols contam a partir do combinado, e cumprir tudo paga mais', () => {
    const c = nova(), d = { ...c, metas: { ...c.metas!, desde: 5 }, temporada: { ...c.temporada, gols: 6, assist: 2 } }; expect(andamento(d)[2]!.v).toBe(3);
    const l = andamento(c), sim = l.map((x) => ({ ...x, ok: true })); expect(premioMetas(c, l.map((x) => ({ ...x, ok: false })))).toBe(0); expect(premioMetas(c, sim)).toBeGreaterThan(premioMetas(c, [sim[0]!, { ...sim[1]!, ok: false }, sim[2]!]) * 1.5);
  });
  it('save antigo, sem metas, ganha as dele ao abrir', () => {
    const c = nova(); delete c.metas; expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))!.metas!.lista).toHaveLength(3);
  });
  it('trocar de clube paga as luvas e refaz as metas', () => {
    const c = nova(), d = K.aceitarProposta({ ...c, propostas: [{ clube: 'ING.ARS', salario: 9000, validade: 9, luvas: 70000 }] }, 0);
    expect(d.clube).toBe('ING.ARS'); expect(d.dinheiro).toBe(c.dinheiro + 70000); expect(d.metas!.clube).toBe('ING.ARS');
  });
  it('confiança alta esfria, e mais para o famoso; a de quem está no meio, não', () => {
    const cai = (fama: number, moral: number) => { const c = { ...nova(), fama, moral, elenco: 50 }; esfriar(c); return moral - c.moral; };
    expect(cai(100, 95)).toBeGreaterThan(cai(10, 95)); expect(cai(100, 55)).toBe(0);
  });
  it('clube forte ensina mais, e a elite da Europa mais ainda; temporada grande vira atributo', () => {
    expect(escolaDe(60, 'REM', 'B')).toBe(1); expect(escolaDe(84, 'ING.TOT', 'A')).toBeGreaterThan(escolaDe(84, 'FLA', 'A'));
    const c = nova(); expect(escola(c)).toBe(1);
    const s = (media: number) => saltoDoAno({ ...c, idade: 20 }, { jogos: 30, media, div: 'A', artilheiro: media > 8, melhor: media > 8 }); expect(s(6)).toBe(0); expect(s(8.4)).toBeGreaterThan(1); expect(s(8.4)).toBeLessThanOrEqual(3);
  });
  it('preparação em sequência rende menos, e o corpo esquece', () => {
    const c = { ...nova(), dinheiro: 1e6, marcas: { jogos: 20 } }, d = contratar(c, 'cientista'); expect(d.efeitos![0]!.rende).toBeUndefined();
    expect(rendeAgora(d, 'suica')).toBe(1 - COSTUME.cai); expect(rendeAgora(d, 'matador')).toBe(1); expect(rendeAgora({ ...d, marcas: { jogos: 20 + COSTUME.descansa } }, 'suica')).toBe(1);
    const e = contratar(d, 'suica'); expect(somaEfeitos([e.efeitos![1]!]).passe).toBe(6);
  });
});

describe('melhor do mundo', () => {
  it('lista todo mundo uma vez; gol na Inglaterra vale mais que no Brasil', () => {
    const c = nova(), l = corrida(c); expect(l.filter((x) => x.eu)).toHaveLength(1); expect(new Set(l.map((x) => x.craque)).size).toBe(l.length); expect(l[0]!.over).toBeGreaterThan(85);
    const com = (id: string) => { const d = K.aceitarProposta({ ...c, propostas: [{ clube: id, salario: 1, validade: 9 }] }, 0); return corrida({ ...d, temporada: { ...d.temporada, gols: 20, fora: 0 } }).find((x) => x.eu)!.v; };
    expect(com('ING.ARS')).toBeGreaterThan(com('FLA'));
  });
});

import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { criarDrible, depoisDoDrible } from '../src/core/drible';
import { RODADAS, classificar, rodada } from '../src/core/liga';
import { aplicarLance, avancar, craque, etapasDe, gritar, nota, riscos, situacaoDaChance, type Partida } from '../src/core/partida';
import { criarSituacao } from '../src/core/cenarios';
import { simular } from '../src/core/lance';
import { CHUTEIRAS } from '../src/data/chuteiras';
import { MODELOS } from '../src/ui/Bota';
import { PRATICAS, TUTORIAL } from '../src/data/situacoes';
import { companheiroEm, criarPasse, impedido, linhaImpedimento, mandarCorrer, simularPasse } from '../src/core/passe';
import type { Comando } from '../src/core/tipos';
import { CLUBES, DIVISAO_INICIAL, HERDEIRO } from '../src/data/clubes';
import { textoLinha } from '../src/data/textos';
import * as V from '../src/core/vida';
import { interesse, proximoPasso } from '../src/core/jornada';
import { PERGUNTAS, QUIZ } from '../src/data/vida';
import { CONQUISTAS } from '../src/core/conquistas';
import { gerarCodigo, lerCodigo } from '../src/save/codigo';

const nova = (acertos = 2, seed = 7) => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed, acertos });
const jogar = (c: K.Carreira, gol = false): K.Carreira => {
  c = K.comecarPartida(c);
  let p: Partida = c.partida!;
  while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol, destaques: [], quase: false }]); }
  return K.encerrarPartida({ ...c, partida: p });
};
const cmd = (x: number, z: number): Comando => ({ alvoX: x, alvoY: z, forca: 0.4, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.3 });

describe('liga', () => {
  it('turno único: cada par joga uma vez, ninguém joga duas na rodada, e o mando inverte no ano seguinte', () => {
    const ids = 'abcdefghijklmnopqrst'.split(''), casa: Record<string, number> = {}, visto = new Set<string>();
    for (let r = 0; r < RODADAS; r++) {
      const js = rodada(ids, r);
      expect(new Set(js.flat()).size).toBe(20);
      js.forEach(([a, b]) => { visto.add([a, b].sort().join()); casa[a] = (casa[a] ?? 0) + 1; });
      expect(rodada(ids, r, 2)).toEqual(js.map(([a, b]) => [b, a]));
    }
    expect(visto.size).toBe(190);
    for (const n of Object.values(casa)) { expect(n).toBeGreaterThanOrEqual(8); expect(n).toBeLessThanOrEqual(11); }
  });
});

describe('carreira', () => {
  it('começa sempre em um dos quatro mais fracos da Série B, e teste melhor não dá clube pior', () => {
    for (let s = 0; s < 20; s++) {
      let antes = 0;
      for (let a = 0; a <= 4; a++) {
        const c = nova(a, s), eu = K.meuClube(c), b = c.clubes.filter((x) => x.div === 'B').sort((x, y) => x.forca - y.forca);
        expect(b.slice(0, 4)).toContain(eu);
        expect(eu.forca).toBeGreaterThanOrEqual(antes);
        antes = eu.forca;
      }
    }
  });
  it('temporada inteira fecha tabela, divisões e histórico', () => {
    let c = nova();
    while (c.ano === 1) {
      const { comp } = K.proximoJogo(c), r = c.rodada;
      c = jogar(c);
      if (c.ano > 1) break;
      expect(c.rodada).toBe(comp === 'liga' ? r + 1 : r);
      expect(c.clubes.every((x) => x.j === c.rodada)).toBe(true);
    }
    expect(c.ano).toBe(2); expect(c.idade).toBe(17); expect(c.historico).toHaveLength(1); expect(c.fimTemporada).not.toBeNull();
    for (const d of ['A', 'B', 'C'] as const) expect(classificar(c.clubes, d)).toHaveLength(d === 'C' ? 24 : 20);
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it('clubes de 2027: 20, 20 e 24, sem sigla repetida', () => {
    expect(['A', 'B', 'C'].map((d) => Object.values(DIVISAO_INICIAL).filter((x) => x === d).length)).toEqual([20, 20, 24]);
    expect(new Set(CLUBES.map((x) => x.id)).size).toBe(64); expect(new Set(CLUBES.map((x) => x.nome)).size).toBe(64);
    for (const x of Object.values(HERDEIRO)) expect(CLUBES.some((q) => q.id === x)).toBe(true);
  });
  it('carreira dos clubes inventados passa para um clube real da mesma divisão', () => {
    const c = nova(), z = { j: 5, v: 1, e: 2, d: 2, gp: 4, gc: 6, craque: 1, gols: 2 };
    const velhos = Object.keys(HERDEIRO).map((id, i) => ({ id, div: i < 10 ? 'A' : i < 20 ? 'B' : 'C', forca: 80 - i, ...z }));
    const v = { ...c, clubes: velhos, clube: 'MOG', rodada: 11, dinheiro: 6545, temporada: { jogos: 11, gols: 9, assist: 2, notas: 80 }, historico: [{ ano: 1, clube: 'UNO', div: 'B', pos: 4, jogos: 18, gols: 3, assist: 1, media: 7, titulo: false }] };
    const n = K.carreiraValida(JSON.parse(JSON.stringify(v)))!;
    expect(n).toMatchObject({ clube: 'BSP', rodada: 0, dinheiro: 6545, partida: null }); expect(K.meuClube(n).div).toBe('B');
    expect(n.historico[0]!.clube).toBe('SBE'); expect(K.totais(n).gols).toBe(12);
    expect(K.meuClube(K.carreiraValida({ ...v, clubes: velhos.map((x) => (x.id === 'MOG' ? { ...x, div: 'A' } : x)) })!).div).toBe('A');
    expect(jogar(n).rodada).toBe(1);
  });
  it('narração usa o artigo do clube', () => {
    const v = { eles: 'Ferroviária', nos: 'Flamengo', time: 'Flamengo', rival: 'Dudu', eu: 'Tião', nome: 'Dudu', colega: 'Alê' };
    expect(textoLinha('golDeles', 0, v)).toBe('Gol da Ferroviária. Dudu não perdoa.');
    expect(textoLinha('posse', 2, v)).toBe('O Flamengo esfria a partida e chama o adversário.');
    expect(textoLinha('ataque', 1, v)).toBe('Escanteio para o Flamengo. A área está cheia...');
    expect(textoLinha('ataque', 3, v)).toBe('Roubada de bola! O Flamengo parte com três contra dois...');
    expect(textoLinha('inicio', 0, v)).toBe('Bola rolando! Flamengo e Ferroviária em campo.');
  });
  it('gol rende dinheiro, e a carreira acaba na idade certa', () => {
    expect(jogar(nova(), true).dinheiro).toBeGreaterThan(jogar(nova(), false).dinheiro);
    let c = nova();
    while (!c.aposentado) c = jogar(c);
    expect(c.idade).toBe(K.IDADE_FIM);
  });
  it('não gasta o que não tem', () => {
    const c = { ...nova(0), dinheiro: 10 };
    expect(K.comprar(c, 'canhao')).toBe(c);
    expect(K.evoluir(c, 'forca')).toBe(c);
  });
  it('rebote substitui o primeiro chute em vez de somar', () => {
    let p = K.comecarPartida(nova()).partida!;
    while (p.aberta === null) p = avancar(p);
    const um = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: true }]);
    const dois = aplicarLance(p, [{ tipo: 'chute', gol: true, destaques: [], quase: false }]);
    expect(um.nos).toBe(p.nos); expect(dois.nos).toBe(p.nos + 1); expect(dois.eu.chutes).toBe(1);
  });
  it('código leva a carreira inteira e recusa texto errado', async () => {
    const c = jogar(nova());
    expect(await lerCodigo(await gerarCodigo(c))).toEqual(c);
    expect(await lerCodigo('C10-abc')).toBeNull();
    expect(await lerCodigo('oi')).toBeNull();
  });
});

describe('vida do atleta', () => {
  const rica = () => ({ ...nova(), dinheiro: 1_000_000, energia: 70 });
  it('a semana tem dois espaços, e o que sobra vira descanso', () => {
    let c: K.Carreira = rica();
    expect(V.energiaNoJogo(c, true)).toBe(70 + 2 * V.VIDA.descanso);
    c = V.responder(c, 'churrasco', 0); expect(V.responder(c, 'churrasco', 0)).toBe(c);
    expect(c.elenco).toBeGreaterThan(60);
    c = V.responderQuiz(c, 3); expect(V.livres(c)).toBe(0); expect(V.responderQuiz(c, 3)).toBe(c); expect(V.pode(c, 'tecnico')).toBe(false);
    expect(V.energiaNoJogo(c, true)).toBe(70 - V.VIDA.churrasco - V.VIDA.evento);
    expect(jogar(c).semana).toEqual({ feitas: [], remedios: [], treinos: [] });
  });
  it('resposta certa sobe, errada desce, e ninguém fica preso com o técnico', () => {
    let c: K.Carreira = { ...nova(), moral: 10 };
    expect(V.banco(c, true)).toBe('tecnico');
    expect(V.responder(nova(), 'tecnico', 1).moral).toBeLessThan(nova().moral);
    for (let i = 0; i < 6; i++) c = { ...V.responder(c, 'tecnico', 0), semana: V.semanaNova(), rodada: i };
    expect(V.banco(c, true)).toBeNull();
  });
  it('pergunta é estável na semana e as listas não têm opção repetida', () => {
    const c = nova();
    expect(V.quizDaSemana(c)).toEqual(V.quizDaSemana(c)); expect(V.quizDaSemana(c)).toHaveLength(3);
    for (const q of V.quizDaSemana(c)) expect(q.ordem.toSorted()).toEqual([0, 1, 2]);
    // A certa cai em todas as posições, sem as três atividades andarem juntas.
    const lugar = (a: 'tecnico' | 'churrasco' | 'evento', r: number) => (a === 'evento' ? V.quizDaSemana({ ...c, marcas: { jogos: r } })[0]! : V.questaoDaSemana({ ...c, marcas: { jogos: r } }, a)).ordem.indexOf(0), n = [0, 0, 0];
    let juntas = 0;
    for (let r = 0; r < 600; r++) { n[lugar('evento', r)]!++; if (lugar('evento', r) === lugar('tecnico', r) && lugar('tecnico', r) === lugar('churrasco', r)) juntas++; }
    expect(Math.min(...n)).toBeGreaterThan(150); expect(juntas).toBeLessThan(110);
    const vistas = new Set(Array.from({ length: 12 }, (_, r) => V.quizDaSemana({ ...c, marcas: { jogos: r } }).map((q) => q.pergunta.fala)).flat());
    expect(vistas.size).toBe(36);
    for (const q of [...Object.values(PERGUNTAS), ...Object.values(QUIZ)].flat()) expect(new Set(q.opcoes).size).toBe(3);
  });
  it('recusar proposta agrada; recusar o que você pediu, não', () => {
    const p = { clube: 'REM', salario: 900, validade: 9 }, c = { ...nova(), propostas: [p] }, d = K.recusarProposta(c, 0);
    expect(d.propostas).toEqual([]); expect(d.moral).toBeGreaterThan(c.moral); expect(d.torcida).toBeGreaterThan(c.torcida);
    expect(K.recusarProposta({ ...c, propostas: [{ ...p, pedida: true }] }, 0).moral).toBe(c.moral);
  });
  it('candidatura: longe não deixa pedir, perto responde depois do jogo, e reserva disputa posição', () => {
    const c = nova(), acha = (t: string) => c.clubes.find((k) => interesse(c, k).tipo === t)!;
    expect(K.candidatar(c, 'FLA')).toBe(c);
    const t = K.candidatar(c, acha('titular').id);
    expect(t.moral).toBeLessThan(c.moral); expect(K.candidatar(t, acha('reserva').id)).toBe(t);
    expect(jogar(t, true).propostas[0]).toMatchObject({ clube: t.candidatura, pedida: true });
    let r = K.aceitarProposta({ ...c, propostas: [{ clube: 'GOI', salario: 900, validade: 9, reserva: true }] }, 0);
    expect(V.banco(r, true)).toBe('reserva'); expect(proximoPasso(r)!.id).toBe('titular');
    for (let i = 0; i < V.VIDA.titularJogos; i++) r = jogar(r);
    expect(r.reserva).toBe(false);
  });
  it('só troca de clube nas janelas do começo e do meio, nunca na reta final', () => {
    const c = nova(), id = c.clubes.find((k) => interesse(c, k).tipo === 'titular')!.id, p = { clube: id, salario: 900, validade: 30 };
    const troca: number[] = [], pede: number[] = [];
    for (let r = 0; r < K.rodadasDaLiga(c); r++) { const d = { ...c, rodada: r }; if (K.aceitarProposta({ ...d, propostas: [p] }, 0).clube === id) troca.push(r); if (K.candidatar(d, id).candidatura) pede.push(r); }
    // `rodada` conta as já jogadas: 0 é antes da primeira.
    expect(pede).toEqual([0, 1, 2, 8, 9, 10]); expect(troca).toEqual([0, 1, 2, 3, 8, 9, 10, 11]);
  });
  it('proposta que sobrou some quando a janela fecha', () => {
    const c = nova(), id = c.clubes.find((k) => interesse(c, k).tipo === 'titular')!.id;
    let d = c; while (d.rodada < 2) d = jogar(d);
    d = K.candidatar({ ...d, propostas: [] }, id); while (d.rodada < 3) d = jogar(d);
    for (const q of d.propostas) expect(q.validade).toBe(4);
    while (d.rodada < 4) d = jogar(d);
    expect(d.propostas).toEqual([]); while (d.rodada < 8) { expect(d.propostas).toEqual([]); d = jogar(d); }
  });
  it('passos: o primeiro é a 10, com o que falta, e some quando cumprido', () => {
    const c = nova();
    expect(proximoPasso(c)).toMatchObject({ id: 'dez', feito: false }); expect(proximoPasso(c)!.itens).toHaveLength(3);
    expect(proximoPasso({ ...c, dez: true, capitao: true })!.id).toBe('sobeA');
    const m = jogar({ ...c, jogosClube: 9, elenco: 95, moral: 95 }, true); expect(m.posJogo!.marco).toBe('dez');
  });
  it('no banco: entra no segundo tempo, joga menos e recebe meio salário', () => {
    const c = { ...nova(), moral: 10 }, p = K.comecarPartida(c).partida!;
    expect(p.entra).toBe(V.VIDA.entraAos);
    let q = p;
    while (q.min < p.entra) { q = avancar(q); expect(q.aberta).toBeNull(); }
    expect(q.energia).toBe(p.energia);
    while (!q.fim) { q = avancar(q); if (q.aberta !== null) q = aplicarLance(q, [{ tipo: 'chute', gol: false, destaques: [], quase: true }]); }
    expect(q.chances.length).toBeGreaterThan(0);
    const d = K.encerrarPartida({ ...c, partida: q });
    expect(d.posJogo!.salario).toBe(Math.round(c.salario / 2)); expect(d.posJogo!.reserva).toBe(true);
  });
  it('quebrado e exausto se recupera sem gastar nada', () => {
    for (let s = 0; s < 10; s++) {
      let c: K.Carreira = { ...nova(0, s), dinheiro: 0, energia: 5, moral: 8, elenco: 10, torcida: 0 };
      for (let i = 0; i < 15; i++) { c = V.responder(c, 'tecnico', i % 3 ? 0 : 1); c = { ...jogar(c, i % 2 === 0), propostas: [] }; }
      expect(V.banco(c, true)).toBeNull(); expect(V.energiaNoJogo(c, false)).toBeGreaterThan(V.VIDA.bancoEnergia); expect(c.dinheiro).toBeGreaterThan(2000);
    }
  });
  it('conta sem dinheiro não deixa saldo negativo nem trava', () => {
    const c = { ...nova(), casa: 3, casas: [0, 3], carro: 3, carros: [0, 3], dinheiro: 0 }, d = jogar(c);
    expect(d.dinheiro).toBe(0); expect(d.posJogo!.atrasou).toBe(true);
    expect(V.comprarBem(d, 'casa', 0).casa).toBe(0); expect(V.comprarBem(d, 'casa', 2)).toBe(d);
  });
  it('casa recupera, carro poupa a viagem', () => {
    const c = V.comprarBem(rica(), 'casa', 2), z = V.comprarBem(c, 'carro', 2);
    expect(jogar(c).energia).toBeGreaterThan(jogar(rica()).energia);
    expect(V.energiaNoJogo(z, false)).toBeGreaterThan(V.energiaNoJogo(c, false));
    expect(c.conquistas).toContain('morar1');
  });
  it('patrocínio paga por jogo e só premia quem cumpre', () => {
    const p = { marca: 0, meta: 'gols' as const, alvo: 2, feito: 0, restam: 1, porJogo: 100, premio: 5000, ativo: true };
    expect(jogar({ ...nova(), patrocinio: p }, true).posJogo!.patrocinio).toMatchObject({ ok: true, premio: 5000 });
    expect(jogar({ ...nova(), patrocinio: p }, false).posJogo!.patrocinio).toMatchObject({ ok: false, premio: 0 });
  });
  it('conquistas: ids únicos, metas possíveis e primeira no primeiro gol', () => {
    expect(new Set(CONQUISTAS.map((q) => q.id)).size).toBe(CONQUISTAS.length);
    expect(new Set(CONQUISTAS.map((q) => q.nome)).size).toBe(CONQUISTAS.length);
    expect(nova().conquistas).toEqual([]);
    const c = jogar(nova(), true); expect(c.posJogo!.conquistas).toContain('gols1');
    expect(jogar(c, true).posJogo!.conquistas).not.toContain('gols1');
  });
  it('carreira de antes desta etapa entra com os números contados', () => {
    const v = JSON.parse(JSON.stringify({ ...nova(), temporada: { jogos: 11, gols: 12, assist: 3, notas: 80 }, treinou: true }));
    for (const k of ['semana', 'torcida', 'jejum', 'jogosMarcando', 'casa', 'casas', 'carro', 'carros', 'patrocinio', 'marcas', 'conquistas']) delete v[k];
    const c = K.carreiraValida(v)!;
    expect(c.conquistas).toEqual(expect.arrayContaining(['gols1', 'gols10', 'assist1', 'jogos10']));
    expect(jogar(c).rodada).toBe(1); expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
});

describe('partida justa', () => {
  const chute = (gol: boolean, quase = false) => ({ tipo: 'chute' as const, gol, destaques: [], quase });
  const zero = (): Partida => K.comecarPartida(nova()).partida!;
  const com = (...e: Parameters<typeof aplicarLance>[1][]) => e.reduce((p, x) => aplicarLance(p, x), zero());
  it('erro tira nota, mas não proíbe o 10 de quem decide', () => {
    const bom = com([chute(true)], [chute(true)], [{ tipo: 'passe', ok: true }]);
    expect(nota(com([chute(true)], [chute(true)], [{ tipo: 'passe', ok: false }]))).toBeLessThan(nota(bom));
    const show = [1, 2, 3, 4].reduce((p) => aplicarLance(p, [chute(true)]), zero());
    const comErro = aplicarLance(aplicarLance(aplicarLance(show, [{ tipo: 'passe', ok: true }, { tipo: 'companheiro', gol: true }]), [{ tipo: 'passe', ok: true }, { tipo: 'companheiro', gol: true }]), [{ tipo: 'passe', ok: false }]);
    expect(nota(comErro)).toBe(10);
    expect(craque(show)).toBe('eu');
    expect(craque(zero())).not.toBe('eu');
  });
  it('acertar segura o rival e errar abre contra-ataque', () => {
    const p = zero(), b = com([chute(true)], [{ tipo: 'passe', ok: true }]), r = com([{ tipo: 'passe', ok: false }]);
    expect(riscos(b).deles).toBeLessThan(riscos(p).deles); expect(riscos(b).nosso).toBeGreaterThan(riscos(p).nosso);
    expect(r.contra).toBe(true); expect(riscos(r).deles).toBeGreaterThan(riscos(p).deles);
    expect(['contra', 'golContra']).toContain(avancar(r).linhas.at(-1)!.tipo);
    expect(riscos({ ...p, posicao: 'avancado' }).deles).toBeGreaterThan(riscos({ ...p, posicao: 'recuado' }).deles);
  });
  it('nenhuma partida fica sem lances, nem jogando tudo errado', () => {
    for (let s = 0; s < 60; s++) {
      let p: Partida = { ...K.comecarPartida(nova(2, s)).partida!, postura: 'poupar', elenco: 0 };
      while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [chute(false)]); }
      expect(p.chances.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('entrosamento deixa o chute mais perto do gol', () => {
    let p = zero();
    while (p.aberta === null) p = avancar(p);
    p = { ...p, chances: [{ min: p.min, tipo: 'rolando', seed: 5, alivio: false }], aberta: 0 };
    expect(situacaoDaChance({ ...p, elenco: 100 }, 50).bola.z).toBeLessThan(situacaoDaChance({ ...p, elenco: 20 }, 50).bola.z);
  });
  it('só o capitão levanta o time, uma vez', () => {
    const p = zero();
    expect(gritar(p)).toBe(p);
    const g = gritar({ ...p, capitao: true });
    expect(g.momento).toBeGreaterThan(0); expect(gritar(g)).toBe(g);
  });
  it('clube novo recomeça a relação em 60 e tira a faixa', () => {
    const c = { ...nova(), elenco: 97, dez: true, capitao: true, jogosClube: 40, propostas: [{ clube: 'REM', salario: 900, validade: 9 }] };
    expect(K.aceitarProposta(c, 0)).toMatchObject({ elenco: 60, dez: false, capitao: false, jogosClube: 0 });
  });
  it('carreira salva antes do elenco continua valendo', () => {
    const v = JSON.parse(JSON.stringify({ ...jogar(nova()), pontos: 9 })) as Record<string, unknown>;
    for (const k of ['torcida', 'elenco', 'xp', 'jogosClube', 'dez', 'capitao', 'posicao']) delete v[k];
    const c = K.carreiraValida(v)!;
    expect(c).toMatchObject({ elenco: 60, xp: 0, jogosClube: 1, pontos: 9, posicao: 'meio' });
    expect(jogar(c).rodada).toBe(2);
  });
});

describe('sobra, capitão e chuteiras', () => {
  it('você só pega o rebote que dá tempo de alcançar', () => {
    let minhas = 0, colega = 0;
    for (let i = 0; i < 600; i++) {
      const s = { ...criarSituacao('rolando', i, 60), nivelTime: 55 }, r = simular(s, K.emCampo(nova()), { ...cmd(i % 2 ? 2 : -2, 0.8), forca: 0.7 });
      if (r.rebote) { minhas++; expect(Math.abs(r.rebote.x - s.bola.x * (r.rebote.z / s.bola.z))).toBeLessThan(4); expect(r.continua).toBeNull(); }
      if (r.continua) { colega++; expect(etapasDe(r, false).map((e) => e.tipo)).toEqual(['chute', 'sobra']); }
    }
    expect(minhas).toBeGreaterThan(3); expect(colega).toBeGreaterThan(3);
  });
  it('mandar correr facilita o lançamento', () => {
    const a = { ...K.emCampo(nova()), passe: 60 };
    let sem = 0, corre = 0;
    for (let i = 0; i < 300; i++) {
      const s = criarPasse('lancamento', i, 65, 50), c = mandarCorrer(s, 0, 0.1), q = companheiroEm(s.companheiros![0]!, 1.6), k = companheiroEm(c.companheiros![0]!, 1.1);
      if (simularPasse(s, a, cmd(q.x, q.z)).desfecho === 'recebido') sem++;
      if (simularPasse(c, a, cmd(k.x, k.z)).desfecho === 'recebido') corre++;
    }
    expect(corre).toBeGreaterThan(sem + 15);
  });
  it('impedimento vale na hora do toque, e só para quem recebe', () => {
    const a = { ...K.emCampo(nova()), passe: 95 };
    const s = { ...criarPasse('passe', 3, 45, 50), defensores: [{ tipo: 'zaga' as const, x: 12, z: 14, altura: 1.84, pulo: 9 }], bola: { x: 0, z: 25, vx: 0, vz: 0 },
      companheiros: [{ x: -3, z: 15, vx: 0, vz: -2, numero: 9 }, { x: 5, z: 18, vx: 0, vz: 0, numero: 7 }] };
    expect(linhaImpedimento(s)).toBe(14);
    const toca = (x: number, z: number, tempoJogo: number) => simularPasse(s, a, { ...cmd(x, z), tempoJogo }).desfecho;
    expect(toca(-3, 12.5, 0)).toBe('recebido');
    expect(toca(-3, 10, 1.5)).toBe('impedido');
    expect(toca(5, 18, 1.5)).toBe('recebido');
    // Atrás da bola não há impedimento, nem na cobrança de escanteio.
    expect(impedido({ ...s, bola: { ...s.bola, z: 11 } }, 0, 1.5)).toBe(false);
    expect(linhaImpedimento({ ...s, escanteio: true })).toBeNull();
  });
  it('todo passe começa em posição legal e dá tempo de pensar', () => {
    const tipos = [...PRATICAS.filter((p) => p.criar(1, 60).companheiros).map((p) => p.criar), ...TUTORIAL.filter((p) => p.criar(1).companheiros).map((p) => p.criar)];
    // 0,3 s de jogo são 1,2 s de relógio, em câmera lenta.
    for (const criar of tipos) for (let i = 0; i < 200; i++) { const s = criar(i, 60); s.companheiros!.forEach((_, k) => expect(impedido(s, k, 0.3)).toBe(false)); }
  });
  it('impedimento custa menos que perder a bola e não abre contra-ataque', () => {
    const p = K.comecarPartida(nova()).partida!, i = aplicarLance(p, [{ tipo: 'passe', ok: false, impedido: true }]), e = aplicarLance(p, [{ tipo: 'passe', ok: false }]);
    expect(i.contra).toBeFalsy(); expect(i.momento).toBeGreaterThan(e.momento); expect(nota(i)).toBeLessThan(nota(p) + 0.01);
  });
  it('chuteira neutra, de elite e lenda não tiram nada; cada uma tem sua especialidade e só a mais cara soma em tudo', () => {
    for (const q of CHUTEIRAS) if (q.faixa !== 'troca') expect(Object.values(q.bonus).every((v) => v > 0)).toBe(true);
    const l = CHUTEIRAS.filter((q) => q.faixa === 'lenda');
    const tudo = CHUTEIRAS.filter((q) => Object.keys(q.bonus).length === K.ATRIBUTOS.length); expect(tudo.map((q) => q.id)).toEqual(['eterna']);
    for (const k of K.ATRIBUTOS) expect(tudo[0]!.bonus[k]).toBe(10);
    for (const q of l) if (q !== tudo[0]) expect(Object.keys(q.bonus).length).toBeLessThanOrEqual(3);
    expect(new Set(l.map((q) => Object.keys(q.bonus).join())).size).toBeGreaterThanOrEqual(5);
    // Entre as lendas, pagar mais sempre soma mais: a mais cara do jogo é a melhor de todas.
    const soma = (q: (typeof l)[number]) => Object.values(q.bonus).reduce((a, b) => a + b, 0), ordem = [...l].sort((a, b) => a.preco - b.preco);
    ordem.slice(1).forEach((q, i) => expect(soma(q)).toBeGreaterThan(soma(ordem[i]!)));
    expect(ordem.at(-1)!.preco).toBe(Math.max(...CHUTEIRAS.map((q) => q.preco)));
    expect(new Set(CHUTEIRAS.map((q) => q.id)).size).toBe(CHUTEIRAS.length);
    for (const q of CHUTEIRAS) expect(Object.keys(MODELOS)).toContain(q.id);
  });
  it('toda situação da lista gera um lance dentro do campo', () => {
    for (const p of PRATICAS) for (let i = 0; i < 30; i++) {
      const s = p.criar(i, 60);
      expect(Math.abs(s.bola.x)).toBeLessThan(34); expect(s.bola.z).toBeGreaterThan(0); expect(s.defensores.length + (s.companheiros?.length ?? 0)).toBeLessThanOrEqual(6);
    }
  });
});

describe('passe e drible', () => {
  it('passe no companheiro livre chega mais que passe no zagueiro', () => {
    const a = { ...K.emCampo(nova()), passe: 70 };
    for (const tipo of ['passe', 'lancamento'] as const) {
      let bom = 0, ruim = 0;
      for (let i = 0; i < 200; i++) {
        const s = criarPasse(tipo, i, 50, 50), q = companheiroEm(s.companheiros![0]!, tipo === 'passe' ? 1.1 : 1.6), z = s.defensores[1]!;
        if (simularPasse(s, a, cmd(q.x, q.z)).desfecho === 'recebido') bom++;
        if (simularPasse(s, a, cmd(z.x, z.z)).desfecho === 'recebido') ruim++;
      }
      expect(bom).toBeGreaterThan(110); expect(ruim).toBeLessThan(60);
    }
  });
  it('o mesmo passe dá sempre o mesmo resultado', () => {
    const s = criarPasse('passe', 5, 50, 50), a = K.emCampo(nova()), q = companheiroEm(s.companheiros![0]!, 1);
    expect(simularPasse(s, a, cmd(q.x, q.z))).toEqual(simularPasse(s, a, cmd(q.x, q.z)));
    expect(etapasDe(simularPasse(s, a, cmd(q.x, q.z)), true)[0]!.tipo).toBe('passe');
  });
  it('depois do drible a bola fica mais perto do gol', () => {
    const s = criarDrible(3, 50);
    expect(depoisDoDrible(s, 1).bola.z).toBeLessThan(s.bola.z);
  });
});

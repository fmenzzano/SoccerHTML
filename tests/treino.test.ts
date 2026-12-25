import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import * as T from '../src/core/treino';
import * as V from '../src/core/vida';
import { garantidas } from '../src/core/conquistas';
import { aplicarLance, avancar, energiaNoFim, minutosPorLance, mudarPostura, novaPartida, type Partida, type Postura } from '../src/core/partida';
import { simular } from '../src/core/lance';

const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 7, acertos: 2 });
const treino = (c: K.Carreira, k: K.Atributo, acertos: number) => { c = T.comecarTreino(c, k); for (let i = 0; i < acertos; i++) c = T.acertarTreino(c, k, i); return c; };
const enchido = (a: K.Carreira, b: K.Carreira, k: K.Atributo) => (b.ficha[k] - a.ficha[k]) * T.barraDe(a.ficha[k]) + b.progresso[k] - a.progresso[k];

describe('treino por atributo', () => {
  it('nenhum acerto só cansa; cada acerto a mais rende mais', () => {
    const c = nova();
    for (const k of K.ATRIBUTOS) {
      const r = [0, 1, 2, 3].map((n) => enchido(c, treino(c, k, n), k));
      expect(r).toEqual([0, 25, 55, 100]);
      expect(treino(c, k, 0).energia).toBe(c.energia - T.TREINO.energia);
    }
    const d = treino(c, 'passe', 3); expect(d.ficha.passe).toBe(c.ficha.passe + 1); expect(d.ficha.drible).toBe(c.ficha.drible);
  });
  it('dá para treinar mais, pagando: o primeiro é grátis e cada um custa mais que o anterior', () => {
    let c: K.Carreira = { ...nova(), dinheiro: 100_000 }; const precos: number[] = [];
    for (const k of K.ATRIBUTOS) { if (T.travaTreino(c, k)) break; precos.push(T.precoTreino(c)); const d = T.comecarTreino(c, k); expect(d.dinheiro).toBe(c.dinheiro - precos.at(-1)!); expect(T.comecarTreino(d, k)).toBe(d); c = d; }
    expect(precos[0]).toBe(0); expect(precos.length).toBe(4); expect(precos).toEqual([...new Set(precos)].sort((a, b) => a - b));
    expect(V.livres(c)).toBe(V.VIDA.espacos);
    expect(T.travaTreino({ ...nova(), energia: 20 }, 'passe')).toBe('energia');
    expect(T.travaTreino({ ...T.comecarTreino(nova(), 'passe'), dinheiro: 0 }, 'drible')).toBe('dinheiro');
  });
  it('overall é a média e o caminho até o próximo bate com a conta', () => {
    const f = { ...nova().ficha };
    for (let i = 0; i < 40; i++) {
      const o = T.caminhoOverall(f); expect(o.hoje).toBe(K.media(f)); expect(o.faltam).toBeGreaterThan(0); expect(o.faltam).toBeLessThanOrEqual(7); expect(o.quanto).toBeGreaterThanOrEqual(0); expect(o.quanto).toBeLessThan(1);
      const g = { ...f, passe: f.passe + o.faltam }; expect(K.media(g)).toBe(o.hoje + 1); expect(K.media({ ...g, passe: g.passe - 1 })).toBe(o.hoje);
      f[K.ATRIBUTOS[i % 7]!]++;
    }
  });
  it('três lances por atributo, diferentes entre si e do treino seguinte', () => {
    const c = nova(), d = treino(c, 'passe', 0);
    for (const k of K.ATRIBUTOS) { const l = [0, 1, 2].map((i) => T.lanceTreino(c, k, i)); expect(new Set([...l, T.lanceTreino(d, k, 0)].map((s) => s.seed)).size).toBe(4); }
  });
  it('bomba e arrancada dão para fazer: nem de graça, nem impossível', () => {
    for (const k of ['forca', 'velocidade'] as const) {
      let gols = 0; const c = nova();
      for (let i = 0; i < 300; i++) { const s = T.lanceTreino({ ...c, marcas: { treinos: i } }, k, 0), lado = s.goleiro.x > 0 ? -1 : 1; if (simular(s, K.emCampo(c), { alvoX: lado * 2.7, alvoY: 1, forca: 0.8, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.35 }).gol) gols++; }
      console.log(k, gols / 3); expect(gols).toBeGreaterThan(60); expect(gols).toBeLessThan(260);
    }
  });
  it('save antigo ganha as barras, perde o treino velho da semana e segue válido', () => {
    const v = JSON.parse(JSON.stringify(nova())); delete v.progresso; v.xp = 51; v.semana = { feitas: ['treino', 'tecnico'], remedios: [] };
    const c = K.carreiraValida(v)!; expect(c.semana).toEqual({ feitas: ['tecnico'], remedios: [], treinos: [] }); expect(c.progresso).toEqual(T.progressoNovo()); expect(c.xp).toBe(51); expect(K.carreiraValida(c)).toEqual(c);
  });
});

describe('energia e dinheiro do jogo', () => {
  it('empenho muda a velocidade em que a energia cai, e a previsão acerta', () => {
    const fim = (postura: Postura) => {
      let p: Partida = { ...novaPartida({ seed: 3, mandante: true, forcaNossa: 50, forcaDeles: 50, peso: 'comum', energia: 100, torcida: 50, entra: 0, marcacao: 0, elenco: 60, dez: false, capitao: false, posicao: 'meio' }), postura };
      const previsto = energiaNoFim(p);
      while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: true }]); }
      expect(Math.abs(p.energia - previsto)).toBeLessThan(4); return 100 - p.energia;
    };
    const [a, b, c] = [fim('poupar'), fim('normal'), fim('tudo')]; expect(b).toBeGreaterThan(a! * 1.4); expect(c).toBeGreaterThan(b! * 1.35); expect(c).toBeLessThan(60);
  });
  it('extrato explica cada real, e os gols treinam a finalização', () => {
    let c = K.comecarPartida({ ...nova(), casa: 1, casas: [0, 1], patrocinio: { marca: 0, meta: 'gols', alvo: 1, feito: 0, restam: 3, porJogo: 50, premio: 900, ativo: true } });
    const p = { ...c.partida!, fim: true, min: 90, nos: 2, eu: { ...c.partida!.eu, gols: 2, assist: 1, chutes: 2 } }, d = K.encerrarPartida({ ...c, partida: p }), e = d.posJogo!.extrato!;
    expect(e.reduce((s, x) => s + x.valor, 0)).toBe(d.dinheiro - c.dinheiro); expect(d.posJogo!.saldo).toBe(d.dinheiro);
    expect(e.find((x) => x.tipo === 'gols')).toEqual({ tipo: 'gols', n: 2, cada: K.valeGol(c), valor: 2 * K.valeGol(c) }); expect(e.map((x) => x.tipo)).toEqual(['salario', 'gols', 'assist', 'patrocinio', 'meta', 'contas']);
    expect(enchido(c, d, 'finalizacao')).toBe(2 * T.CAMPO_TREINA.gol); expect(d.posJogo!.evoluiu!.map((x) => x.k)).toContain('finalizacao');
    // Fim de ano com título: o prêmio entra na mesma conta.
    c = { ...nova(), rodada: 18 }; c.clubes = c.clubes.map((x) => ({ ...x, j: 18, v: x.id === c.clube ? 18 : 0 })); const antes = c.dinheiro; c = K.comecarPartida(c);
    const f = K.encerrarPartida({ ...c, partida: { ...c.partida!, fim: true, min: 90, nos: 1 } }); expect(f.fimTemporada!.titulo).toBe(true);
    expect(f.posJogo!.extrato!.reduce((s, x) => s + x.valor, 0)).toBe(f.dinheiro - antes); expect(f.posJogo!.extrato!.map((x) => x.tipo)).toContain('titulo'); expect(f.posJogo!.extrato!.at(-1)).toEqual({ tipo: 'metas', valor: f.fimTemporada!.premioMetas });
  });
  it('quiz: quanto mais acerto, mais torcida; nenhum acerto tira um pouco', () => {
    const c = nova(), t = [0, 1, 2, 3].map((n) => V.responderQuiz(c, n).torcida); expect(t[0]).toBeLessThan(c.torcida); expect(t[1]).toBeGreaterThan(c.torcida); expect(t).toEqual([...t].sort((a, b) => a - b));
    expect(V.responderQuiz(c, 2).dinheiro).toBe(c.dinheiro + V.cacheEvento(c));
  });
});

describe('empenho, narração e aviso de conquista', () => {
  const comeca = (seed: number) => novaPartida({ seed, mandante: true, forcaNossa: 50, forcaDeles: 50, peso: 'comum', energia: 100, torcida: 50, entra: 0, marcacao: 0, elenco: 60, dez: false, capitao: false, posicao: 'meio' });
  const joga = (p: Partida, cada = (q: Partida) => q) => { while (!p.fim) { p = cada(avancar(p)); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: false, destaques: [], quase: true }]); } return p; };
  it('a partida tem uns cinco lances; poupar deixa em dois e dar tudo passa de seis', () => {
    const media = (q: Postura) => Array.from({ length: 200 }, (_, s) => joga(mudarPostura(comeca(s + 1), q)).chances.length).reduce((a, b) => a + b) / 200;
    const [a, b, c] = [media('poupar'), media('normal'), media('tudo')]; console.log(a, b, c); expect(a).toBeGreaterThan(1.8); expect(a).toBeLessThan(2.8); expect(b).toBeGreaterThan(4); expect(b).toBeLessThan(5.6); expect(c).toBeGreaterThan(b * 1.2);
    expect(minutosPorLance(mudarPostura(comeca(1), 'poupar'))).toBe(45);
  });
  it('trocar o empenho mexe no lance que já vinha, e ir e voltar não dá vantagem', () => {
    const p = { ...comeca(4), min: 20, prox: 40 }, q = mudarPostura(p, 'tudo'); expect(q.prox).toBeLessThan(36); expect(mudarPostura(p, 'poupar').prox).toBeGreaterThan(55);
    const v = mudarPostura(mudarPostura(q, 'poupar'), 'normal'); expect(v.prox).toBeCloseTo(40); expect(v.linhas.filter((l) => l.tipo === 'ritmo')).toHaveLength(1);
  });
  it('ataque narrado continua no minuto seguinte com o mesmo time, e frase não repete antes da hora', () => {
    let desfechos = 0;
    for (let s = 1; s < 80; s++) {
      const l = joga(comeca(s)).linhas; l.forEach((x, i) => { if (x.tipo === 'perigo' || x.tipo === 'defesa') { desfechos++; expect(l[i - 1]).toMatchObject({ tipo: 'ataque', quem: x.quem, min: x.min - 1 }); } });
      const at = l.filter((x) => x.tipo === 'ataque').slice(0, 7).map((x) => x.texto % 7); expect(new Set(at).size).toBe(at.length);
    }
    expect(desfechos).toBeGreaterThan(300);
  });
  it('conquista do jogo é avisada na hora e é a mesma que entra no fim', () => {
    const c = K.comecarPartida(nova()), com = (gols: number) => ({ ...c, partida: { ...c.partida!, eu: { ...c.partida!.eu, gols, chutes: gols } } });
    expect(garantidas(c)).toEqual([]); expect(garantidas(com(1))).toEqual(['gols1']); expect(garantidas(com(3))).toEqual(['gols1', 'triplo1']); expect(garantidas(com(4))).toEqual(['gols1', 'triplo1', 'num4']);
    const q = com(4), fim = K.encerrarPartida({ ...q, partida: { ...q.partida, fim: true, min: 90, nos: 4 } }); for (const id of garantidas(q)) expect(fim.posJogo!.conquistas).toContain(id);
  });
});

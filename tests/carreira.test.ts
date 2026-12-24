import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { criarDrible, depoisDoDrible } from '../src/core/drible';
import { RODADAS, classificar, rodada } from '../src/core/liga';
import { aplicarLance, avancar, etapasDe, type Partida } from '../src/core/partida';
import { companheiroEm, criarPasse, simularPasse } from '../src/core/passe';
import type { Comando } from '../src/core/tipos';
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
  it('cada par joga duas vezes, uma em cada casa, e ninguém joga duas na rodada', () => {
    const ids = 'abcdefghij'.split(''), visto = new Set<string>();
    for (let r = 0; r < RODADAS; r++) {
      const js = rodada(ids, r);
      expect(new Set(js.flat()).size).toBe(10);
      js.forEach((j) => visto.add(j.join()));
    }
    expect(visto.size).toBe(90);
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
    for (let i = 0; i < RODADAS; i++) {
      c = jogar(c);
      if (i < RODADAS - 1) expect(c.clubes.every((x) => x.j === i + 1)).toBe(true);
    }
    expect(c.ano).toBe(2); expect(c.idade).toBe(17); expect(c.historico).toHaveLength(1); expect(c.fimTemporada).not.toBeNull();
    for (const d of ['A', 'B', 'C'] as const) expect(classificar(c.clubes, d)).toHaveLength(10);
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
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

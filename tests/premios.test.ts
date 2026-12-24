import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import * as J from '../src/core/janela';
import { avisos, ver } from '../src/core/avisos';
import { aplicarLance, avancar } from '../src/core/partida';
import { artilharia, concorre, melhores, naLiga, valorPremio } from '../src/core/premios';

const nova = (seed = 11) => K.novaCarreira({ nome: 'Zé', pe: 'direito', estilo: 'matador', seed, acertos: 2 });
function jogar(c: K.Carreira, gol = true): K.Carreira {
  c = K.comecarPartida(c);
  let p = c.partida!;
  while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol, destaques: [], quase: false }]); }
  return K.encerrarPartida({ ...c, partida: p });
}
const ano = (c: K.Carreira, gol = true) => { const a = c.ano; for (let i = 0; i < 60 && c.ano === a; i++) c = jogar(c, gol); return c; };

describe('prêmios do campeonato', () => {
  it('quem faz tudo leva campeonato, artilharia e melhor jogador, e o extrato fecha', () => {
    const antes = nova(), c = ano(antes), f = c.fimTemporada!, h = c.historico[0]!;
    expect(f.premios!.map((x) => x.tipo)).toEqual(expect.arrayContaining(['artilheiro', 'melhor']));
    expect(f.premio).toBe(f.premios!.reduce((s, x) => s + x.valor, 0));
    expect(h.artilheiro && h.melhor).toBe(true); expect(c.marcas.artilharias).toBe(1);
    expect(c.conquistas).toContain('artilheiro1');
    const pagos = c.posJogo!.extrato!.filter((x) => ['titulo', 'artilheiro', 'melhor'].includes(x.tipo)).reduce((s, x) => s + x.valor, 0);
    expect(pagos).toBe(f.premio);
  });
  it('segundo e terceiro também recebem, sempre menos que o campeão', () => {
    const v = (t: Parameters<typeof valorPremio>[0]) => valorPremio(t, 'B', 'AVA');
    expect(v('campeao')).toBeGreaterThan(v('vice')); expect(v('vice')).toBeGreaterThan(v('terceiro')); expect(v('terceiro')).toBeGreaterThan(0);
  });
  it('gol de copa não conta na artilharia e a média é só do campeonato', () => {
    let c = nova(); for (let i = 0; i < 6; i++) c = jogar(c);
    const l = naLiga(c), eu = artilharia(c, K.meuClube(c).div).find((x) => x.eu)!;
    expect(l.jogos).toBe(c.rodada); expect(eu.v).toBe(c.temporada.gols - (c.temporada.fora ?? 0));
    expect(l.notas / l.jogos).toBeLessThanOrEqual(10);
  });
  it('sem metade das rodadas ninguém concorre a melhor', () => {
    const c = { ...nova(), rodada: 10, temporada: { jogos: 3, gols: 3, assist: 0, notas: 30, liga: { jogos: 3, notas: 30 } } };
    expect(concorre(c)).toBe(false); expect(melhores(c, 'B').some((x) => x.eu)).toBe(false);
  });
});

describe('janela de transferências', () => {
  const c = { ...ano(nova()), posJogo: null, fimTemporada: null };
  it('abre no fim do ano com mais propostas, e o save aceita', () => {
    expect(c.janela).not.toBeNull(); expect(c.propostas.length).toBeGreaterThan(2); expect(c.propostas.length).toBeLessThanOrEqual(J.JANELA.ofertas);
    expect(K.carreiraValida(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it('renovar troca o salário e encerra as propostas; assinar com outro muda de clube', () => {
    const r = J.renovar(c); expect(r.salario).toBe(c.janela!.renova); expect(r.salario).toBeGreaterThanOrEqual(c.salario); expect(r.propostas).toEqual([]);
    const s = J.assinarCom(c, 0); expect(s.clube).toBe(c.propostas[0]!.clube); expect(s.janela).toBeNull();
    const f = J.fecharJanela(c); expect(f.salario).toBe(c.salario); expect(f.clube).toBe(c.clube);
  });
  it('procurar gasta um pedido por clube, negociar só uma vez cada', () => {
    let d: K.Carreira = c;
    for (const k of c.clubes) d = J.procurar(d, k.id);
    expect(d.janela!.pedidos).toBe(0); expect(d.janela!.respostas).toHaveLength(3); expect(new Set(d.propostas.map((p) => p.clube)).size).toBe(d.propostas.length);
    const n = J.negociar(c, 0); expect(J.negociar(n.c, n.c.propostas.findIndex((p) => p.clube === c.propostas[0]!.clube)).c).toEqual(n.c);
    expect(J.pedirMais(J.pedirMais(c).c).deu).toBe('nao');
  });
  it('começar o próximo jogo fecha a janela', () => expect(K.comecarPartida(c).janela).toBeNull());
});

describe('avisos', () => {
  it('aumento avisa quando dá para pedir, some depois de visto e volta na vez seguinte', () => {
    let c = nova(); while (c.rodada < 6) c = jogar(c);
    const tem = (x: K.Carreira) => avisos(x).some((a) => a.id === 'aumento');
    expect(tem(c)).toBe(true);
    const v = ver(c, 'jornada', 'contrato'); expect(tem(v)).toBe(false);
    expect(tem({ ...v, proxAumento: 6, ano: 2 })).toBe(true);
  });
  it('proposta fica até ser respondida', () => {
    const c = { ...nova(), propostas: [{ clube: 'SAN', salario: 900, validade: 9 }] };
    expect(avisos(ver(c, 'jornada')).some((a) => a.id === 'proposta')).toBe(true);
  });
});

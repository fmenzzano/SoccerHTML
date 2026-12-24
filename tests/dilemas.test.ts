import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import { dilemaDe, escolher, fecharDilema, saidaDe, talvezDilema } from '../src/core/dilemas';
import { avancar, type Partida } from '../src/core/partida';
import { DILEMAS } from '../src/data/dilemas';

const base = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), marcas: { jogos: 4 }, dinheiro: 90000, moral: 60, elenco: 60, torcida: 50, energia: 70 };
const semVoce = (c0: K.Carreira) => {
  const c = K.comecarPartida(c0); let p = c.partida!, n = 0;
  while (!p.fim) { p = avancar(p); expect(p.aberta).toBeNull(); if (++n > 200) throw new Error('não acaba'); }
  return { p, c: K.encerrarPartida({ ...c, partida: p }) };
};

describe('dilemas', () => {
  it('todo dilema tem escolha de verdade e consequência dentro dos limites', () => {
    expect(new Set(DILEMAS.map((d) => d.id)).size).toBe(DILEMAS.length);
    for (const d of DILEMAS) {
      expect(d.opcoes.length, d.id).toBeGreaterThan(1);
      d.opcoes.forEach((_, i) => { for (let s = 0; s < 12; s++) {
        const c = escolher({ ...base, seed: s, energia: 6, dilema: { id: d.id } }, i);
        expect(saidaDe(c.dilema!)).not.toBeNull();
        for (const k of ['energia', 'moral', 'elenco', 'torcida', 'fama'] as const) { expect(c[k]).toBeGreaterThanOrEqual(0); expect(c[k]).toBeLessThanOrEqual(100); }
        expect(c.dinheiro).toBeGreaterThanOrEqual(0);
        // Escolher de novo não muda nada: fechar a página não dá segunda chance.
        expect(escolher(c, 0)).toBe(c);
        expect(escolher({ ...base, seed: s, energia: 6, dilema: { id: d.id } }, i)).toEqual(c);
        expect(fecharDilema(c).dilema).toBeNull();
      } });
    }
  });
  it('a mesma escolha pode dar certo ou errado', () => {
    const saidas = new Set(Array.from({ length: 60 }, (_, seed) => escolher({ ...base, seed, dilema: { id: 'balada' } }, 0).dilema!.saida));
    expect(saidas.size).toBe(3);
  });
  it('aparece de vez em quando, sem repetir logo, e respeita a idade', () => {
    let c: K.Carreira = base, n = 0; const vistos: string[] = [];
    for (let jogos = 2; jogos < 602; jogos++) { c = talvezDilema({ ...c, marcas: { jogos } }); if (c.dilema) { n++; vistos.push(c.dilema.id); expect(dilemaDe(c.dilema.id)!.se?.idade ?? 0).toBeLessThanOrEqual(c.idade); c = { ...c, dilema: null }; } }
    expect(n / 600).toBeGreaterThan(0.18); expect(n / 600).toBeLessThan(0.32);
    vistos.forEach((v, i) => expect(vistos.slice(Math.max(0, i - 9), i)).not.toContain(v));
  });
  it('machucado: o time joga sem você, nada seu muda e depois você volta', () => {
    const c0 = { ...base, desfalque: { motivo: 'lesao' as const, jogos: 2 } }, a = semVoce(c0);
    expect(a.p.linhas[1]!.tipo).toBe('lesao'); expect(a.p.eu.gols).toBe(0);
    expect(a.c.temporada.jogos).toBe(0); expect(a.c.rodada).toBe(1); expect(a.c.marcas.jogos).toBe(4);
    expect([a.c.moral, a.c.elenco, a.c.xp]).toEqual([c0.moral, c0.elenco, c0.xp]);
    expect(a.c.posJogo!.ausente).toBe('lesao'); expect(a.c.energia).toBeGreaterThan(c0.energia);
    expect(a.c.desfalque).toEqual({ motivo: 'lesao', jogos: 1 }); expect(semVoce(a.c).c.desfalque).toBeNull();
  });
  it('fora, a disputa de pênaltis corre sem a sua cobrança', () => {
    for (let s = 0; s < 40; s++) { const c = K.comecarPartida({ ...base, seed: s, desfalque: { motivo: 'suspenso', jogos: 1 } }); let p: Partida = { ...c.partida!, mata: true }, n = 0; while (!p.fim && n++ < 250) { p = avancar(p); expect(p.aberta).toBeNull(); } expect(p.fim).toBe(true); }
  });
  it('dilema que não existe mais some, a carreira fica', () => {
    const c = K.carreiraValida(JSON.parse(JSON.stringify({ ...base, dilema: { id: 'nada' }, desfalque: { motivo: 'x', jogos: 99 } })))!;
    expect(c.dilema).toBeNull(); expect(c.desfalque).toBeNull();
    expect(K.carreiraValida(JSON.parse(JSON.stringify({ ...base, dilema: { id: 'balada', opcao: 0, saida: 9 } })))!.dilema).toBeNull();
  });
});

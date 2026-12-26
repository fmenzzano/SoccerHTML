import { describe, expect, it } from 'vitest';
import * as K from '../src/core/carreira';
import * as P from '../src/core/patrimonio';
import * as V from '../src/core/vida';
import { LUXOS, type Luxo } from '../src/data/aparencia';
import { CARROS, CASAS, NEGOCIOS } from '../src/data/vida';

const base = (): K.Carreira => ({ ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), idade: 20, dinheiro: 3_000_000, energia: 80 });
const jogo = (c0: K.Carreira) => { const c = K.comecarPartida(c0); return K.encerrarPartida({ ...c, partida: { ...c.partida!, fim: true, min: 90, nos: 1 } }); };

describe('patrimônio', () => {
  it('as quatro primeiras casas e carros não mudam de lugar: os saves guardam a posição', () => {
    expect(CASAS.slice(0, 4).map((q) => q.nome)).toEqual(['Pensão da Dona Lurdes', 'Casa simples', 'Apartamento', 'Cobertura']);
    expect(CARROS.slice(0, 4).map((q) => q.nome)).toEqual(['Ônibus de linha', 'Popular usado', 'Sedã', 'Esportivo']);
  });
  it('mais caro é sempre melhor para descansar', () => {
    const l = [...CASAS].sort((a, b) => a.preco - b.preco);
    l.slice(1).forEach((q, i) => expect(q.recupera).toBeGreaterThan(l[i]!.recupera));
  });
  it('negócio paga quase sempre, vende com desconto e respeita o limite', () => {
    let c = base(); for (let i = 0; i < 5; i++) c = P.comprarNegocio(c, 'quitinete');
    expect(P.quantos(c, 'quitinete')).toBe(3); expect(c.dinheiro).toBe(3_000_000 - 60_000);
    let pagou = 0; const n = 400;
    for (let s = 0; s < n; s++) pagou += P.renderPatrimonio({ ...structuredClone(c) }, s).aluguel;
    expect(pagou / n / (3 * 190)).toBeGreaterThan(0.87); expect(pagou / n / (3 * 190)).toBeLessThan(0.96);
    expect(P.venderNegocio(c, 'quitinete').dinheiro - c.dinheiro).toBe(18_000);
    expect(P.venderNegocio(base(), 'predio')).toEqual(base());
  });
  it('nenhum negócio se paga antes de cem jogos', () => { for (const q of NEGOCIOS) expect(q.preco / q.rende).toBeGreaterThan(99); });
  it('casa que ficou vazia vira aluguel no extrato', () => {
    let c = V.comprarBem(base(), 'casa', 2); c = V.comprarBem(c, 'casa', 3);
    const vals = Array.from({ length: 12 }, (_, seed) => jogo({ ...c, seed }).posJogo!.extrato!.find((x) => x.tipo === 'aluguel')?.valor ?? 0);
    expect(new Set(vals)).toEqual(new Set([300, ...(vals.includes(0) ? [0] : [])])); expect(vals).toContain(300);
  });
  it('poupança nunca cai, bolsa balança, e resgatar devolve tudo', () => {
    let c = P.aplicar(P.aplicar(base(), 'poupanca', 100_000), 'bolsa', 100_000); const bolsa: number[] = [];
    expect(c.dinheiro).toBe(2_800_000); expect(P.aplicar(base(), 'fundo', 5000)).toEqual(base());
    for (let s = 0; s < 200; s++) { const d = structuredClone(c); P.renderPatrimonio(d, s); expect(d.patrimonio.aplicado.poupanca).toBe(100_150); bolsa.push(d.patrimonio.ultimo.bolsa); }
    expect(Math.min(...bolsa)).toBeLessThan(-5000); expect(Math.max(...bolsa)).toBeGreaterThan(5000);
    c = P.aplicar(c, 'bolsa', -c.patrimonio.aplicado.bolsa); expect(c.dinheiro).toBe(2_900_000); expect(P.aplicar(c, 'bolsa', -1)).toBe(c);
  });
  it('veraneio soma no espaço livre, equipe custa e some quando falta dinheiro', () => {
    const c = { ...P.comprarVeraneio(base(), 1), energia: 40 };
    expect(V.energiaNoJogo(c, true)).toBe(40 + 2 * (V.VIDA.descanso + 5));
    const d = P.alternarEquipe(base(), 'nutri'); expect(V.custoSemana(d) - V.custoSemana(base())).toBe(P.custoDe(d, 'nutri'));
    const q = { ...d, dinheiro: 0, salario: 0, casa: 3, casas: [0, 3] }; expect(V.virarSemana(q, 50).atrasou).toBe(true); expect(q.patrimonio.equipe).toEqual([]);
  });
  it('estilo de vida cresce com o que se usa e ajuda a conhecer alguém', () => {
    const a = base(), b = V.comprarBem(V.comprarBem({ ...a, dinheiro: 9e6 }, 'casa', 7), 'carro', 9);
    expect(P.estiloDeVida(a)).toBe(0); expect(P.estiloDeVida(b)).toBeGreaterThan(50); expect(P.chanceDeConhecer(b)).toBeGreaterThan(P.chanceDeConhecer(a) + 0.2);
  });
  it('quem comprou tudo chega a 100 sem vestir os acessórios', () => {
    const tudo = { ...base(), casa: 7, casas: [0, 7], carro: 9, carros: [0, 9], usa: Object.keys(LUXOS) as Luxo[], luxos: Object.keys(LUXOS) as Luxo[], patrimonio: { ...P.patrimonioNovo(), veraneios: [0, 1, 2] } };
    expect(P.estiloDeVida(tudo)).toBeLessThan(100);
    expect(P.estiloDeVida({ ...tudo, acessorios: ['faixa', 'brilhante', 'munhequeira'] })).toBe(100);
  });
  it('dá para mudar o nome do par, menos para vazio', () => {
    const c = { ...base(), namoro: { quem: 'namorada' as const, nome: 'Bia', afeto: 50, jogos: 3 } };
    expect(P.nomePar(c, '  Ana   Clara ').namoro!.nome).toBe('Ana Clara'); expect(P.nomePar(c, ' ')).toBe(c); expect(P.nomePar(base(), 'Ana').namoro).toBeNull();
  });
  it('namoro: só adulto, esfria sem encontro, casa quando dá certo e pode acabar', () => {
    expect(P.sair({ ...base(), idade: 17 }, 'namorada').namoro).toBeNull();
    let c = Array.from({ length: 30 }, (_, seed) => P.sair({ ...base(), seed }, 'namorada')).find((x) => x.namoro)!;
    expect(c.aparencia.companhia).toBe('namorada'); expect(c.semana.feitas).toEqual(['sair']); expect(P.sair(c, 'namorada')).toBe(c);
    c = jogo(c); expect(c.namoro!.afeto).toBe(45); c = jogo(c); expect(c.namoro!.afeto).toBe(40);
    const noiva = { ...c, namoro: { ...c.namoro!, afeto: 95, jogos: 20 } }; expect(P.casar(c)).toBe(c); expect(P.casar(noiva).namoro!.casados).toBe(true); expect(P.casar(noiva).dinheiro).toBeLessThan(noiva.dinheiro);
    const fria = jogo({ ...c, namoro: { ...c.namoro!, afeto: 3 } }); expect(fria.namoro).toBeNull(); expect(fria.aparencia.companhia).toBe('ninguem'); expect(fria.posJogo!.foi).toBe(c.namoro!.nome);
  });
  it('save antigo ganha patrimônio vazio e quem tinha companhia continua acompanhado', () => {
    const { patrimonio: _, namoro: __, ...velho } = { ...base(), aparencia: { ...base().aparencia, companhia: 'namorado' as const } }; void _; void __;
    const c = K.carreiraValida(JSON.parse(JSON.stringify(velho)))!;
    expect(c.patrimonio).toEqual(P.patrimonioNovo()); expect(c.namoro).toMatchObject({ quem: 'namorado', afeto: P.NAMORO.bem });
    expect(P.patrimonioValido({ veraneios: [1, 1, 9], negocios: { quitinete: 99, x: 3 }, aplicado: { bolsa: -5, fundo: 'x' }, equipe: ['nutri', 'zé'] })).toMatchObject({ veraneios: [1], negocios: { quitinete: 3 }, aplicado: { bolsa: 0, fundo: 0 }, equipe: ['nutri'] });
  });
});

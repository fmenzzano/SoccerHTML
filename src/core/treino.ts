/** Evolução por atributo: cada um tem a sua barra, enchida por treino e pelo que você faz em campo. */
import { conferir, somar } from './conquistas';
import { criarSituacao } from './cenarios';
import { criarDrible, criarPenalti } from './drible';
import { criarPasse } from './passe';
import { ATRIBUTOS, custoPonto, media, meuClube, type Atributo, type Carreira, type Ficha } from './carreira';
import { paisDe } from '../data/europa';
import { temNaEquipe } from './patrimonio';
import { Rng, derivar } from './rng';
import type { Numeros } from './partida';
import type { Resultado, Situacao } from './tipos';

export type Progresso = Record<Atributo, number>;
export const progressoNovo = (): Progresso => ({ finalizacao: 0, forca: 0, efeito: 0, passe: 0, drible: 0, velocidade: 0, mentalidade: 0 });
export const TETO = 95;
/** Quanto enche a barra inteira de um atributo: os altos pedem mais. */
export const barraDe = (v: number) => 100 * custoPonto(v);

export const TREINO = {
  tentativas: 3,
  energia: 15,
  /** O que cada acerto soma: um rende pouco, três enchem a barra de quem está começando. */
  acerto: [25, 30, 45],
  /** O primeiro da semana é do clube; os outros são com treinador particular. */
  preco: [0, 0.4, 0.8, 1.3, 1.9, 2.6, 3.4],
  piso: [0, 150, 300, 500, 750, 1000, 1300],
};
/** Em campo, por ação. */
export const CAMPO_TREINA = { gol: 17, golForca: 8, falta: 38, penalti: 26, passe: 14, assist: 10, drible: 19, arranque: 10, correu: 6, frio: 10 };

/** Quanto o clube ensina: companheiro bom puxa você, e na elite da Europa o treino é outro. 1 é o normal. */
export function escolaDe(forca: number, id: string, div: string): number {
  return 1 + Math.max(0, Math.min(ESCOLA.teto, (forca - ESCOLA.piso) * ESCOLA.porForca)) + (paisDe(id) !== 'BR' && div === 'A' ? ESCOLA.europa : 0);
}
export const ESCOLA = { piso: 74, porForca: 0.018, teto: 0.3, europa: 0.2 };
export const escola = (c: Carreira) => { const k = meuClube(c); return escolaDe(k.forca, k.id, k.div); };

/** Soma na barra e sobe o atributo quando ela enche. */
export function encher(c: Carreira, k: Atributo, quanto: number): number {
  let subiu = 0;
  c.progresso = { ...c.progresso, [k]: c.progresso[k] + quanto };
  while (c.ficha[k] < TETO && c.progresso[k] >= barraDe(c.ficha[k])) {
    c.progresso[k] -= barraDe(c.ficha[k]);
    c.ficha = { ...c.ficha, [k]: c.ficha[k] + 1 };
    subiu++;
  }
  if (c.ficha[k] >= TETO) c.progresso[k] = 0;
  return subiu;
}

export const precoTreino = (c: Carreira) => { const n = Math.min(c.semana.treinos.length, TREINO.preco.length - 1); return n ? Math.max(TREINO.piso[n]!, Math.round((c.salario * TREINO.preco[n]!) / 10) * 10) : 0; };
export type Trava = 'feito' | 'energia' | 'dinheiro' | null;
export const travaTreino = (c: Carreira, k: Atributo): Trava => (c.semana.treinos.includes(k) ? 'feito' : c.energia < TREINO.energia + 10 ? 'energia' : c.dinheiro < precoTreino(c) ? 'dinheiro' : null);

/** Cobra antes de começar: sair no meio não devolve nada. */
export function comecarTreino(c0: Carreira, k: Atributo): Carreira {
  if (travaTreino(c0, k)) return c0;
  const c: Carreira = { ...c0, dinheiro: c0.dinheiro - precoTreino(c0), energia: c0.energia - TREINO.energia, marcas: { ...c0.marcas }, semana: { ...c0.semana, treinos: [...c0.semana.treinos, k] } };
  somar(c, 'treinos');
  return conferir(c);
}
/** `n`: qual acerto do treino é este, a partir de 0. */
export function acertarTreino(c0: Carreira, k: Atributo, n: number): Carreira {
  const c = { ...c0 };
  encher(c, k, (TREINO.acerto[n] ?? 0) * (temNaEquipe(c, 'personal') ? 1.25 : 1) * escola(c));
  return conferir(c);
}

/** O lance de cada treino. O goleiro acompanha o seu nível, para nunca ficar fácil nem impossível. */
export function lanceTreino(c: Carreira, k: Atributo, i: number): Situacao {
  const seed = derivar(c.seed, 30000 + (c.marcas.treinos ?? 0) * 10 + i), n = Math.max(25, Math.min(80, Math.round(c.ficha[k] - 6))), r = new Rng(derivar(seed, 8));
  switch (k) {
    case 'finalizacao': return criarSituacao('rolando', seed, n);
    case 'forca': { const s = criarSituacao('parada', seed, n, 'normal'), z = r.entre(18, 20.5); return { ...s, bola: { ...s.bola, z } }; }
    case 'efeito': return criarSituacao('falta', seed, n);
    case 'passe': return criarPasse(i === 1 ? 'lancamento' : 'passe', seed, n, 55);
    case 'drible': return criarDrible(seed, n);
    case 'velocidade': { // Arrancada: a bola corre na frente e o marcador vem logo atrás.
      const x = r.entre(-3, 3), l = r.sinal();
      return { tipo: 'rolando', seed, bola: { x, z: r.entre(17, 19), vx: 0.4 * l, vz: -3.4 }, goleiro: { nivel: n, x: x * 0.2, z: 1 }, defensores: [{ tipo: 'marcador', x: x + l * 2.6, z: 23.5, altura: 1.84, pulo: 9 }], vento: 0, temAnel: true };
    }
    case 'mentalidade': return criarPenalti(seed, n + 8);
  }
}
/** No drible vale passar pelo marcador; nos outros, o gol ou o passe certo. */
export const acertou = (k: Atributo, r: Resultado) => (k === 'passe' ? r.gol || r.desfecho === 'recebido' : r.gol);

export interface Evoluiu { k: Atributo; /** Barra antes e depois, de 0 a 1. */ de: number; para: number; subiu: number }
/** O jogo também treina: cada ação enche a barra do atributo que ela usa. */
export function aprenderEmCampo(c: Carreira, e: Numeros, minutos: number, n: number): Evoluiu[] {
  const q = CAMPO_TREINA, k0 = escola(c), ganho: Partial<Progresso> = {
    finalizacao: e.gols * q.gol, forca: (e.gols - e.faltas - e.penaltis) * q.golForca, efeito: e.faltas * q.falta, passe: e.passesCertos * q.passe + e.assist * q.assist,
    drible: e.driblesCertos * q.drible, velocidade: e.driblesCertos * q.arranque + (minutos * q.correu) / 90, mentalidade: e.penaltis * q.penalti + (n >= 7.5 ? q.frio : 0),
  };
  return ATRIBUTOS.filter((k) => (ganho[k] ?? 0) >= 1 && c.ficha[k] < TETO).map((k) => {
    const de = c.progresso[k] / barraDe(c.ficha[k]), subiu = encher(c, k, ganho[k]! * k0);
    return { k, de, para: c.progresso[k] / barraDe(c.ficha[k]), subiu };
  });
}

/** Temporada grande vira futebol: de 0 a 3 pontos em cada atributo. Conta a nota, os prêmios e onde você jogou. */
export function saltoDoAno(c: Carreira, h: { jogos: number; media: number; div: string; artilheiro?: boolean; melhor?: boolean; mundo?: number }): number {
  if (h.jogos < 10) return 0;
  const bruto = Math.max(0, Math.min(1.5, (h.media - 6.8) * 1.4)) + (h.artilheiro ? 0.4 : 0) + (h.melhor ? 0.4 : 0) + (h.mundo ? (h.mundo <= 3 ? 0.8 : 0.5) : 0);
  const idade = c.idade <= 24 ? 1.15 : c.idade <= 29 ? 0.9 : 0.4, alto = media(c.ficha) >= 88 ? 0.35 : media(c.ficha) >= 82 ? 0.65 : 1;
  return Math.max(0, Math.min(3, Math.round(bruto * escola(c) * idade * alto * (h.div === 'A' ? 1 : h.div === 'B' ? 0.7 : 0.5))));
}
/** Overall é a média dos sete atributos. `quanto`: de 0 a 1, o caminho até o próximo. */
export function caminhoOverall(ficha: Ficha): { hoje: number; quanto: number; faltam: number } {
  const soma = ATRIBUTOS.reduce((s, k) => s + ficha[k], 0), n = ATRIBUTOS.length, hoje = media(ficha), alvo = Math.ceil((hoje + 0.5) * n), piso = Math.ceil((hoje - 0.5) * n);
  return { hoje, quanto: Math.max(0, Math.min(1, (soma - piso) / (alvo - piso))), faltam: alvo - soma };
}

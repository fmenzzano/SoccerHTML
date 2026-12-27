import { decidida, placarPenaltis, vezDe, type Disputa } from './partida';
import { derivar } from './rng';
import { TATICAS, type Fim, type Tatica } from './amistoso';
import { simular } from './lance';
import type { Atributos, Comando, Situacao } from './tipos';
import { T } from '../config/tuning';

/** Pênaltis entre dois celulares. Cada lado publica só o que fez; o resto se calcula com os dois lados. */
export interface Feito { /** Jogo da sala, a partir de 1. Zero: ainda não começou. */ jogo: number; /** Gol ou não, na ordem das minhas cobranças. */ chutes: boolean[]; /** Amistoso: como acabou cada lance meu e a tática de cada tempo. */ lances: Fim[]; taticas: Tatica[] }
export const NADA: Feito = { jogo: 0, chutes: [], lances: [], taticas: [] };

/** Visto por quem chuta: 0 a 2 embaixo, 3 a 5 no alto, da esquerda para a direita. */
export const CANTOS = [0, 1, 2, 3, 4, 5].map((i) => ({ x: ((i % 3) - 1) * T.duelo.cantoX, y: i < 3 ? T.duelo.baixo : T.duelo.alto }));
export const cantoValido = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 6;

const N = T.duelo.atributo;
/** A mesma habilidade para os dois: decide o dedo. */
export const ATLETA_DUELO: Atributos = { finalizacao: N, forca: N, efeito: N, mentalidade: N };

/** Quem criou a sala bate primeiro nos jogos ímpares; na revanche troca. */
export const comecaDono = (jogo: number) => jogo % 2 === 1;

export interface Vez { /** Ordem da cobrança, a partir de 0. */ i: number; bato: boolean; /** Qual das cobranças de quem bate. */ n: number }
/** O lado de lá só conta se já estiver no mesmo jogo. */
export function disputaDe(eu: Feito, ele: Feito, dono: boolean): Disputa {
  return { comeca: dono === comecaDono(eu.jogo) ? 'nos' : 'eles', nos: eu.chutes, eles: ele.jogo === eu.jogo ? ele.chutes : [] };
}
/** A disputa como estava depois de `n` cobranças. */
export function ateAqui(d: Disputa, n: number): Disputa {
  const a = Math.ceil(n / 2), b = Math.floor(n / 2);
  return d.comeca === 'nos' ? { ...d, nos: d.nos.slice(0, a), eles: d.eles.slice(0, b) } : { ...d, eles: d.eles.slice(0, a), nos: d.nos.slice(0, b) };
}
export const feitas = (d: Disputa) => d.nos.length + d.eles.length;
/** A próxima cobrança, ou null se a disputa já tem dono. */
export function vez(d: Disputa): Vez | null {
  if (decidida(d)) return null;
  const q = vezDe(d);
  return { i: feitas(d), bato: q === 'nos', n: d[q].length };
}
export const venci = (d: Disputa) => { const [a, b] = placarPenaltis(d); return a > b; };

/** O lance da cobrança. A sala e a ordem dão a seed. */
export function cobranca(seed: number, jogo: number, i: number, canto: number): Situacao {
  return { tipo: 'penalti', seed: derivar(seed, jogo * 100 + i), bola: { x: 0, z: 11, vx: 0, vz: 0 }, goleiro: { nivel: T.duelo.goleiro, x: 0, z: 0.15 }, defensores: [], vento: 0, temAnel: false, palpite: { ...(CANTOS[canto] ?? CANTOS[1]!), impulso: T.duelo.impulso, plantado: canto % 3 === 1 } };
}

/** Código da sala: sem letras que se confundem. */
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
export const codigo = (sorteio: ArrayLike<number>) => Array.from(sorteio, (n) => LETRAS[n % LETRAS.length]).join('');
/** A primeira letra diz o modo: quem abre o link já sabe o que vai jogar. */
export type Modo = 'amistoso' | 'penaltis';
export const novaSala = (modo: Modo, sorteio: ArrayLike<number>) => modo[0]! + codigo(sorteio).slice(1);
export const modoDaSala = (s: string): Modo => (s[0] === 'a' ? 'amistoso' : 'penaltis');
export const salaValida = (s: string | null): s is string => !!s && /^[a-z0-9]{8}$/.test(s);
export const seedDaSala = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

// ---------- Recados entre os dois celulares ----------

/** Mudou o formato ou uma regra que os dois calculam? Suba o número: versões diferentes não jogam juntas. */
export const VERSAO = 2;
export interface Escolha { jogo: number; i: number; canto: number }
export interface Lance extends Escolha { comando: Comando; gol: boolean }
/** Cada celular manda sempre o estado inteiro, e repete: recado perdido não trava o jogo. */
export interface Aviso {
  v: number; pessoa: string; aba: string; nome: string; clube: string;
  /** Com quem estou jogando. */ par: string | null;
  /** Último jogo que aceitei começar. */ pronto: number;
  feito: Feito;
  /** O que sei do outro: devolve o jogo a quem recarregou a página. */ voce: Feito;
  canto: Escolha | null; lance: Lance | null; saiu: boolean;
}

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const texto = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '');
export const NOME_MAX = 16;
export const apelido = (x: unknown) => texto(x, NOME_MAX);
const inteiro = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
function lerFeito(x: unknown): Feito {
  const f = x as Partial<Feito> | null;
  return f && inteiro(f.jogo, 9999) && Array.isArray(f.chutes) && f.chutes.length < 100 && f.chutes.every((c) => typeof c === 'boolean') && Array.isArray(f.lances) && f.lances.length < 20 && f.lances.every((l) => inteiro(l, 3)) && Array.isArray(f.taticas) && f.taticas.length < 3 && f.taticas.every((t) => TATICAS.includes(t))
    ? { jogo: f.jogo, chutes: f.chutes, lances: f.lances, taticas: f.taticas } : NADA;
}
function lerEscolha(x: unknown): Escolha | null {
  const e = x as Partial<Escolha> | null;
  return e && inteiro(e.jogo, 9999) && inteiro(e.i, 200) && cantoValido(e.canto) ? { jogo: e.jogo, i: e.i, canto: e.canto } : null;
}
function lerLance(x: unknown): Lance | null {
  const e = lerEscolha(x), l = x as Lance, c = l?.comando;
  if (!e || !c || typeof l.gol !== 'boolean' || ![c.alvoX, c.alvoY, c.forca, c.efeito].every(num)) return null;
  const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  return { ...e, gol: l.gol, comando: { ...PARADO, alvoX: lim(c.alvoX, -40, 40), alvoY: lim(c.alvoY, 0, 40), forca: lim(c.forca, 0, 1), efeito: lim(c.efeito, -1, 1), cavadinha: c.cavadinha === true } };
}
/** O que vem da rede não é de confiança: o que não se reconhece é descartado. */
export function lerAviso(x: unknown): Aviso | null {
  const a = x as Partial<Aviso> | null;
  if (!a || typeof a !== 'object' || !num(a.v)) return null;
  const pessoa = texto(a.pessoa, 40), aba = texto(a.aba, 40);
  if (!pessoa || !aba) return null;
  return { v: a.v, pessoa, aba, nome: apelido(a.nome) || 'Sem nome', clube: texto(a.clube, 12), par: texto(a.par, 40) || null, pronto: inteiro(a.pronto, 9999) ? a.pronto : 0, feito: lerFeito(a.feito), voce: lerFeito(a.voce), canto: lerEscolha(a.canto), lance: lerLance(a.lance), saiu: a.saiu === true };
}

/** Nada volta no tempo: recado atrasado, ou de quem recarregou a página, não apaga cobrança. */
const andou = (f: Feito) => f.chutes.length + f.lances.length + f.taticas.length;
export const maisNovo = (a: Feito, b: Feito): Feito => (b.jogo > a.jogo || (b.jogo === a.jogo && andou(b) > andou(a)) ? b : a);

/** Passou do tempo sem chutar: sai uma bola fraca no meio. */
const PARADO: Comando = { alvoX: 0, alvoY: 0.5, forca: 0, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0 };
export const chuteNoSusto = (): Comando => ({ ...PARADO, forca: 0.15 });
export const bater = (s: Situacao, c: Comando) => simular(s, ATLETA_DUELO, c).gol;
/** Quem bateu decide o resultado. Se este aparelho arredondar diferente, acha o chute vizinho que termina igual. */
export function repetir(s: Situacao, c: Comando, gol: boolean): Comando {
  for (let i = 0; i < 160; i++) {
    const r = 0.012 * i, k = { ...c, alvoX: c.alvoX + Math.cos(i * 2.4) * r, alvoY: Math.max(0.1, c.alvoY + Math.sin(i * 2.4) * r) };
    if (bater(s, k) === gol) return k;
  }
  // Não achou por perto: um chute que com certeza termina assim.
  const longe = (s.palpite?.x ?? 0) > 0 ? -1 : 1;
  return gol ? { ...PARADO, alvoX: longe * 2.5, alvoY: 1, forca: 0.8 } : { ...PARADO, alvoX: longe * 6, alvoY: 1, forca: 0.6 };
}

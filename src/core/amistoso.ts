import { T } from '../config/tuning';
import { novaPartida, situacaoDaChance, type Linha, type Partida, type Posicao, type TipoChance, type TipoLinha } from './partida';
import { Rng, derivar } from './rng';
import type { Atributos, Etapa, Situacao } from './tipos';

/** Partida online entre dois celulares. Seed e táticas dão o mesmo roteiro nos dois; cada um só publica o que fez nos próprios lances. */
export type Tatica = 'defesa' | 'meio' | 'ataque';
export const TATICAS: Tatica[] = ['defesa', 'meio', 'ataque'];
/** Lado 0 é quem `primeiro()` apontar; os dois celulares concordam. */
export type Lado = 0 | 1;
/** Como terminou um lance: perdido, defendido, gol meu ou gol do companheiro. */
export type Fim = 0 | 1 | 2 | 3;
export const eGol = (f: Fim | undefined) => f === 2 || f === 3;

const A = T.amistoso, N = A.atributo;
export const ATLETA_AMISTOSO: Atributos = { finalizacao: N, forca: N, efeito: N, mentalidade: N, passe: N, drible: N, velocidade: N };

/** Defesa pega o ataque no contra-ataque; ataque atropela o meio; meio acha espaço na defesa. */
const VENCE: Record<Tatica, Tatica> = { defesa: 'ataque', ataque: 'meio', meio: 'defesa' };
export const vence = (a: Tatica, b: Tatica): -1 | 0 | 1 => (VENCE[a] === b ? 1 : VENCE[b] === a ? -1 : 0);
/** Lances que valem gol, para cada um, em um tempo. É sempre o mesmo número para os dois. */
const PESO: Record<Tatica, number> = { defesa: -1, meio: 0, ataque: 1 };
export const paresNoTempo = (a: Tatica, b: Tatica) => A.pares[PESO[a] + PESO[b] + 2]!;

export interface LanceMarcado { min: number; lado: Lado; /** Qual dos lances desse lado, no jogo inteiro. */ n: number; tipo: TipoChance; seed: number; /** -1 a 1: quanto a bola chega limpa. */ limpo: number }
/** Os quatro lances que valem. O passe entra uma vez por jogo, por fora da conta. */
export const DE_GOL: TipoChance[] = ['rolando', 'drible', 'falta', 'lancamento'];
/** O baralho do jogo: os quatro tipos saem antes de algum repetir. */
function baralho(seed: number): TipoChance[] {
  const rng = new Rng(derivar(seed, 490)), l: TipoChance[] = [];
  for (let k = 0; k < 3; k++) {
    const m = [...DE_GOL];
    for (let i = m.length - 1; i > 0; i--) { const j = rng.inteiro(0, i); [m[i], m[j]] = [m[j]!, m[i]!]; }
    if (m[0] === l.at(-1)) m.push(m.shift()!);
    l.push(...m);
  }
  return l;
}

/** Um tempo inteiro, em pares: cada um recebe o mesmo lance, na mesma posição, um logo depois do outro. */
function metade(seed: number, q: 0 | 1, t: [Tatica, Tatica], antes: number): LanceMarcado[] {
  const rng = new Rng(derivar(seed, 500 + q)), comPasse = (seed & 1) === q, jaForam = antes - (q && !comPasse ? 1 : 0);
  const tipos = baralho(seed).slice(jaForam, jaForam + paresNoTempo(...t));
  if (comPasse) tipos.splice(rng.inteiro(0, tipos.length), 0, 'passe');
  // Quem abriu um par fecha o seguinte.
  const abre = rng.next() < 0.5 ? 0 : 1, vao = 38 / (tipos.length * 2);
  return tipos.flatMap((tipo, k) => [0, 1].map((v): LanceMarcado => {
    const lado = ((abre + k + v) % 2) as Lado;
    return { min: q * 45 + 4 + Math.floor(vao * (k * 2 + v + rng.entre(0.1, 0.7))), lado, n: antes + k, tipo, seed: derivar(seed, 700 + q * 50 + k), limpo: vence(t[lado], t[(1 - lado) as Lado]) * A.limpo };
  }));
}
/** Tudo o que já dá para saber: o segundo tempo só existe depois das táticas do intervalo. */
export function roteiro(seed: number, a: readonly Tatica[], b: readonly Tatica[]): LanceMarcado[] {
  const l = a[0] && b[0] ? metade(seed, 0, [a[0], b[0]], 0) : [];
  if (!a[1] || !b[1] || !l.length) return l;
  return [...l, ...metade(seed, 1, [a[1], b[1]], l.length / 2)];
}

/** Resume um lance jogado, na linguagem que vai para o outro celular. */
export function fimDe(e: readonly Etapa[]): Fim {
  if (e.some((x) => x.tipo === 'chute' && x.gol)) return 2;
  if (e.some((x) => (x.tipo === 'companheiro' || x.tipo === 'sobra') && x.gol)) return 3;
  return e.some((x) => (x.tipo === 'chute' && x.quase) || x.tipo === 'companheiro' || x.tipo === 'sobra') ? 1 : 0;
}

export interface Cena { seed: number; /** Meu lado. */ lado: Lado; min: number; taticas: [readonly Tatica[], readonly Tatica[]]; lances: [readonly Fim[], readonly Fim[]]; forcas: [number, number]; penaltis?: boolean }
const POSICAO: Record<Tatica, Posicao> = { defesa: 'recuado', meio: 'meio', ataque: 'avancado' };

/** Lance que está parando o relógio agora. */
export const pendente = (c: Cena): LanceMarcado | null => roteiro(c.seed, ...c.taticas).find((l) => l.min <= c.min && c.lances[l.lado].length <= l.n) ?? null;
export const gols = (l: readonly Fim[]) => l.filter(eGol).length;
/** Depois de recarregar a página: o último minuto que os dois já viram. */
export function minutoDe(c: Cena): number {
  const feitos = roteiro(c.seed, ...c.taticas).filter((l) => c.lances[l.lado].length > l.n), u = Math.max(0, ...feitos.map((l) => l.min));
  return Math.max(u, c.taticas[0].length > 1 || c.taticas[1].length > 1 ? 45 : 0);
}

/** A partida vista por um dos lados, refeita do zero a cada minuto: não há o que dessincronizar. */
export function partidaDe(c: Cena): Partida {
  const eu = c.lado, ele = (1 - eu) as Lado, q = c.min > 45 ? 1 : 0, minha = c.taticas[eu][q] ?? c.taticas[eu][0] ?? 'meio';
  const p = novaPartida({ seed: c.seed, mandante: eu === 0, neutro: true, forcaNossa: c.forcas[eu], forcaDeles: c.forcas[ele], peso: 'comum', energia: 100, marcacao: 0, elenco: 60, dez: true, capitao: false, posicao: POSICAO[minha], torcida: 50, entra: 0, mata: true });
  p.min = c.min;
  const lances = roteiro(c.seed, ...c.taticas), linhas: Linha[] = [p.linhas[0]!], vezes = new Map<string, number>();
  const linha = (min: number, quem: Linha['quem'], tipo: TipoLinha, gol = false) => { const n = vezes.get(tipo) ?? 0; vezes.set(tipo, n + 1); linhas.push({ min, quem, tipo, texto: (c.seed % 97) + n, ...(gol ? { gol } : {}) }); };
  let segue: Lado | null = null, momento = 0;
  for (let m = 1; m <= c.min; m++) {
    const l = lances.find((x) => x.min === m), rng = new Rng(derivar(c.seed, 9000 + m)), sorte = rng.next(), outra = rng.next(), lado: Lado = rng.next() < 0.5 ? 0 : 1;
    momento *= 0.95;
    p.bola = Math.max(-0.9, Math.min(0.9, p.bola * 0.6 + (outra - 0.5) * (eu === 0 ? 1.1 : -1.1)));
    if (l) {
      const f = c.lances[l.lado][l.n], meu = l.lado === eu;
      segue = null; p.bola = meu ? 0.8 : -0.8;
      linha(m, meu ? 'eu' : 'eles', meu ? 'chance' : 'ataque');
      if (f === undefined) { if (meu) { p.chances = [{ min: m, tipo: l.tipo, seed: l.seed, alivio: false }]; p.aberta = 0; } break; }
      momento += (meu ? 1 : -1) * (eGol(f) ? 45 : 18);
      if (eGol(f)) { if (meu) p.nos++; else p.eles++; linha(m, meu ? 'eu' : 'eles', meu ? (f === 2 ? 'meuGol' : 'minhaAssist') : 'golDeles', true); } else linha(m, meu ? 'eu' : 'eles', meu ? (f ? 'quase' : 'errei') : f ? 'defesa' : 'perigo');
    } else if (m === 45) { segue = null; linha(45, 'neutro', 'intervalo'); }
    else if (segue !== null) { linha(m, segue === eu ? 'nos' : 'eles', outra < 0.5 ? 'perigo' : 'defesa'); p.bola = segue === eu ? 0.75 : -0.75; segue = null; }
    else if (sorte < A.narra && !lances.some((x) => x.min === m + 1) && m !== 44 && m < 89) { const posse = outra < 0.4; linha(m, lado === eu ? 'nos' : 'eles', posse ? 'posse' : 'ataque'); if (!posse) segue = lado; }
  }
  p.linhas = linhas; p.momento = Math.max(-100, Math.min(100, momento));
  if (c.min >= 90 && p.aberta === null) {
    if (p.nos === p.eles) linha(90, 'neutro', 'penaltis');
    if (p.nos !== p.eles || c.penaltis) { p.fim = true; linha(90, 'neutro', 'fim'); }
  }
  return p;
}

/** O lance que o dono vai jogar. Goleiro e marcação são os mesmos para os dois; a tática só limpa ou aperta a bola. */
export function situacaoDe(l: LanceMarcado): Situacao {
  const p = novaPartida({ seed: l.seed, mandante: true, neutro: true, forcaNossa: A.time, forcaDeles: A.rival - l.limpo * A.aperto, peso: 'comum', energia: 100, marcacao: 0, elenco: 60 + l.limpo * 40, dez: true, capitao: false, posicao: 'meio', torcida: 50, entra: 0 });
  p.chances = [{ min: l.min, tipo: l.tipo, seed: l.seed, alivio: false }]; p.aberta = 0; p.min = Math.min(80, l.min);
  return situacaoDaChance(p, N);
}

/** Times que dão jogo: força perto da do outro. */
export const parelhos = (a: number, b: number) => Math.abs(a - b) <= A.perto;

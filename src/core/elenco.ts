/** Jogadores de verdade em cada clube: gols, evolução do overall, aposentadoria e mercado da bola. */
import { JOGADORES, NOVOS, daBase, elencoDe, posicaoDe, type Setor } from '../data/jogadores';
import { ESTRANGEIROS } from '../data/mundo';
import { poisson, lambda, lancarPlacar, type Clube } from './liga';
import { Rng, derivar } from './rng';

/** [quem, overall no começo do ano, gols no campeonato, idade] */
export type Jogador = [number, number, number, number];
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const ELENCO = {
  /** Quanto cada setor costuma marcar, por jogador. */
  peso: { G: 0, D: 0.28, M: 0.9, A: 3.2 } as Record<Setor, number>,
  /** Cada ponto de overall abaixo do melhor do time pesa menos na hora do gol. */
  brilho: 0.18,
  /** O melhor atacante é o homem-gol: bate falta, pênalti e recebe mais bola. */
  homemGol: 2.7,
  /** Gols por jogo de um time comum: a régua do que se espera do ataque. */
  media: 1.4,
  /** O ano mexe pouco: no máximo isto para baixo e para cima. */
  forma: [-2, 3] as const,
  teto: 94,
};
/** Overall de um jogador comum em um clube desta força. */
export const tipico = (forca: number) => Math.round(62 + (forca - 50) * 0.5);

export function elencoInicial(id: string, forca: number): Jogador[] {
  const e = elencoDe(id).map((n): Jogador => { const j = JOGADORES[n - 1000]!; return [n, j.over, 0, j.idade]; });
  if (e.length >= MINIMO.length) return e;
  // Elenco não publicado, ou pela metade: garotos da base completam, com um de cada setor.
  const rng = new Rng(derivar(forca, [...id].reduce((h, x) => h * 31 + x.charCodeAt(0), 7) >>> 0));
  MINIMO.forEach((s, i) => {
    if (e.length >= MINIMO.length || MINIMO.slice(0, i + 1).filter((x) => x === s).length <= e.filter((j) => posicaoDe(j[0]) === s).length) return;
    let n = daBase(id, s, rng); while (e.some((j) => j[0] === n)) n = daBase(id, s, rng);
    e.push([n, tipico(forca) + (i < 2 ? 2 : -1) + rng.inteiro(-1, 1), 0, rng.inteiro(19, 30)]);
  });
  return e;
}
const MINIMO: readonly Setor[] = ['A', 'M', 'D', 'G', 'A', 'M', 'D', 'A'];

function pesos(e: readonly Jogador[]): number[] {
  let melhor = 0, nove = -1;
  e.forEach((j, i) => { melhor = Math.max(melhor, j[1]); if (posicaoDe(j[0]) === 'A' && (nove < 0 || j[1] > e[nove]![1])) nove = i; });
  return e.map((j, i) => ELENCO.peso[posicaoDe(j[0])] * Math.exp((j[1] - melhor) * ELENCO.brilho) * (i === nove ? ELENCO.homemGol : 1));
}
/** Quem fez o gol. Com a mesma seed, a resposta é a mesma: a narração e a artilharia contam o mesmo nome. */
export function quemMarca(c: Clube, seed: number, espalha = 0): number {
  // Em torneio curto a marcação aperta em quem já fez os seus.
  const p = pesos(c.elenco).map((v, i) => v / (1 + espalha * c.elenco[i]![2])), rng = new Rng(seed);
  let r = rng.next() * p.reduce((a, b) => a + b, 0);
  for (let i = 0; i < p.length; i++) { r -= p[i]!; if (r < 0) return c.elenco[i]![0]; }
  return c.craque;
}
export function creditar(c: Clube, quem: number): void {
  const j = c.elenco.find((x) => x[0] === quem);
  if (j) j[2]++;
  c.gols = c.elenco.find((x) => x[0] === c.craque)?.[2] ?? 0;
}
/** Craque é o melhor de linha; no empate, quem joga mais perto do gol. */
export function escolherCraque(c: Clube): void {
  const ordem: Record<Setor, number> = { G: -9, D: 0, M: 0.5, A: 0.9 };
  c.craque = c.elenco.reduce((m, j) => (j[1] + ordem[posicaoDe(j[0])] > m[1] + ordem[posicaoDe(m[0])] ? j : m))[0];
  c.gols = c.elenco.find((x) => x[0] === c.craque)![2];
}

/**
 * Quanto o ano mexeu no overall, de -2 a 3. Atacante e meia respondem pelos gols que fizeram contra os que se esperava;
 * defensor e goleiro, pelos gols que o time tomou.
 */
export function forma(c: Clube, j: Jogador, parte?: number): number {
  if (c.j < 3) return 0;
  const s = posicaoDe(j[0]), [a, b] = ELENCO.forma;
  if (s === 'G' || s === 'D') return lim(Math.round((ELENCO.media * c.j - c.gc) * 0.08), a, b);
  const p = parte ?? pesos(c.elenco)[c.elenco.indexOf(j)]! / pesos(c.elenco).reduce((x, y) => x + y, 0);
  return lim(Math.round((j[2] - p * ELENCO.media * c.j) * 0.3), a, b);
}
export const overDe = (c: Clube, j: Jogador) => lim(j[1] + forma(c, j), 40, ELENCO.teto);

export interface Posto { craque: number; id: string; over: number; muda: number; gols: number; idade: number; setor: Setor }
/** Todos, do melhor para o pior. */
export function ranking(cs: readonly Clube[]): Posto[] {
  return cs.flatMap((c) => { const p = pesos(c.elenco), soma = p.reduce((x, y) => x + y, 0); return c.elenco.map((j, i): Posto => { const muda = forma(c, j, p[i]! / soma); return { craque: j[0], id: c.id, over: lim(j[1] + muda, 40, ELENCO.teto), muda, gols: j[2], idade: j[3], setor: posicaoDe(j[0]) }; }); })
    .sort((a, b) => b.over - a.over || b.gols - a.gols || a.craque - b.craque);
}

/** Garoto com talento cresce rápido; o talento vem do próprio número dele. */
const talento = (n: number) => { const t = derivar(n >>> 0, 77) % 100; return t < 4 ? 4 : t < 16 ? 3 : t < 50 ? 2 : 1; };
export function envelhecer(cs: Clube[], rng: Rng): void {
  for (const c of cs) {
    // Time forte faz muito gol e toma pouco todo ano: só conta o que passa da média do próprio setor.
    const bruta = c.elenco.map((j) => forma(c, j)), media = (s: Setor) => { const l = bruta.filter((_, i) => posicaoDe(c.elenco[i]![0]) === s); return l.reduce((a, b) => a + b, 0) / l.length; }, f = c.elenco.map((j, i) => bruta[i]! - media(posicaoDe(j[0])) * 0.8);
    c.elenco = c.elenco.map((j, i): Jogador => {
      const [n, over, , idade] = j, s = posicaoDe(n), velho = idade - (s === 'G' ? 3 : 0), novo = idade + 1;
      if (velho >= 34 && rng.next() < (velho - 33) * 0.2) return [daBase(c.id, s, rng), Math.max(45, tipico(c.forca) - rng.inteiro(4, 9)), 0, rng.inteiro(17, 20)];
      const cresce = idade <= 24 ? Math.min(over >= 80 ? 1 : 4, Math.max(0, talento(n) - Number(idade > 20))) : velho >= 34 ? -2 : velho >= 31 ? -1 : 0;
      // Lá no alto quase não há para onde subir.
      const sobe = cresce + Math.round(f[i]! * 0.6), d = sobe > 0 && over >= 86 ? Math.min(1, sobe) * Number(rng.next() < (over >= 90 ? 0.12 : 0.35)) : sobe;
      return [n, lim(over + d, 45, ELENCO.teto), 0, novo];
    });
    escolherCraque(c);
  }
}

export type Mudanca = [quem: number, de: string, para: string];
/** Quem cresceu demais para o clube vai para um maior, e o time de lá devolve alguém da mesma função. Quem caiu de nível faz o caminho de volta. */
export function mercado(cs: Clube[], rng: Rng, quantos = 60): Mudanca[] {
  const feitas: Mudanca[] = [], ja = new Set<number>();
  const joias = cs.filter((c) => c.forca < 86).flatMap((c) => c.elenco.filter((j) => j[1] >= 80 && j[1] - tipico(c.forca) >= 8).map((j) => ({ c, n: j[0], over: j[1] }))).sort((x, y) => y.over - x.over);
  for (let k = 0; k < quantos * 8 && feitas.length < quantos; k++) {
    // Metade das vagas é de quem mais sobra no próprio time: craque de clube médio não fica escondido.
    const alvo = k < joias.length && feitas.length < quantos / 2 ? joias[k]! : undefined, a = alvo ? alvo.c : rng.escolher(cs), i = alvo ? a.elenco.findIndex((x) => x[0] === alvo.n) : rng.inteiro(0, a.elenco.length - 1), j = a.elenco[i];
    if (!j || ja.has(j[0]) || (alvo && rng.next() < 0.4)) continue;
    const sobra = j[1] - tipico(a.forca);
    if (sobra < 5) continue;
    // Entre os gigantes a troca é rara: craque não muda de time todo ano.
    const gigante = a.forca >= 86 && rng.next() < 0.05;
    const alvos = cs.filter((b) => b !== a && (b.forca >= a.forca + 3 || (gigante && b.forca >= 86)) && Math.abs(tipico(b.forca) + 3 - j[1]) <= Math.max(4, sobra - 2));
    if (!alvos.length) continue;
    const b = rng.escolher(alvos), s = posicaoDe(j[0]), troca = b.elenco.map((x, n) => [x, n] as const).filter(([x]) => posicaoDe(x[0]) === s && !ja.has(x[0])).sort((x, y) => x[0][1] - y[0][1])[0];
    if (!troca || troca[0][1] >= j[1]) continue;
    a.elenco[i] = troca[0]; b.elenco[troca[1]] = j; ja.add(j[0]); ja.add(troca[0][0]);
    feitas.push([j[0], a.id, b.id]);
  }
  for (const c of cs) escolherCraque(c);
  const over = new Map(cs.flatMap((c) => c.elenco.map((j) => [j[0], j[1]] as const)));
  return feitas.sort((x, y) => over.get(y[0])! - over.get(x[0])!).slice(0, 8);
}

// ---------- Clubes de fora das ligas do jogo ----------

/** Libertadores, Mundial, Champions sem liga aqui e as casas de Messi e companhia. */
const FORA_DAS_LIGAS = ESTRANGEIROS.filter((c) => c.id[0] === 'x' || c.id.startsWith('EU:'));
export function novoResto(): Clube[] {
  return FORA_DAS_LIGAS.map((c) => { const k: Clube = { id: c.id, div: 'A', forca: c.forca, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, craque: 0, gols: 0, elenco: elencoInicial(c.id, c.forca) }; escolherCraque(k); return k; });
}
/** Um amistoso por rodada entre eles, só para a artilharia e o overall andarem. */
export function rodarResto(cs: Clube[], ate: number, seed: number): void {
  while (cs.length && cs[0]!.j < ate) {
    const rng = new Rng(derivar(seed, cs[0]!.j)), l = cs.map((c) => [rng.next() * 6 + c.forca * 0.5, c] as const).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
    for (let i = 0; i + 1 < l.length; i += 2) jogoSolto(l[i]!, l[i + 1]!, rng);
    // Número ímpar de clubes: o último repete o adversário, para ninguém ficar para trás.
    if (l.length % 2) { const u = l.at(-1)!; u.j++; }
  }
}
function jogoSolto(a: Clube, b: Clube, rng: Rng): void {
  const ga = poisson(lambda(a.forca, b.forca, true), rng), gb = poisson(lambda(b.forca, a.forca, false), rng);
  lancarPlacar(a, b, ga, gb);
  for (const [c, n] of [[a, ga], [b, gb]] as const) for (let i = 0; i < n; i++) creditar(c, quemMarca(c, rng.inteiro(0, 2 ** 31)));
}
export const zerar = (cs: Clube[]) => cs.forEach((c) => Object.assign(c, { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
export { NOVOS };

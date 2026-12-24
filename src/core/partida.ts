import { criarSituacao } from './cenarios';
import { criarDrible, criarPenalti } from './drible';
import { lambda, poisson } from './liga';
import { criarPasse } from './passe';
import { Rng, derivar } from './rng';
import { simular } from './lance';
import type { Etapa, Resultado, Situacao } from './tipos';

export type Postura = 'poupar' | 'normal' | 'tudo';
export type TipoChance = 'rolando' | 'falta' | 'passe' | 'lancamento' | 'drible' | 'penalti';
export type Peso = 'comum' | 'importante' | 'decisivo';

interface Chance { min: number; tipo: TipoChance; corte: number; seed: number }
interface GolSim { min: number; nosso: boolean; corte: number }
export interface Linha { min: number; quem: 'nos' | 'eles' | 'neutro' | 'eu'; texto: number; tipo: TipoLinha; gol?: boolean }
export type TipoLinha = 'inicio' | 'posse' | 'ataque' | 'perigo' | 'defesa' | 'golDeles' | 'golNosso' | 'intervalo' | 'fim' | 'chance' | 'meuGol' | 'minhaAssist' | 'errei' | 'bomPasse' | 'bomDrible' | 'quase';

export interface Numeros { gols: number; assist: number; chutes: number; passes: number; passesCertos: number; dribles: number; driblesCertos: number }
export interface Partida {
  seed: number;
  mandante: boolean;
  forcaNossa: number; forcaDeles: number;
  peso: Peso;
  /** Jogador famoso é mais marcado. */
  marcacao: number;
  min: number;
  nos: number; eles: number;
  chances: Chance[];
  gols: GolSim[];
  linhas: Linha[];
  postura: Postura;
  energia: number;
  /** Embalo: jogar bem faz o time todo criar mais. */
  embalo: number;
  /** -1 (nossa área) a 1 (área deles). */
  bola: number;
  eu: Numeros;
  /** Índice da chance em jogo, se houver. */
  aberta: number | null;
  fim: boolean;
}

export function novaPartida(o: { seed: number; mandante: boolean; forcaNossa: number; forcaDeles: number; peso: Peso; energia: number; marcacao: number }): Partida {
  const rng = new Rng(derivar(o.seed, 1));
  const n = 7 + (o.peso === 'comum' ? 0 : 1);
  const tipos: TipoChance[] = [];
  // Garante variedade: sempre há chute, passe e drible; o resto é sorteado sem repetir em sequência.
  const base: TipoChance[] = ['rolando', 'passe', 'drible', rng.next() < 0.5 ? 'lancamento' : 'falta'];
  while (base.length < n) base.push(rng.escolher<TipoChance>(['rolando', 'passe', 'passe', 'lancamento', 'drible', 'falta']));
  while (base.length) {
    const i = rng.inteiro(0, base.length - 1), t = base[i]!;
    if (t === tipos[tipos.length - 1] && base.some((x) => x !== t)) continue;
    tipos.push(t); base.splice(i, 1);
  }
  if (rng.next() < 0.13) tipos[rng.inteiro(2, n - 1)] = 'penalti';
  const vao = 84 / n;
  const chances = tipos.map((tipo, i) => ({ min: Math.round(4 + vao * i + rng.entre(0, vao * 0.65)), tipo, corte: rng.next(), seed: derivar(o.seed, 100 + i) }));
  const gols: GolSim[] = [];
  // Sorteia candidatos a mais; o embalo e a postura decidem quais viram gol.
  const cand = (l: number, nosso: boolean) => { const q = poisson(l * 2, rng); for (let i = 0; i < q; i++) gols.push({ min: rng.inteiro(3, 90), nosso, corte: rng.next() * 2 }); };
  cand(lambda(o.forcaNossa, o.forcaDeles, o.mandante) * 0.2, true);
  cand(lambda(o.forcaDeles, o.forcaNossa, !o.mandante) * 1.5, false);
  gols.sort((a, b) => a.min - b.min);
  return {
    ...o, min: 0, nos: 0, eles: 0, chances, gols, postura: 'normal', embalo: 1, bola: 0, aberta: null, fim: false,
    linhas: [{ min: 0, quem: 'neutro', texto: rng.inteiro(0, 99), tipo: 'inicio' }],
    eu: { gols: 0, assist: 0, chutes: 0, passes: 0, passesCertos: 0, dribles: 0, driblesCertos: 0 },
  };
}

const CORTE: Record<Postura, number> = { poupar: 0.5, normal: 0.8, tudo: 1 };
const GASTO: Record<Postura, number> = { poupar: 0.13, normal: 0.25, tudo: 0.42 };

/** Anda um minuto. Se abrir uma chance, `aberta` fica preenchida e o relógio espera. */
export function avancar(p0: Partida): Partida {
  if (p0.fim || p0.aberta !== null) return p0;
  const p: Partida = { ...p0, min: p0.min + 1, linhas: p0.linhas };
  const rng = new Rng(derivar(p.seed, 1000 + p.min));
  const linha = (quem: Linha['quem'], tipo: TipoLinha, gol = false) => { p.linhas = [...p.linhas, { min: p.min, quem, tipo, texto: rng.inteiro(0, 99), ...(gol ? { gol } : {}) }]; };
  p.energia = Math.max(0, p.energia - GASTO[p.postura]);
  p.bola = Math.max(-0.9, Math.min(0.9, p.bola * 0.6 + rng.entre(-0.55, 0.55) + (p.forcaNossa - p.forcaDeles) * 0.004));

  for (const g of p.gols) {
    if (g.min !== p.min) continue;
    if (g.nosso && g.corte < p.embalo) { p.nos++; p.bola = 0.95; linha('nos', 'golNosso', true); return fechar(p, linha); }
    if (!g.nosso && g.corte < 1) { p.eles++; p.bola = -0.95; linha('eles', 'golDeles', true); return fechar(p, linha); }
  }
  const i = p.chances.findIndex((c) => c.min === p.min);
  if (i >= 0 && p.chances[i]!.corte < CORTE[p.postura]) {
    p.aberta = i; p.bola = p.chances[i]!.tipo === 'passe' || p.chances[i]!.tipo === 'lancamento' ? 0.35 : 0.75;
    linha('eu', 'chance');
    return p;
  }
  if (p.min === 45) linha('neutro', 'intervalo');
  else if (rng.next() < 0.3) {
    const nosso = p.bola > 0, forte = Math.abs(p.bola) > 0.55;
    linha(nosso ? 'nos' : 'eles', forte ? (rng.next() < 0.6 ? 'perigo' : 'defesa') : rng.next() < 0.5 ? 'posse' : 'ataque');
  }
  return fechar(p, linha);
}
function fechar(p: Partida, linha: (q: Linha['quem'], t: TipoLinha) => void): Partida {
  if (p.min >= 90) { p.fim = true; linha('neutro', 'fim'); }
  return p;
}

/** Aplica as etapas do lance ao estado de antes dele. Reaplicar com mais etapas substitui. */
export function aplicarLance(antes: Partida, etapas: readonly Etapa[]): Partida {
  const p: Partida = { ...antes, eu: { ...antes.eu }, linhas: [...antes.linhas], aberta: null };
  const rng = new Rng(derivar(p.seed, 5000 + p.min));
  const linha = (tipo: TipoLinha, gol = false) => p.linhas.push({ min: p.min, quem: 'eu', tipo, texto: rng.inteiro(0, 99), ...(gol ? { gol } : {}) });
  let bom = false;
  etapas.forEach((e, i) => {
    const ultima = i === etapas.length - 1;
    if (e.tipo === 'chute') {
      p.eu.chutes++;
      if (e.gol) { p.eu.gols++; p.nos++; linha('meuGol', true); bom = true; } else if (ultima) linha(e.quase ? 'quase' : 'errei');
    } else if (e.tipo === 'passe') {
      p.eu.passes++;
      if (e.ok) { p.eu.passesCertos++; bom = true; if (ultima) linha('bomPasse'); } else linha('errei');
    } else if (e.tipo === 'drible') {
      p.eu.dribles++;
      if (e.ok) { p.eu.driblesCertos++; bom = true; if (ultima) linha('bomDrible'); } else linha('errei');
    } else if (e.gol) { p.eu.assist++; p.nos++; linha('minhaAssist', true); } else linha('bomPasse');
  });
  p.embalo = Math.max(0.7, Math.min(1.5, p.embalo + (bom ? 0.09 : -0.05)));
  p.bola = p.nos > antes.nos ? 0 : 0.3;
  p.energia = Math.max(0, p.energia - 0.8);
  if (p.min >= 90) { p.fim = true; p.linhas.push({ min: 90, quem: 'neutro', tipo: 'fim', texto: 0 }); }
  return p;
}

/** Traduz o que aconteceu em campo para o que conta no jogo. */
export function etapasDe(r: Resultado, foiPasse: boolean): Etapa[] {
  if (!foiPasse) return [{ tipo: 'chute', gol: r.gol, destaques: r.destaques, quase: r.desfecho === 'trave' || r.desfecho === 'espalmada' }];
  if (!r.continua) return [{ tipo: 'passe', ok: false }];
  const q = r.continua;
  return [{ tipo: 'passe', ok: true }, { tipo: 'companheiro', gol: simular(q.sit, q.atr, q.comando).gol }];
}

export function nota(p: Partida): number {
  const e = p.eu;
  const n = 5.6 + e.gols * 1.25 + e.assist * 0.95 + e.passesCertos * 0.3 + e.driblesCertos * 0.35 - (e.passes - e.passesCertos) * 0.25 - (e.dribles - e.driblesCertos) * 0.2 -
    (e.chutes - e.gols) * 0.12 + Math.sign(p.nos - p.eles) * 0.4;
  return Math.round(Math.max(3, Math.min(10, n)) * 10) / 10;
}

/** Goleiro acompanha a força do rival; jogo importante e fim de jogo apertam. */
export function situacaoDaChance(p: Partida, velocidade: number): Situacao {
  const c = p.chances[p.aberta!]!;
  const aperto = (p.peso === 'decisivo' ? 6 : p.peso === 'importante' ? 3 : 0) + (p.min > 80 && p.nos <= p.eles ? 3 : 0);
  const nivel = Math.min(95, p.forcaDeles + aperto + p.marcacao);
  switch (c.tipo) {
    case 'passe': case 'lancamento': return criarPasse(c.tipo, c.seed, nivel, p.forcaNossa);
    case 'drible': return criarDrible(c.seed, nivel);
    case 'penalti': return criarPenalti(c.seed, nivel);
    default: {
      const s = criarSituacao(c.tipo, c.seed, nivel);
      // Velocidade é espaço: o marcador começa mais longe.
      const m = s.defensores.find((d) => d.tipo === 'marcador');
      if (m) {
        const k = 1 + (velocidade - 50) / 130;
        m.x = s.bola.x + (m.x - s.bola.x) * k; m.z = s.bola.z + (m.z - s.bola.z) * k;
      }
      return s;
    }
  }
}

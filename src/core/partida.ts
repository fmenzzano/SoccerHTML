import { T } from '../config/tuning';
import { criarSituacao } from './cenarios';
import { criarFila, criarPenalti, quantosMarcadores } from './drible';
import { simular } from './lance';
import { lambda } from './liga';
import { exige } from './nivel';
import { criarPasse, criarPasseMeio } from './passe';
import { Rng, derivar } from './rng';
import type { Etapa, Resultado, Situacao } from './tipos';

export type Postura = 'poupar' | 'normal' | 'tudo';
export type Posicao = 'recuado' | 'meio' | 'avancado';
export type TipoChance = 'rolando' | 'falta' | 'passe' | 'lancamento' | 'drible' | 'penalti' | 'passeMeio' | 'dribleMeio';
export type Peso = 'comum' | 'importante' | 'decisivo';

interface Chance { min: number; tipo: TipoChance; seed: number; /** Depois de dois erros seguidos a próxima vem mais limpa. */ alivio: boolean }
export interface Linha { min: number; quem: 'nos' | 'eles' | 'neutro' | 'eu'; texto: number; tipo: TipoLinha; gol?: boolean }
export type TipoLinha = 'inicio' | 'ritmo' | 'posse' | 'ataque' | 'perigo' | 'defesa' | 'golDeles' | 'golNosso' | 'intervalo' | 'fim' | 'chance' | 'meuGol' | 'minhaAssist' | 'errei' | 'bomPasse' | 'bomDrible' | 'fila' | 'quase'
  | 'penaltis' | 'penNosso' | 'penNossoNao' | 'penDeles' | 'penDelesNao' | 'penMinha' | 'penMeu' | 'penMeuNao'
  | 'banco' | 'entrou' | 'golSobra' | 'contra' | 'golContra' | 'grito' | 'impedido' | 'embalo' | 'golEmbalo' | 'passeMeio' | 'dribleMeio' | 'erreiMeio'
  | 'cerco' | 'abalo' | 'pedalada' | 'caneta' | 'carretilha' | 'carretilha2' | 'elastico' | 'roleta' | 'chapeu' | 'lesao' | 'suspenso';

export interface Numeros { gols: number; assist: number; chutes: number; /** Chutes que o goleiro ou a trave salvaram. */ quase: number; passes: number; passesCertos: number; dribles: number; driblesCertos: number; /** Gols de falta e de pênalti. */ faltas: number; penaltis: number; /** Gols feitos que você perdeu. */ feitos?: number; /** Erros em bola difícil: lançamento, falta e impedimento. */ dificeis?: number }

/** O que você leva para o jogo. */
export interface Entrada {
  seed: number; mandante: boolean; neutro?: boolean;
  forcaNossa: number; forcaDeles: number;
  /** Começo de carreira: o rival chega menos. */ estreia?: boolean;
  peso: Peso; energia: number;
  /** Torneio de seleções ou de clubes: o time carrega menos, o rival chega mais e marca melhor. */ dureza?: number;
  /** O que você rende em campo, com itens: quem sobra é marcado por dois. */ nivel?: number;
  /** Quanto você segura o time depois de um erro, de 0 a 1. */ calma?: number;
  /** Jogador famoso é mais marcado. */
  marcacao: number;
  /** Relação com o elenco, 0 a 100: mais bola e bola melhor. */
  elenco: number;
  /** Camisa 10 bate as faltas e os pênaltis. */
  dez: boolean;
  capitao: boolean;
  posicao: Posicao;
  /** Carinho da torcida, 0 a 100: em casa, ela empurra ou vaia desde o começo. */
  torcida: number;
  /** Minuto em que você entra; 0 para titular. */
  entra: number;
  /** Machucado ou suspenso: o time joga sem você. */ ausente?: 'lesao' | 'suspenso';
  /** Mata-mata em jogo único: empate vai para os pênaltis. */
  mata?: boolean;
}
/** Disputa de pênaltis, cobrança a cobrança. */
export interface Disputa { comeca: 'nos' | 'eles'; nos: boolean[]; eles: boolean[] }
export interface Partida extends Entrada {
  min: number;
  nos: number; eles: number;
  chances: Chance[];
  /** Minuto em que a próxima bola chega em você. */
  prox: number;
  linhas: Linha[];
  postura: Postura;
  /** -100 a 100. Seus lances empurram; ele decide quem cria mais. */
  momento: number;
  /** Erros seguidos. */
  erros: number;
  /** Perdeu a bola no último lance: o rival sai em velocidade. */
  contra: boolean;
  /** O time sentiu um erro seu: o rival cresce por alguns minutos. */
  abalo?: number;
  /** Você ganhou o meio-campo no último lance: o time ataca no minuto seguinte. */
  embalo?: boolean;
  /** O capitão já levantou o time. */
  gritou: boolean;
  /** -1 (nossa área) a 1 (área deles). */
  bola: number;
  eu: Numeros;
  /** Índice da chance em jogo, se houver. */
  aberta: number | null;
  fim: boolean;
  disputa?: Disputa;
}

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const J = T.jogo;

/** Marcação dobrada em você, de 0 (ninguém liga) a 1 (dois em cima o jogo todo). */
export function cerco(p: Pick<Partida, 'nivel' | 'forcaDeles' | 'peso'> & { eu: { gols: number } }): number {
  if (p.nivel === undefined) return 0;
  const q = J.cerco, sobra = p.nivel - exige(p.forcaDeles) - q.folga;
  return lim(lim(sobra * q.porOverall, 0, q.sobra) + (p.peso === 'decisivo' ? q.decisivo : p.peso === 'importante' ? q.importante : 0) + Math.min(q.gols, p.eu.gols * q.porGol), 0, 1);
}
/** Quanto o time depende de você: 0 para um novato, perto de 1 para o capitão camisa 10 famoso. */
export const pesoDoCraque = (p: Pick<Partida, 'dez' | 'capitao' | 'marcacao'>) => (p.dez ? 0.25 : 0) + (p.capitao ? 0.35 : 0) + Math.min(0.4, p.marcacao * 0.0267);
const segura = (p: Partida) => (p.nos - p.eles >= 3 ? J.segura[1]! : p.nos - p.eles === 2 ? J.segura[0]! : 1);

/** Quantos lances cabem no jogo, no ritmo de agora. */
function lancesPrevistos(p: Partida): number {
  const n = J.lances * (1 + p.momento * J.momentoLances) * (0.82 + p.elenco * 0.003) + (p.peso === 'comum' ? 0 : 0.7) + (p.posicao === 'meio' ? 0.4 : 0);
  return lim(n * J.ritmo[p.postura] * (1 - cerco(p) * J.cerco.lances) * segura(p), J.minimo, J.maximo);
}
/** De quantos em quantos minutos costuma vir um lance seu, em passos de cinco. */
export const minutosPorLance = (p: Partida) => Math.round(90 / lancesPrevistos(p) / 5) * 5;
/** Texto que ainda não saiu neste jogo: anda pela lista em vez de sortear. */
const textoNovo = (p: Partida, tipo: TipoLinha) => (p.seed % 97) + p.linhas.filter((l) => l.tipo === tipo).length;
/** Trocar o empenho vale na hora: o tempo que falta para o próximo lance encolhe ou estica junto. */
export function mudarPostura(p0: Partida, postura: Postura): Partida {
  if (p0.fim || p0.disputa || postura === p0.postura) return p0;
  const p: Partida = { ...p0, postura }, agora = Math.max(p.min, p.entra);
  p.prox = agora + Math.max(0, p.prox - agora) * (J.ritmo[p0.postura] / J.ritmo[postura]);
  if (p.min < p.entra || p.aberta !== null) return p;
  // Só a última troca seguida fica na narração.
  const antes = p.linhas.at(-1)?.tipo === 'ritmo' ? p.linhas.slice(0, -1) : p.linhas;
  p.linhas = [...antes, { min: p.min, quem: 'eu', tipo: 'ritmo', texto: ['poupar', 'normal', 'tudo'].indexOf(postura) }];
  return p;
}
const vao = (p: Partida, rng: Rng) => Math.max(5, Math.round((88 / lancesPrevistos(p)) * rng.entre(0.72, 1.28)));

export function novaPartida(o: Entrada): Partida {
  const rng = new Rng(derivar(o.seed, 1));
  const p: Partida = {
    ...o, min: 0, nos: 0, eles: 0, chances: [], prox: 0, postura: 'normal', momento: o.mandante && !o.neutro ? (o.torcida - 50) * J.torcida : 0, erros: 0, contra: false, gritou: false, bola: 0, aberta: null, fim: false,
    linhas: [{ min: 0, quem: 'neutro', texto: rng.inteiro(0, 99), tipo: 'inicio' }, ...(o.entra ? [{ min: 0, quem: 'eu', tipo: o.ausente ?? 'banco', texto: rng.inteiro(0, 99) } as const] : [])],
    eu: { gols: 0, assist: 0, chutes: 0, quase: 0, passes: 0, passesCertos: 0, dribles: 0, driblesCertos: 0, faltas: 0, penaltis: 0 },
  };
  if (!o.entra && cerco(p) >= 0.45) p.linhas = [...p.linhas, { min: 0, quem: 'eles', tipo: 'cerco', texto: rng.inteiro(0, 99) }];
  p.prox = o.entra + rng.inteiro(4, 12);
  return p;
}

const PESOS: Record<Posicao, Record<TipoChance, number>> = {
  recuado: { rolando: 1.8, falta: 1, passe: 3, lancamento: 3, drible: 1.3, penalti: 0.14, passeMeio: 1.6, dribleMeio: 0.9 },
  meio: { rolando: 3.4, falta: 1.5, passe: 2.6, lancamento: 1.4, drible: 2.2, penalti: 0.24, passeMeio: 0.8, dribleMeio: 0.6 },
  avancado: { rolando: 5, falta: 1.2, passe: 1.4, lancamento: 0.4, drible: 2.8, penalti: 0.42, passeMeio: 0.3, dribleMeio: 0.3 },
};
function sortearTipo(p: Partida, rng: Rng): TipoChance {
  const antes = p.chances[p.chances.length - 1]?.tipo, c = cerco(p);
  // Com dois em cima, sobra menos chute e mais passe: alguém ficou livre.
  const muda = (t: TipoChance) => (t === 'rolando' || t === 'penalti' ? 1 - c * J.cerco.chute : t === 'passe' || t === 'passeMeio' || t === 'lancamento' ? 1 + c * J.cerco.passe : 1);
  const w = Object.entries(PESOS[p.posicao]).map(([t, v]) => [t as TipoChance, (t === antes ? 0.15 : (t === 'falta' || t === 'penalti') && p.dez ? 1.6 : 1) * v * muda(t as TipoChance)] as const);
  let r = rng.next() * w.reduce((s, [, v]) => s + v, 0);
  for (const [t, v] of w) { r -= v; if (r <= 0) return t; }
  return 'rolando';
}

/** Na várzea o craque resolve; na elite, o tamanho do rival pesa mais. */
const pesoMomento = (p: Partida) => lim(1.25 - (p.forcaDeles - 45) * 0.012, 0.75, 1.25);
/** Energia por minuto no empenho e na posição de agora. */
export const gastoPorMinuto = (p: Partida, postura = p.postura) => J.gasto[postura] * J.esforco[p.posicao];
/** Com quanta energia você deve acabar se seguir assim, contando os lances que costumam vir. */
export const energiaNoFim = (p: Partida) => Math.max(0, p.energia - (gastoPorMinuto(p) + (J.gastoLance * lancesPrevistos(p)) / 90) * Math.max(0, 90 - Math.max(p.min, p.entra)));

/** Jogo ganho desacelera: sem isto, um gol sofrido puxa o outro e o placar vira bola de neve. */
const freio = (deles: number, nosso: number) => J.tiraOPe ** Math.max(0, deles - nosso - 1) * J.muitosGols ** Math.max(0, deles - 3);
/** Gols esperados por minuto, sem contar os seus lances. */
export function riscos(p: Partida): { nosso: number; deles: number } {
  const m = p.momento * pesoMomento(p), a = p.abalo ?? 0, pos = J.exposicao[p.posicao];
  return {
    nosso: (lambda(p.forcaNossa, p.forcaDeles, p.neutro ? null : p.mandante) * J.golsTime * Math.exp(m * J.momentoNosso - (p.dureza ?? 0) * J.durezaNossa) * freio(p.nos, p.eles) * (1 - Math.min(1, a) * J.abalo.nosso)) / 90,
    deles: (lambda(p.forcaDeles, p.forcaNossa, p.neutro ? null : !p.mandante) * J.golsRival * pos * Math.exp(-Math.max(J.momentoPiso, m) * J.momentoDeles) * freio(p.eles, p.nos) * (p.estreia ? J.estreia : 1) * Math.exp((p.dureza ?? 0) * J.durezaDeles) * (1 + a * J.abalo.deles)) / 90,
  };
}

/** Anda um minuto. Se abrir uma chance, `aberta` fica preenchida e o relógio espera. */
export function avancar(p0: Partida): Partida {
  if (p0.fim || p0.aberta !== null) return p0;
  if (p0.disputa) return cobrar(p0);
  const p: Partida = { ...p0, min: p0.min + 1, linhas: p0.linhas };
  const rng = new Rng(derivar(p.seed, 1000 + p.min));
  const linha = (quem: Linha['quem'], tipo: TipoLinha, gol = false) => { p.linhas = [...p.linhas, { min: p.min, quem, tipo, texto: textoNovo(p, tipo), ...(gol ? { gol } : {}) }]; };
  if (p.min > p.entra) p.energia = Math.max(0, p.energia - gastoPorMinuto(p));
  if (p.entra && p.min === p.entra) { linha('eu', 'entrou'); return p; }
  p.momento *= 0.985;
  if (p.abalo) p.abalo = p.abalo < 0.05 ? 0 : p.abalo * J.abalo.dura;
  p.bola = lim(p.bola * 0.6 + rng.entre(-0.55, 0.55) + (p.forcaNossa - p.forcaDeles) * 0.004 + p.momento * 0.002, -0.9, 0.9);

  const r = riscos(p), sorte = rng.next();
  // Bola perdida vira contra-ataque no minuto seguinte: o gol sofrido tem motivo.
  if (p.contra) {
    p.contra = false;
    p.bola = -0.8;
    if (sorte < J.contra * (1 + (p.abalo ?? 0) * J.abalo.contra) * freio(p.eles, p.nos) * J.exposicao[p.posicao] * lim(Math.exp((p.forcaDeles - p.forcaNossa) * 0.02), 0.6, 1.6)) { sofrer(p); linha('eles', 'golContra', true); } else linha('eles', 'contra');
    return fechar(p, linha);
  }
  // Bola ganha no meio vira ataque do time, com ou sem você.
  if (p.embalo) {
    p.embalo = false;
    p.bola = 0.85;
    if (sorte < J.embalo * lim(Math.exp((p.forcaNossa - p.forcaDeles) * 0.02), 0.6, 1.6)) { p.nos++; p.bola = 0.95; p.momento = lim(p.momento + 10, -100, 100); linha('nos', 'golEmbalo', true); } else linha('nos', 'embalo');
    return fechar(p, linha);
  }
  if (sorte < r.deles) { sofrer(p); linha('eles', 'golDeles', true); return fechar(p, linha); }
  if (sorte > 1 - r.nosso) { p.nos++; p.bola = 0.95; p.momento = lim(p.momento + 10, -100, 100); linha('nos', 'golNosso', true); return fechar(p, linha); }

  if (p.min >= p.prox && p.min < 90) {
    p.chances = [...p.chances, { min: p.min, tipo: sortearTipo(p, rng), seed: derivar(p.seed, 100 + p.chances.length), alivio: p.erros >= 2 }];
    p.aberta = p.chances.length - 1;
    p.prox = p.min + vao(p, rng);
    linha('eu', 'chance');
    return p;
  }
  if (p.min === 45) linha('neutro', 'intervalo');
  else {
    // Ataque narrado tem desfecho no minuto seguinte, do mesmo time: a narração conta uma jogada, não frases soltas.
    const u = p.linhas.at(-1)!, segue = u.tipo === 'ataque' && u.min === p.min - 1;
    if (segue) { p.bola = u.quem === 'nos' ? 0.75 : -0.75; linha(u.quem, rng.next() < 0.5 ? 'perigo' : 'defesa'); }
    else if (rng.next() < J.narra) linha(p.bola > 0 ? 'nos' : 'eles', rng.next() < 0.3 ? 'posse' : 'ataque');
  }
  return fechar(p, linha);
}
function sofrer(p: Partida): void { p.eles++; p.bola = -0.95; p.momento = lim(p.momento - 8, -100, 100); }
function fechar(p: Partida, linha: (q: Linha['quem'], t: TipoLinha) => void): Partida {
  if (p.min < 90) return p;
  if (p.mata && p.nos === p.eles) { p.disputa = { comeca: p.seed % 2 ? 'nos' : 'eles', nos: [], eles: [] }; linha('neutro', 'penaltis'); } else { p.fim = true; linha('neutro', 'fim'); }
  return p;
}

/** Você bate a terceira: nunca está decidido antes dela. */
export const MINHA = 2;
const convertidos = (l: readonly boolean[]) => l.filter(Boolean).length;
export const placarPenaltis = (d: Disputa): [number, number] => [convertidos(d.nos), convertidos(d.eles)];
export function decidida(d: Disputa): boolean {
  const [n, e] = placarPenaltis(d), rn = 5 - d.nos.length, re = 5 - d.eles.length;
  return rn <= 0 && re <= 0 ? rn === re && n !== e : n > e + Math.max(0, re) || e > n + Math.max(0, rn);
}
export const passou = (p: Partida) => p.nos > p.eles || (p.nos === p.eles && !!p.disputa && placarPenaltis(p.disputa)[0] > placarPenaltis(p.disputa)[1]);
/** De quem é a próxima cobrança. */
export const vezDe = (d: Disputa): 'nos' | 'eles' => ((d.nos.length + d.eles.length) % 2 === 0 ? d.comeca : d.comeca === 'nos' ? 'eles' : 'nos');
function anotar(p: Partida, quem: 'nos' | 'eles', gol: boolean, tipo: TipoLinha, texto: number): Partida {
  const d = { ...p.disputa!, [quem]: [...p.disputa![quem], gol] };
  p.disputa = d;
  p.linhas = [...p.linhas, { min: 90, quem: tipo.startsWith('penMeu') ? 'eu' : quem, tipo, texto, ...(gol && quem === 'nos' ? { gol } : {}) }];
  if (decidida(d)) { p.fim = true; p.linhas = [...p.linhas, { min: 90, quem: 'neutro', tipo: 'fim', texto }]; }
  return p;
}
function cobrar(p0: Partida): Partida {
  const p = { ...p0 }, d = p.disputa!, n = d.nos.length + d.eles.length, rng = new Rng(derivar(p.seed, 2000 + n)), texto = rng.inteiro(0, 99), vez = vezDe(d);
  if (vez === 'nos' && d.nos.length === MINHA && !p.ausente) {
    p.chances = [...p.chances, { min: 90, tipo: 'penalti', seed: derivar(p.seed, 100 + p.chances.length), alivio: false }];
    p.aberta = p.chances.length - 1;
    p.linhas = [...p.linhas, { min: 90, quem: 'eu', tipo: 'penMinha', texto }];
    return p;
  }
  const f = (p.forcaNossa - p.forcaDeles) * 0.004, gol = rng.next() < lim(0.74 + (vez === 'nos' ? f : -f), 0.6, 0.86);
  return anotar(p, vez, gol, vez === 'nos' ? (gol ? 'penNosso' : 'penNossoNao') : gol ? 'penDeles' : 'penDelesNao', texto);
}

/** Uma vez por jogo, o capitão chama a responsabilidade. */
export function gritar(p: Partida): Partida {
  if (!p.capitao || p.gritou || p.min < p.entra || p.fim || p.disputa || p.aberta !== null) return p;
  return { ...p, gritou: true, momento: lim(p.momento + 35, -100, 100), linhas: [...p.linhas, { min: p.min, quem: 'eu', tipo: 'grito', texto: p.min }] };
}

/** Aplica as etapas do lance ao estado de antes dele. Reaplicar com mais etapas substitui. */
export function aplicarLance(antes: Partida, etapas: readonly Etapa[]): Partida {
  const p: Partida = { ...antes, eu: { ...antes.eu }, linhas: [...antes.linhas], aberta: null };
  // Cobrança da disputa decide a vaga, mas não conta como gol do jogo.
  if (p.disputa) { const gol = etapas.some((e) => e.tipo === 'chute' && e.gol); return anotar(p, 'nos', gol, gol ? 'penMeu' : 'penMeuNao', p.seed % 97); }
  const linha = (tipo: TipoLinha, gol = false) => p.linhas.push({ min: p.min, quem: 'eu', tipo, texto: textoNovo(p, tipo), ...(gol ? { gol } : {}) });
  const tipo = antes.aberta === null ? null : antes.chances[antes.aberta]?.tipo, meio = tipo === 'passeMeio' || tipo === 'dribleMeio';
  let m = 0, errou = false, sentiu = 0, passou = 0;
  // Vários no chão na mesma jogada: a narração conta a jogada, não cada um.
  const naFila = etapas.filter((e) => e.tipo === 'drible' && e.ok).length;
  const A = J.abalo, erro = (q: number, dificil = false) => { errou = true; sentiu = Math.max(sentiu, q); if (dificil) p.eu.dificeis = (p.eu.dificeis ?? 0) + 1; };
  etapas.forEach((e, i) => {
    const ultima = i === etapas.length - 1;
    if (e.tipo === 'chute') {
      p.eu.chutes++;
      if (e.gol) { p.eu.gols++; if (tipo === 'falta' && i === 0) p.eu.faltas++; if (tipo === 'penalti') p.eu.penaltis++; p.nos++; linha('meuGol', true); m += 22; } else {
        const parada = tipo === 'falta' && i === 0;
        if (e.quase) { p.eu.quase++; if (!parada) sentiu = Math.max(sentiu, A.defendido); } else { erro(parada ? A.falta : A.golFeito, parada); if (!parada) p.eu.feitos = (p.eu.feitos ?? 0) + 1; }
        m -= e.quase ? 7 : 15;
        if (ultima) linha(e.quase ? 'quase' : 'errei');
      }
    } else if (e.tipo === 'passe') {
      p.eu.passes++;
      if (e.ok) { p.eu.passesCertos++; m += 8; if (meio) { p.embalo = true; linha('passeMeio'); } else if (ultima) linha('bomPasse'); }
      // Impedimento para o jogo: custa menos que perder a bola e não abre contra-ataque.
      else if (e.impedido) { erro(A.impedido, true); m -= 9; linha('impedido'); }
      else { const longo = tipo === 'lancamento'; erro(longo ? A.lancamento : A.passe, longo); m -= longo ? 10 : meio ? 12 : 18; p.contra = true; linha(meio ? 'erreiMeio' : 'errei'); }
    } else if (e.tipo === 'drible') {
      p.eu.dribles++;
      if (e.ok) { passou++; p.eu.driblesCertos++; m += 7; if (naFila > 1) { if (e.qual && e.qual !== 'corte') m += 3; if (passou === naFila) linha('fila'); } else if (e.qual && e.qual !== 'corte') { m += 3; linha(e.qual); } else if (meio) linha('dribleMeio'); else if (ultima) linha('bomDrible'); if (meio) p.embalo = true; } else { erro(passou ? A.drible / 2 : A.drible, passou > 0); m -= meio ? 12 : 18; p.contra = true; if (meio) p.embalo = antes.embalo; linha(meio ? 'erreiMeio' : 'errei'); }
    } else if (e.tipo === 'sobra') {
      if (e.gol) { p.nos++; m += 10; linha('golSobra', true); } else linha('quase');
    } else if (e.gol) { p.eu.assist++; p.nos++; m += 14; linha('minhaAssist', true); } else linha('bomPasse');
  });
  // Só pesa se a jogada não acabou em gol: a sobra do colega salva o craque.
  const peso = p.nos > antes.nos ? 0 : sentiu * pesoDoCraque(p) * (1 - (p.calma ?? 0));
  if (peso) p.abalo = Math.min(1.5, (p.abalo ?? 0) + peso);
  if (peso >= 0.45) linha('abalo');
  p.erros = errou ? p.erros + 1 : 0;
  p.momento = lim(p.momento + m * J.pesoLance, -100, 100);
  p.bola = p.nos > antes.nos ? 0 : 0.3;
  p.energia = Math.max(0, p.energia - J.gastoLance);
  return p;
}

/** Traduz o que aconteceu em campo para o que conta no jogo. */
export function etapasDe(r: Resultado, foiPasse: boolean): Etapa[] {
  const q = r.continua, depois = q ? simular(q.sit, q.atr, q.comando).gol : false;
  if (!foiPasse) return [{ tipo: 'chute', gol: r.gol, destaques: r.destaques, quase: r.desfecho === 'trave' || r.desfecho === 'espalmada' || r.desfecho === 'encaixe' }, ...(q ? [{ tipo: 'sobra', gol: depois } as const] : [])];
  if (r.desfecho !== 'recebido') return [{ tipo: 'passe', ok: false, ...(r.desfecho === 'impedido' ? { impedido: true } : {}) }];
  return [{ tipo: 'passe', ok: true }, ...(q ? [{ tipo: 'companheiro', gol: depois } as const] : [])];
}

// ---------- Nota e craque ----------

export type ItemNota = 'gols' | 'assist' | 'passes' | 'dribles' | 'erros' | 'defesas' | 'limpo' | 'resultado';
const VALOR_GOL = [1.1, 0.9, 0.55, 0.35];
/** De onde veio a nota. Erro pesa, mas não proíbe o 10: quem decide o jogo compensa. */
export function partesDaNota(p: Partida): { item: ItemNota; valor: number }[] {
  const e = p.eu;
  let gols = 0;
  for (let i = 0; i < e.gols; i++) gols += VALOR_GOL[i] ?? 0.25;
  const erros = e.passes - e.passesCertos + e.dribles - e.driblesCertos + e.chutes - e.gols - e.quase;
  const itens: { item: ItemNota; valor: number }[] = [
    { item: 'gols', valor: gols }, { item: 'assist', valor: e.assist * 0.7 },
    { item: 'passes', valor: e.passesCertos * 0.15 }, { item: 'dribles', valor: e.driblesCertos * 0.15 },
    { item: 'erros', valor: -(erros * 0.6 + (e.feitos ?? 0) * 0.3 - (e.dificeis ?? 0) * 0.3) }, { item: 'defesas', valor: -e.quase * 0.12 },
    { item: 'limpo', valor: erros === 0 && e.chutes + e.passes + e.dribles >= 4 ? 0.8 : 0 },
    { item: 'resultado', valor: Math.sign(p.nos - p.eles) * 0.3 },
  ];
  return itens.filter((x) => Math.abs(x.valor) > 0.01);
}
export const NOTA_BASE = 5.7;
export function nota(p: Partida): number {
  return Math.round(lim(NOTA_BASE + partesDaNota(p).reduce((s, x) => s + x.valor, 0), 3, 10) * 10) / 10;
}

/** Craque é impacto, comparado com o melhor dos outros 21. */
export function craque(p: Partida): 'eu' | 'colega' | 'rival' {
  const rng = new Rng(derivar(p.seed, 8)), e = p.eu;
  const meu = e.gols * 3 + e.assist * 2 + e.passesCertos * 0.4 + e.driblesCertos * 0.4 + Math.sign(p.nos - p.eles);
  const melhor = (gols: number, saldo: number) => 1.6 + rng.next() * 1.8 + Math.ceil(gols * 0.55) * 2.6 + Math.sign(saldo);
  const c = melhor(p.nos - e.gols, p.nos - p.eles), r = melhor(p.eles, p.eles - p.nos);
  return meu >= c && meu >= r ? 'eu' : c >= r ? 'colega' : 'rival';
}

/** Goleiro e marcação acompanham a força do rival; entrosamento e alívio deixam a bola mais limpa. */
export function situacaoDaChance(p: Partida, velocidade: number): Situacao {
  const c = p.chances[p.aberta!]!;
  const aperto = (p.peso === 'decisivo' ? 6 : p.peso === 'importante' ? 3 : 0) + (p.min > 80 && p.nos <= p.eles ? 3 : 0) - (c.alivio ? 10 : 0);
  const nivel = lim(p.forcaDeles + aperto + p.marcacao + (p.dureza ?? 0) * J.durezaMarca + cerco(p) * J.cerco.goleiro, 20, 95);
  // De -1 (elenco brigado) a 1 (100% entrosado).
  const sintonia = lim((p.elenco - 60) / 40, -1, 1) + (c.alivio ? 0.5 : 0);
  const base = { nivelTime: p.forcaNossa + sintonia * 4, capitao: p.capitao };
  switch (c.tipo) {
    case 'passeMeio': return { ...criarPasseMeio(c.seed, nivel, base.nivelTime), ...base };
    case 'dribleMeio': return { ...criarFila(c.seed, nivel, p.estreia ? 1 : quantosMarcadores(c.seed, true), true), ...base };
    case 'passe': case 'lancamento': {
      const s = criarPasse(c.tipo, c.seed, nivel, base.nivelTime);
      // Companheiro que confia em você se desmarca melhor.
      const alvo = s.companheiros![0]!, z = s.defensores[2]!, k = 1 + sintonia * 0.22;
      z.x = alvo.x + (z.x - alvo.x) * k; z.z = alvo.z + (z.z - alvo.z) * k;
      return { ...s, ...base };
    }
    case 'drible': return { ...criarFila(c.seed, nivel, p.estreia ? 1 : quantosMarcadores(c.seed)), ...base };
    case 'penalti': return criarPenalti(c.seed, nivel);
    default: {
      const s = criarSituacao(c.tipo, c.seed, nivel);
      if (c.tipo === 'rolando') {
        // Bola boa é bola mais perto do gol.
        const k = 1 - sintonia * 0.1;
        s.bola.x *= k; s.bola.z *= k;
        for (const d of s.defensores) { d.x *= k; d.z *= k; }
      }
      // Velocidade é espaço: o marcador começa mais longe.
      const m = s.defensores.find((d) => d.tipo === 'marcador');
      if (m) {
        const k = (1 + (velocidade - 50) / 130) * (1 + sintonia * 0.12) * (1 - cerco(p) * J.cerco.perto);
        m.x = s.bola.x + (m.x - s.bola.x) * k; m.z = s.bola.z + (m.z - s.bola.z) * k;
      }
      // O segundo homem fecha um lado do gol: é chutar no outro, ou por cima dele.
      if (c.tipo === 'rolando' && s.defensores.length < 2) {
        const r = new Rng(derivar(c.seed, 71));
        if (r.next() < cerco(p) * J.cerco.segundo) s.defensores.push({ tipo: 'barreira', x: s.bola.x * 0.5 + r.sinal() * r.entre(0.5, 1.4), z: s.bola.z * 0.52, altura: T.defensor.altura, pulo: 9 });
      }
      return { ...s, ...base };
    }
  }
}

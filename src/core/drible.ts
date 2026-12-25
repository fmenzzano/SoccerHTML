import { T, porAtributo } from '../config/tuning';
import { criarSituacao } from './cenarios';
import { posicaoBase } from './goleiro';
import { Rng, derivar } from './rng';
import type { Ponto } from './gesto';
import type { Atributos, Defensor, NomeDrible, Situacao } from './tipos';

export type { NomeDrible };

export function criarDrible(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 17));
  const x = rng.entre(-5, 5), z = rng.entre(21, 25), d = Math.hypot(x, z);
  const g = posicaoBase(x, z, 1.2);
  return {
    tipo: 'drible', seed, bola: { x, z, vx: 0, vz: -1.5 }, goleiro: { nivel, x: g.x, z: g.z },
    defensores: [{ tipo: 'zaga', x: x - (x / d) * 3, z: z - (z / d) * 3, altura: T.defensor.altura, pulo: 9 }],
    vento: 0, temAnel: false, bote: { lado: rng.sinal(), quando: rng.entre(0.55, 1.25) },
  };
}

const A_FRENTE = 3;
/** Marcador de pé entre a bola e o gol. */
const aFrente = (x: number, z: number, longe = A_FRENTE): Defensor => { const d = Math.hypot(x, z); return { tipo: 'zaga', x: x - (x / d) * longe, z: z - (z / d) * longe, altura: T.defensor.altura, pulo: 9 }; };
/** Quantos marcadores aparecem no lance. No ataque, quase sempre sobra o chute no fim. */
export function quantosMarcadores(seed: number, meio = false): number {
  const r = new Rng(derivar(seed, 61)).next(), [um, dois] = meio ? T.drible.filaMeio : T.drible.fila;
  return r < um ? 1 : r < um + dois ? 2 : 3;
}
/** Vários marcadores, um atrás do outro. Começa mais longe: cada drible certo aproxima do gol. */
export function criarFila(seed: number, nivel: number, total: number, meio = false): Situacao {
  const s = meio ? criarDribleMeio(seed, nivel) : criarDrible(seed, nivel);
  if (total < 2) return s;
  const x = s.bola.x * 0.8, z = s.bola.z + (meio ? 0 : T.drible.filaRecuo[total - 2]!), g = posicaoBase(x, z, meio ? 2 : 1.2), livre = -s.bote!.lado;
  // O segundo espera onde o primeiro drible deve terminar.
  return { ...s, bola: { ...s.bola, x, z }, goleiro: { nivel, x: g.x, z: g.z }, fila: { vez: 0, total }, defensores: Array.from({ length: total }, (_, i) => aFrente(x + (i % 2 ? livre * DRIBLES.corte.sai : 0), z - i * ENTRE)) };
}
/** Metros entre um marcador e o seguinte. */
const ENTRE = 6.6;
/** Perto demais do gol ninguém mais sai no bote: é hora de bater. */
const PERTO = 14;
export function temMais(s: Situacao, lado: 1 | -1, d: NomeDrible): boolean {
  return !!s.fila && s.fila.vez + 1 < s.fila.total && (!!s.meio || depoisDaBola(s, lado, d).z >= PERTO);
}
const depoisDaBola = (s: Situacao, lado: 1 | -1, d: NomeDrible) => ({ x: s.bola.x + lado * DRIBLES[d].sai, z: s.bola.z - DRIBLES[d].anda });
/** Passou por um: o próximo da fila sai para o bote, mais rápido que o anterior. */
export function proximoMarcador(s: Situacao, lado: 1 | -1, d: NomeDrible): Situacao {
  const { x, z } = depoisDaBola(s, lado, d), seed = derivar(s.seed, 70), rng = new Rng(derivar(seed, 17)), vez = s.fila!.vez + 1, g = posicaoBase(x, z, s.meio ? 2 : 1.2), bote = { lado: rng.sinal(), quando: rng.entre(0.5, 0.95) };
  return { ...s, seed, bola: { x, z, vx: 0, vz: -1.5 }, goleiro: { ...s.goleiro, x: g.x, z: g.z }, bote, fila: { ...s.fila!, vez }, defensores: s.defensores.map((m, i) => (i < vez ? m : aFrente(x - (i > vez ? bote.lado * DRIBLES.corte.sai : 0), z - (i - vez) * ENTRE))) };
}
/** Desiste da fila e bate dali, com um toque para o lado livre. O goleiro esperava outro drible e está adiantado. Quem já passou corre atrás; quem sobrou fica no caminho. `gente`: onde cada um está agora. */
export function baterDaFila(s: Situacao, bola: { x: number; z: number }, gente: readonly { x: number; z: number }[]): Situacao {
  const p = criarSituacao('rolando', derivar(s.seed, 43), s.goleiro.nivel, 'normal'), g = posicaoBase(bola.x, bola.z, T.drible.goleiroSurpreso);
  return { ...p, ...(s.nivelTime === undefined ? {} : { nivelTime: s.nivelTime }), bola: { ...bola, vx: -s.bote!.lado * 1.8, vz: -1.6 }, goleiro: { nivel: s.goleiro.nivel, x: g.x, z: g.z }, defensores: gente.map((m, i) => ({ tipo: i < s.fila!.vez ? 'marcador' : 'barreira', x: m.x, z: m.z, altura: T.defensor.altura, pulo: 9 })) };
}

/** No meio-campo: passou pelo marcador, o time sobe com você. */
export function criarDribleMeio(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 29)), s = criarDrible(seed, nivel), x = rng.entre(-13, 13), z = rng.entre(43, 49), d = Math.hypot(x, z), g = posicaoBase(x, z, 2);
  return { ...s, meio: true, bola: { ...s.bola, x, z }, goleiro: { nivel, x: g.x, z: g.z }, defensores: s.defensores.map((m) => ({ ...m, x: x - (x / d) * 3, z: z - (z / d) * 3 })) };
}

/** Repertório: cada drible aparece quando o atributo Drible chega no nível. */
export interface Drible { nome: string; nivel: number; gesto: string; efeito: string; /** Segundos da finta. */ tempo: number; /** Onde a bola termina, contado do começo: para o lado e para a frente. */ sai: number; anda: number; /** Vai por dentro do marcador, no lado do bote. */ porDentro?: boolean }
export const DRIBLES: Record<NomeDrible, Drible> = {
  corte: { nome: 'Corte', nivel: 0, gesto: 'Depois do bote, arraste para o lado livre', efeito: 'O básico que funciona', tempo: 0.74, sai: 1.7, anda: 4.2 },
  pedalada: { nome: 'Pedalada', nivel: 60, gesto: 'Antes do bote, arraste para onde quer sair', efeito: 'Quase sempre ele cai para o outro lado', tempo: 0.74, sai: 1.7, anda: 4.2 },
  caneta: { nome: 'Caneta', nivel: 68, gesto: 'Depois do bote, arraste curto para cima', efeito: 'Entre as pernas: sai mais perto do gol', tempo: 0.85, sai: 1.25, anda: 5.6, porDentro: true },
  carretilha: { nome: 'Carretilha', nivel: 75, gesto: 'Depois do bote, toque duas vezes na tela', efeito: 'Rola a bola na perna e joga por cima dos dois', tempo: 1.4, sai: 1.25, anda: 5.8, porDentro: true },
  elastico: { nome: 'Elástico', nivel: 76, gesto: 'Arraste para o mesmo lado do bote', efeito: 'A bola vai e volta: o lado errado vira drible', tempo: 0.95, sai: 1.8, anda: 4.6 },
  carretilha2: { nome: 'Carretilha do Neymar', nivel: 80, gesto: 'Depois do bote, toque duas vezes na tela', efeito: 'Prende a bola nos dois pés e puxa de uma vez', tempo: 1.4, sai: 1.25, anda: 6.1, porDentro: true },
  roleta: { nome: 'Roleta', nivel: 84, gesto: 'Depois do bote, arraste para baixo', efeito: 'Gira em cima da bola e protege do marcador', tempo: 1.1, sai: 1.9, anda: 5 },
  chapeu: { nome: 'Chapéu', nivel: 92, gesto: 'Depois do bote, arraste longo para cima', efeito: 'Por cima dele: sai na cara do gol', tempo: 1.2, sai: 1.25, anda: 6.4, porDentro: true },
};
export const NOMES_DRIBLE = Object.keys(DRIBLES) as NomeDrible[];
/** Drible é técnica: cansaço encurta a reação, mas não faz esquecer o que você sabe. */
export const sabe = (a: Atributos, d: NomeDrible) => (a.repertorio ?? a.drible ?? 50) >= DRIBLES[d].nivel;
/** O drible mais novo que este nível já faz. */
export const melhorDrible = (nivel: number): NomeDrible => NOMES_DRIBLE.filter((d) => nivel >= DRIBLES[d].nivel).at(-1)!;
/** Lado em que a bola termina, conforme o lado do bote. */
export const ladoDaSaida = (d: NomeDrible, bote: 1 | -1): 1 | -1 => (DRIBLES[d].porDentro ? bote : bote === 1 ? -1 : 1);
/** O marcador fica 1,5 m à frente e 1,25 m para o lado do bote. */
const NO_MARCADOR = 1.5;
/** Fração da carretilha gasta com a bola ainda no pé, antes de ela subir. */
export const PREPARO = { carretilha: 0.4, carretilha2: 0.32 } as const;
const liso = (k: number) => k * k * (3 - 2 * k);
/** Caminho da bola na finta, `k` de 0 a 1: para o lado, para a frente e altura. */
export function bolaNaFinta(d: NomeDrible, k: number, lado: 1 | -1): { x: number; z: number; y: number } {
  // Os últimos 80 cm são da corrida que emenda no chute.
  const q = DRIBLES[d], fim = q.sai * lado, anda = q.anda - 0.8, sai = 1 - (1 - k) * (1 - k);
  if (d === 'elastico') { const vai = Math.sin((Math.min(1, k / 0.3) * Math.PI) / 2), volta = liso(Math.max(0, (k - 0.3) / 0.7)); return { x: -lado * 0.7 * vai * (1 - volta) + fim * volta, z: anda * k * k * (1.6 - 0.6 * k), y: 0 }; }
  if (d === 'roleta') { const solta = liso(Math.max(0, (k - 0.3) / 0.7)); return { x: fim * solta, z: anda * (0.3 * k + 0.7 * solta), y: 0 }; }
  if (d === 'carretilha' || d === 'carretilha2') {
    // Rola devagar, sobe por trás do corpo e cai do outro lado do marcador.
    const p = PREPARO[d], rola = 0.45, na = d === 'carretilha' ? 0.3 : 0, m = Math.min(1, k / p), y0 = na * liso(Math.max(0, (m - 0.5) / 0.5));
    if (k <= p) return { x: 0, z: rola * m, y: y0 };
    const u = (k - p) / (1 - p), z = rola + (anda - rola) * u ** 1.3;
    return { x: fim * liso(Math.min(1, (z - rola) / (NO_MARCADOR - rola))), z, y: na * (1 - u) + Math.sin(Math.PI * Math.min(1, u / 0.93)) * (d === 'carretilha' ? 2.6 : 3) };
  }
  if (q.porDentro) { const z = d === 'caneta' ? anda * sai : anda * k; return { x: fim * Math.min(1, z / NO_MARCADOR), z, y: d === 'chapeu' ? Math.sin(Math.PI * Math.min(1, k / 0.9)) * 2.6 : 0 }; }
  return { x: fim * sai, z: anda * k, y: 0 };
}

export function janelaDrible(a: Atributos, nivel: number): number {
  const k = Math.max(0, Math.min(1, (nivel - 40) / 50));
  return porAtributo(T.drible.janela, a.drible ?? 50) * (1 - k * (1 - T.drible.marcadorForte));
}

/** Tempo de reação contra o marcador da vez: na fila, cada um dá menos espaço que o anterior. */
export const janelaDaVez = (a: Atributos, s: Situacao) => janelaDrible(a, s.goleiro.nivel) * (1 - T.drible.filaAperta * (s.fila?.vez ?? 0));

export type Puxada = 1 | -1 | 'curto' | 'longo' | 'baixo' | 'duplo';
/** Lê o arraste do drible. Vale o movimento recente: descansar o dedo antes não estraga o gesto. `null`: ainda não dá para saber. */
export function lerPuxada(pts: readonly Ponto[], altura: number, soltou: boolean, temChapeu: boolean): Puxada | null {
  const u = pts[pts.length - 1];
  if (!u) return null;
  const perto = soltou ? 14 : 22, recente = pts.find((p) => u.t - p.t <= 0.3) ?? u;
  // Dedo devagar, ou celular engasgando: aí vale o traço inteiro.
  const a = Math.hypot(u.x - recente.x, u.y - recente.y) >= perto ? recente : pts[0]!, dx = u.x - a.x, dy = u.y - a.y;
  if (Math.hypot(dx, dy) < perto) return null;
  // O dedão faz arco: na diagonal, vale o lado.
  if (Math.abs(dx) >= Math.abs(dy) * 0.7) return dx > 0 ? 1 : -1;
  if (dy > 0) return 'baixo';
  if (!temChapeu) return 'curto';
  return pts[0]!.y - u.y > 0.2 * altura ? 'longo' : soltou ? 'curto' : null;
}

/** Chance de o marcador cair na finta feita antes do bote dele. */
export function chanceDeCompra(a: Atributos, nivel: number): number {
  return porAtributo(T.drible.compra, a.drible ?? 50) - Math.max(0, Math.min(1, (nivel - 40) / 50)) * T.drible.marcadorEsperto;
}
export interface Finta { ok: boolean; qual: NomeDrible; /** Para onde você sai. */ sai: 1 | -1; /** Para onde o marcador vai. */ bote: 1 | -1; causa: string }
/** Toda puxada vira um movimento: ou passa, ou perde a bola. `noBote`: o marcador já se jogou. Drible que você não sabe vira corte. */
export function decidirFinta(s: Situacao, a: Atributos, q: Puxada, noBote: boolean): Finta {
  const b = s.bote!.lado, livre = b === 1 ? -1 : 1, d: NomeDrible | null = q === 'curto' ? 'caneta' : q === 'longo' ? 'chapeu' : q === 'baixo' ? 'roleta' : q === 'duplo' ? (sabe(a, 'carretilha2') ? 'carretilha2' : 'carretilha') : null, certo = { ok: true, bote: b, causa: '' };
  if (noBote) {
    if (d) return sabe(a, d) ? { ...certo, qual: d, sai: ladoDaSaida(d, b) } : { ...certo, qual: 'corte', sai: livre };
    if (q === livre) return { ...certo, qual: 'corte', sai: livre };
    return sabe(a, 'elastico') ? { ...certo, qual: 'elastico', sai: livre } : { ok: false, qual: 'corte', sai: b, bote: b, causa: 'Foi para cima do marcador' };
  }
  const caiu = new Rng(derivar(s.seed, 53)).next() < chanceDeCompra(a, s.goleiro.nivel);
  if (d && sabe(a, d)) return caiu ? { ...certo, qual: d, sai: ladoDaSaida(d, b) } : { ok: false, qual: 'corte', sai: livre, bote: livre, causa: 'Cedo demais: ele esperou' };
  const sai = d ? (derivar(s.seed, 54) % 2 ? 1 : -1) : (q as 1 | -1), pedala = !d && sabe(a, 'pedalada'), contra = sai === 1 ? -1 : 1;
  if (b !== sai || (pedala && caiu)) return { ok: true, qual: pedala ? 'pedalada' : 'corte', sai, bote: contra, causa: '' };
  return { ok: false, qual: pedala ? 'pedalada' : 'corte', sai, bote: sai, causa: pedala ? 'Ele não caiu na pedalada' : 'Cedo demais: ele adivinhou o lado' };
}

/** Depois da finta: chute de bola rolando, mais perto, com o marcador batido. */
export function depoisDoDrible(s: Situacao, lado: 1 | -1, d: NomeDrible = 'corte'): Situacao {
  const p = criarSituacao('rolando', derivar(s.seed, 41), s.goleiro.nivel, 'normal');
  const x = s.bola.x + lado * DRIBLES[d].sai, z = s.bola.z - DRIBLES[d].anda;
  const g = posicaoBase(x, z, 0.9);
  return { ...p, ...(s.nivelTime === undefined ? {} : { nivelTime: s.nivelTime }), bola: { x, z, vx: lado * 0.3, vz: -2.2 }, goleiro: { nivel: s.goleiro.nivel, x: g.x, z: g.z }, defensores: [{ tipo: 'marcador', x: x - lado * (DRIBLES[d].porDentro ? 2.6 : 3), z: z + 3.4, altura: T.defensor.altura, pulo: 9 }] };
}

export function criarPenalti(seed: number, nivel: number): Situacao {
  const rng = new Rng(derivar(seed, 19));
  const r = rng.next();
  return {
    tipo: 'penalti', seed, bola: { x: 0, z: 11, vx: 0, vz: 0 }, goleiro: { nivel, x: 0, z: 0.15 }, defensores: [], vento: 0, temAnel: false,
    palpite: r < 0.12 ? { x: 0, y: 1.1 } : { x: (r < 0.56 ? -1 : 1) * rng.entre(2.0, 2.9), y: rng.entre(0.3, 1.5) },
  };
}

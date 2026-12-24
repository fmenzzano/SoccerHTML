import type { Partida, Posicao } from '../core/partida';
import type { Situacao } from '../core/tipos';
import type { FimCobranca } from '../data/textos';

/**
 * A jogada que se vê no campinho. É só encenação: quem decide é `core/partida`, a cada minuto.
 * Aqui os 22 correm e a bola passa de pé em pé sem nunca parar entre um minuto e outro.
 */
export const VISTA = { x: -3, l: 106, a: 64 };
/** Do minuto do gol até a bola bater na rede, em ms. O placar só vira depois. */
export const ATE_A_REDE = 1250;
export const EU = 6;
/** Boca do túnel, na lateral de baixo, à direita. */
export const TUNEL = { x: 84, y: 62 };
type Lado = 0 | 1;
export interface Jogador { x: number; y: number; vx: number; vy: number; passo: number; giro: number }
interface Voo { x0: number; y0: number; x1: number; y1: number; t: number; dura: number; alto: number; lado: Lado; i: number }
export interface Cena { p: Partida; sit: Situacao | null }
export type Desfecho = 'gol' | 'fora' | 'defesa';

const FORM = [[4, 32], [20, 12], [18, 27], [18, 41], [20, 54], [38, 20], [36, 34], [40, 48], [56, 14], [60, 33], [56, 52]] as const;
const MEU_X: Record<Posicao, number> = { recuado: 32, meio: 46, avancado: 60 };
/** Metros da cena para o campinho: atacamos para a direita. */
export const noMapa = (q: { x: number; z: number }): [number, number] => [98 - q.z * 0.914, 32 + q.x * 0.88];
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Cobrança da disputa vista de cima, em segundos: caminhada até a bola, respiro, corrida e voo. */
export const PENAL = { anda: 1.7, respira: 2.45, bate: 2.95, chega: 3.4, fim: 4.7 };
interface Cobranca { lado: Lado; i: number; fim: FimCobranca; t: number; canto: -1 | 1; pula: -1 | 1; de: [number, number]; bateu: boolean; foi: boolean }
/** Quem bate, na ordem. No nosso time o terceiro é você. */
const ORDEM: [number[], number[]] = [[9, 8, EU, 10, 7, 5, 4, 3, 2, 1], [9, 10, 8, 7, 5, 6, 4, 3, 2, 1]];
export const batedor = (lado: Lado, n: number): number => ORDEM[lado][n % 10]!;
const MARCA_X = 87.95;

export class Jogada {
  times: [Jogador[], Jogador[]];
  bola = { x: 50, y: 32, z: 0 };
  rastro: { x: number; y: number }[] = [];
  zoom = 1; foco: [number, number] = [50, 32];
  /** 0 a 1: quanto a rede balança, e em qual gol. */
  rede = 0; ladoRede: Lado = 0;
  festa: { lado: Lado; i: number; t: number } | null = null;
  private dono: { lado: Lado; i: number } | null = { lado: 0, i: 9 };
  private voo: Voo | null = null;
  private espera = 0.4;
  private roteiro: { lado: Lado; fim: Desfecho; i: number; etapa: number; t: number; y: number } | null = null;
  private t = 0;
  private cobranca: Cobranca | null = null;
  /** Goleiro que está no gol agora. */
  private defende: Lado = 1;
  /** Segundos desde o apito final. */
  apito = -1;
  private acabou = false;
  private fila: number[] = [];
  private sorteio: number;

  constructor(public cena: Cena) {
    this.sorteio = (cena.p.seed % 9973) + 1;
    const time = (lado: Lado) => FORM.map((_, i): Jogador => { const [x, y] = this.lugar(lado, i); return { x, y, vx: 0, vy: 0, passo: i, giro: lado ? Math.PI : 0 }; });
    this.times = [time(0), time(1)];
  }

  /** Sorteio próprio da encenação: não interfere no do jogo. */
  private acaso(): number { this.sorteio = (this.sorteio * 16807) % 2147483647; return this.sorteio / 2147483647; }

  /** Fim de jogo: param, se juntam perto da lateral e saem andando para o túnel, no canto de baixo. */
  encerrar(): void { this.acabou = true; }
  private apitar(): void {
    this.apito = 0; this.festa = null; this.voo = null; this.dono = null; this.bola.z = 0;
    // Quem está mais perto do túnel puxa a fila.
    const todos = this.times.flatMap((time, l) => time.map((q, i) => ({ k: l * 11 + i, d: Math.hypot(q.x - TUNEL.x, q.y - TUNEL.y) }))).sort((a, b) => a.d - b.d);
    todos.forEach((q, n) => { this.fila[q.k] = n; });
  }
  private saida(lado: Lado, i: number): [number, number] {
    const n = this.fila[lado * 11 + i]!, vai = this.apito - 0.9 - n * 0.035;
    // Cada um no seu lugar da roda, em duas voltas, e depois a fila de dois em dois.
    if (vai < 0) { const fora = n % 2, a = (n / 22) * Math.PI * 2; return [70 + Math.cos(a) * (fora ? 11 : 6), 44 + Math.sin(a) * (fora ? 9.5 : 5)]; }
    return [TUNEL.x + (n % 2 ? 1.9 : -1.9), TUNEL.y + 6];
  }
  /** Mostra uma cobrança já decidida em `core/partida`. */
  cobrar(lado: Lado, n: number, fim: FimCobranca): void {
    const i = batedor(lado, n), q = this.times[lado][i]!, canto = this.acaso() < 0.5 ? -1 : 1;
    this.voo = null; this.dono = null; this.roteiro = null; this.festa = null; this.rede = 0; this.defende = lado ? 0 : 1;
    this.cobranca = { lado, i, fim, t: 0, canto, pula: fim === 'defesa' || this.acaso() < 0.3 ? canto : (-canto as -1 | 1), de: [q.x, q.y], bateu: false, foi: false };
  }
  private passoCobranca(c: Cobranca, dt: number): void {
    c.t += dt;
    const b = this.bola, q = this.times[c.lado][c.i]!, g = this.times[c.lado ? 0 : 1][0]!, liso = (k: number) => k * k * (3 - 2 * k);
    const por = (j: Jogador, x: number, y: number, giro: number) => { j.vx = (x - j.x) / dt; j.vy = (y - j.y) / dt; j.x = x; j.y = y; j.passo += Math.hypot(j.vx, j.vy) * dt * 1.15; j.giro = giro; };
    const px = MARCA_X - 6, py = 32 - c.canto * 1.6;
    if (c.t < PENAL.respira) { const k = liso(Math.min(1, c.t / PENAL.anda)); por(q, c.de[0] + (px - c.de[0]) * k, c.de[1] + (py - c.de[1]) * k, k < 1 ? Math.atan2(py - c.de[1], px - c.de[0]) : Math.atan2(32 - py, MARCA_X - px)); b.x = MARCA_X; b.y = 32; b.z = 0; }
    else if (c.t < PENAL.bate) { const k = ((c.t - PENAL.respira) / (PENAL.bate - PENAL.respira)) ** 1.4; por(q, px + (MARCA_X - 1.5 - px) * k, py + (32 - py) * k, Math.atan2(32 - py, MARCA_X - px)); }
    else {
      const voa = PENAL.chega - PENAL.bate, k = Math.min(1, (c.t - PENAL.bate) / voa), depois = Math.max(0, c.t - PENAL.chega);
      const [x1, y1] = c.fim === 'gol' ? [100, 32 + c.canto * 2.9] : c.fim === 'defesa' ? [96.4, 32 + c.canto * 2.6] : c.fim === 'trave' ? [97.6, 32 + c.canto * 4.1] : [105, 32 + c.canto * 2.4];
      c.bateu = true;
      if (k < 1) { b.x = MARCA_X + (x1 - MARCA_X) * k; b.y = 32 + (y1 - 32) * k; b.z = c.fim === 'cima' ? k * 5 : Math.sin(k * Math.PI) * 0.8; }
      else if (c.fim === 'cima') { b.x = x1 + depois * 14; b.y = y1; b.z = 5 + depois * 3; }
      // Espalmada e trave: a bola volta para o campo e morre.
      else if (c.fim !== 'gol') { const e = 1 - Math.exp(-depois * 2.6); b.x = x1 - e * (c.fim === 'trave' ? 13 : 7); b.y = y1 + c.canto * e * (c.fim === 'trave' ? 5 : 8); b.z = Math.abs(Math.sin(depois * 7)) * 1.2 * (1 - e); }
      else { b.x = x1; b.y = y1; b.z = 0; }
      if (k >= 1 && !c.foi) { c.foi = true; if (c.fim === 'gol') { this.rede = 1; this.ladoRede = 0; } }
      // Quem marca corre para a lateral; quem perde fica parado olhando.
      const e = c.fim === 'gol' ? 1 - Math.exp(-depois * 1.6) : 0; por(q, MARCA_X - 1.5 + Math.min(1, k * 2) * 0.9 - e * 8, 32 - e * c.canto * 11, e > 0 && c.t < PENAL.fim - 0.2 ? Math.atan2(-c.canto * 11, -8) : 0);
    }
    const p = Math.max(0, Math.min(1, (c.t - PENAL.bate - 0.05) / 0.36)), pulo = 1 - (1 - p) ** 2;
    // Antes do chute o goleiro dança na linha; o pulo deixa o corpo deitado para o canto.
    por(g, 97.2 - pulo * (c.fim === 'defesa' ? 0.5 : 0), 32 + (p > 0 ? c.pula * pulo * 2.7 : Math.sin(this.t * 4.2) * 0.8), Math.PI - c.pula * pulo * 1.1);
    if (c.t >= PENAL.fim) this.cobranca = null;
  }
  /** Os times abraçados no meio-campo, o outro goleiro fora da área. */
  private naDisputa(lado: Lado, i: number): [number, number] {
    if (i === 0) return lado === this.defende ? [97.2, 32 + Math.sin(this.t * 2) * 0.6] : [80, 55];
    const n = Math.floor((i - 1) / 2) * 3.4 + 3;
    return [50.5 + (i % 2) * 3, lado ? 32 + n : 32 - n];
  }

  finalizar(lado: Lado, fim: Desfecho): void {
    if (this.cena.sit || this.apito >= 0) return;
    this.festa = null;
    this.roteiro = { lado, fim, i: 8 + Math.floor(this.acaso() * 3), etapa: 0, t: 0, y: 32 + (this.acaso() - 0.5) * 24 };
    this.passar(lado, this.roteiro.i, 0.5, this.naArea(this.roteiro));
  }
  private naArea(r: { lado: Lado; y: number }): [number, number] { return [r.lado ? 16 : 84, r.y]; }

  private lugar(lado: Lado, i: number): [number, number] {
    if (this.apito >= 0) return this.saida(lado, i);
    const { p, sit } = this.cena, s = lado ? -1 : 1;
    if (p.disputa) { if (sit && !lado && i === EU) return [MARCA_X - 6, 30.6]; return this.naDisputa(lado, i); }
    if (sit) {
      if (!lado && i === EU) { const [x, y] = noMapa(sit.bola); return [x - 2.6, y]; }
      const k = lado ? (i === 0 ? sit.goleiro : sit.defensores[i - 1]) : i >= 8 ? sit.companheiros?.[i - 8] : undefined;
      if (k) return noMapa(k);
    }
    const f = this.festa;
    if (f) {
      if (f.lado === lado && i > 0) { const canto = lado ? 9 : 91, a = i * 2.1; return [canto + Math.cos(a) * (i === f.i ? 0 : 5) * s * -1, 8 + Math.abs(Math.sin(a)) * (i === f.i ? 0 : 6)]; }
      const [x, y] = FORM[i]!; return lado ? [100 - x * 0.8, y] : [x * 0.8, y];
    }
    const [fx0, fy] = !lado && i === EU ? [MEU_X[p.posicao] - 8, 34] : FORM[i]!;
    if (i === 0) return [lado ? 100 - fx0 : fx0, 32 + (this.bola.y - 32) * 0.12];
    const b = sit ? 0.55 : lim((this.bola.x - 50) / 44, -1, 1);
    // Cada um tem o seu compasso: ninguém anda em bloco nem para de vez.
    const ox = Math.sin(this.t * 0.55 + i * 2.3 + lado) * 2.6, oy = Math.cos(this.t * 0.43 + i * 1.7 + lado * 2) * 2.6;
    const x = lim(fx0 + 8 + b * s * 19 + ox, 5, 95), y = lim(fy + (this.bola.y - 32) * 0.26 + oy, 4, 60);
    return [lado ? 100 - x : x, y];
  }

  private passar(lado: Lado, i: number, dura: number, onde?: [number, number], alto = 0): void {
    const q = this.times[lado][i]!, b = this.bola;
    // A bola vai para onde o companheiro vai estar.
    const [x1, y1] = onde ?? [lim(q.x + q.vx * dura * 0.8, 3, 97), lim(q.y + q.vy * dura * 0.8, 3, 61)];
    this.voo = { x0: b.x, y0: b.y, x1, y1, t: 0, dura, alto, lado, i }; this.dono = null;
  }

  private decidir(): void {
    const { p } = this.cena, d = this.dono!, quer: Lado = p.bola >= 0 ? 0 : 1, alvoX = 50 + p.bola * 40, eu = this.times[d.lado][d.i]!;
    let melhor = -1, nota = 1e9;
    this.times[quer].forEach((q, i) => {
      if ((quer === d.lado && i === d.i) || (i === 0 && Math.abs(p.bola) < 0.8) || (!quer && i === EU && p.min < p.entra)) return;
      const dist = Math.hypot(q.x - eu.x, q.y - eu.y);
      // Quem rouba está perto; quem recebe está à distância de um passe e mais perto de onde o jogo pede.
      const n = quer === d.lado ? Math.abs(q.x - alvoX) + Math.abs(dist - 17) * 0.45 + this.acaso() * 14 : dist;
      if (n < nota) { nota = n; melhor = i; }
    });
    const q = this.times[quer][melhor]!, dist = Math.hypot(q.x - eu.x, q.y - eu.y);
    this.passar(quer, melhor, lim(dist / 46, 0.16, 0.85), undefined, dist > 30 ? 5 : 0);
  }

  passo(dt: number): void {
    this.t += dt; if (this.apito >= 0) this.apito += dt;
    // Um gol no último minuto termina de ser visto antes.
    else if (this.acabou && !this.roteiro && !this.cobranca && !(this.festa && this.festa.t < 1.4)) this.apitar();
    const { sit, p } = this.cena, b = this.bola, r = this.roteiro, penal = !!p.disputa && this.apito < 0;
    if (sit && penal) this.defende = 1;
    if (this.cobranca) this.passoCobranca(this.cobranca, dt);
    else if (penal) { this.voo = null; this.dono = null; this.festa = null; this.roteiro = null; const k = 1 - Math.exp(-dt * 6); b.x += (MARCA_X - b.x) * k; b.y += (32 - b.y) * k; b.z *= 1 - k; }
    const cobra = this.cobranca;
    if (this.rede > 0) this.rede = Math.max(0, this.rede - dt * 0.9);
    if (this.festa) { this.festa.t += dt; if (this.festa.t > 2.6) { this.festa = null; b.x = 50; b.y = 32; this.dono = { lado: 0, i: 9 }; this.espera = 0.5; } }
    if (r) {
      r.t += dt;
      if (r.etapa === 0 && r.t > 0.82) {
        r.etapa = 1; r.t = 0;
        const fundo = r.lado ? 0 : 100, lado = this.acaso() < 0.5 ? -1 : 1;
        const [x, y, alto] = r.fim === 'gol' ? [r.lado ? -0.6 : 100.6, 32 + lado * (1 + this.acaso() * 1.7), 1.2] : r.fim === 'fora' ? [fundo + (r.lado ? -3 : 3), 32 + lado * (4.6 + this.acaso() * 3), 4] : [r.lado ? 4 : 96, 32 + lado * 2.4, 1];
        this.voo = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, dura: 0.43, alto, lado: r.lado ? 0 : 1, i: 0 }; this.dono = null;
      } else if (r.etapa === 1 && r.t > 0.43) {
        if (r.fim === 'gol') { b.x = this.voo?.x1 ?? b.x; b.y = this.voo?.y1 ?? b.y; b.z = 0; this.rede = 1; this.ladoRede = r.lado; this.festa = { lado: r.lado, i: r.i, t: 0 }; this.voo = null; }
        this.roteiro = null; this.espera = 0.9;
      }
    }
    if (sit && !penal) {
      const [x, y] = noMapa(sit.bola);
      if (!this.voo && Math.hypot(b.x - x, b.y - y) > 0.4) this.voo = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, dura: 0.55, alto: 2, lado: 0, i: EU };
    }
    const v = this.voo;
    if (v) {
      v.t += dt;
      const k = Math.min(1, v.t / v.dura), e = 1 - (1 - k) ** 1.5;
      b.x = v.x0 + (v.x1 - v.x0) * e; b.y = v.y0 + (v.y1 - v.y0) * e; b.z = Math.sin(k * Math.PI) * v.alto;
      if (k >= 1 && r?.etapa !== 1) { b.z = 0; this.voo = null; if (!this.festa && !sit) { this.dono = { lado: v.lado, i: v.i }; this.espera = 0.3 + this.acaso() * 0.75; } }
    } else if (this.dono && !sit) {
      const q = this.times[this.dono.lado][this.dono.i]!, k = 1 - Math.exp(-dt * 14);
      b.x += (q.x + Math.cos(q.giro) * 1.9 - b.x) * k; b.y += (q.y + Math.sin(q.giro) * 1.9 - b.y) * k;
      this.espera -= dt;
      if (this.espera <= 0 && !r && !this.festa) this.decidir();
    }
    // Quem está mais perto aperta quem tem a bola.
    const perto = (lado: Lado) => { let m = 1, d = 1e9; this.times[lado].forEach((q, i) => { const e = Math.hypot(q.x - b.x, q.y - b.y); if (i && e < d) { d = e; m = i; } }); return m; };
    const cacador: [number, number] = this.festa || sit || r || penal || this.apito >= 0 ? [-1, -1] : [perto(0), perto(1)];
    this.times.forEach((time, l) => time.forEach((q, i) => {
      const lado = l as Lado;
      if (cobra && ((cobra.lado === lado && cobra.i === i) || (cobra.lado !== lado && i === 0))) return;
      let [x, y] = this.lugar(lado, i);
      if (r && r.lado === lado && r.i === i) [x, y] = this.naArea(r);
      else if (r && r.lado !== lado && i === 0 && r.etapa === 1) y = r.fim === 'defesa' ? v?.y1 ?? y : 32 - ((v?.y1 ?? 32) - 32);
      else if (v && !sit && v.lado === lado && v.i === i && !r) { x = v.x1; y = v.y1; }
      else if (this.dono?.lado === lado && this.dono.i === i && i) x += lado ? -6 : 6;
      else if (cacador[lado] === i && this.dono?.lado !== lado) { x = b.x + (lado ? 2 : -2); y = b.y; }
      const w = r || sit ? 5.2 : this.apito >= 0 ? 3.4 : 2.7, ax = (x - q.x) * w * w - q.vx * 2 * w, ay = (y - q.y) * w * w - q.vy * 2 * w;
      q.vx += ax * dt; q.vy += ay * dt;
      // Na saída ninguém anda por cima de ninguém.
      if (this.apito >= 0) for (const o of [...this.times[0], ...this.times[1]]) { const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy); if (d > 0.01 && d < 3.4) { const f = ((3.4 - d) * 60 * dt) / d; q.vx += dx * f; q.vy += dy * f; } }
      const vel = Math.hypot(q.vx, q.vy), max = r || sit ? 44 : this.apito >= 0 ? 27 : 19;
      if (vel > max) { q.vx *= max / vel; q.vy *= max / vel; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.passo += Math.min(vel, max) * dt * 1.15;
      const quer = vel > 1.5 ? Math.atan2(q.vy, q.vx) : Math.atan2(b.y - q.y, b.x - q.x), dif = Math.atan2(Math.sin(quer - q.giro), Math.cos(quer - q.giro));
      q.giro += dif * (1 - Math.exp(-dt * 9));
    }));
    const k = 1 - Math.exp(-dt * 4.5), alvo: [number, number, number] = this.apito >= 0 ? [72, 47, 1.35] : penal ? (cobra ? (cobra.t < PENAL.anda * 0.6 ? [76, 32, 1.5] : [88, 32, 2.3]) : sit ? [86, 32, 2] : [76, 32, 1.45]) : sit ? [...noMapa(sit.bola), 1.55] : r ? [r.lado ? 14 : 86, 32, 1.22] : [50, 32, 1];
    this.zoom += (alvo[2] - this.zoom) * k; this.foco[0] += (alvo[0] - this.foco[0]) * k; this.foco[1] += (alvo[1] - this.foco[1]) * k;
    this.rastro.push({ x: b.x, y: b.y - b.z }); if (this.rastro.length > 12) this.rastro.shift();
  }
}

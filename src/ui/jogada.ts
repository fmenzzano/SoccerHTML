import type { Partida, Posicao } from '../core/partida';
import type { Situacao } from '../core/tipos';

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
    else if (this.acabou && !this.roteiro && !(this.festa && this.festa.t < 1.4)) this.apitar();
    const { sit } = this.cena, b = this.bola, r = this.roteiro;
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
    if (sit) {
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
    const cacador: [number, number] = this.festa || sit || r || this.apito >= 0 ? [-1, -1] : [perto(0), perto(1)];
    this.times.forEach((time, l) => time.forEach((q, i) => {
      const lado = l as Lado;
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
    const k = 1 - Math.exp(-dt * 4.5), alvo: [number, number, number] = this.apito >= 0 ? [72, 47, 1.35] : sit ? [...noMapa(sit.bola), 1.55] : r ? [r.lado ? 14 : 86, 32, 1.22] : [50, 32, 1];
    this.zoom += (alvo[2] - this.zoom) * k; this.foco[0] += (alvo[0] - this.foco[0]) * k; this.foco[1] += (alvo[1] - this.foco[1]) * k;
    this.rastro.push({ x: b.x, y: b.y - b.z }); if (this.rastro.length > 12) this.rastro.shift();
  }
}

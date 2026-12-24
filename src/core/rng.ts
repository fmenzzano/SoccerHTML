/** Gerador com seed (mulberry32). Toda aleatoriedade do jogo passa por aqui. */
export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0;
  }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  entre(a: number, b: number): number {
    return a + (b - a) * this.next();
  }
  inteiro(a: number, b: number): number {
    return Math.floor(this.entre(a, b + 1));
  }
  sinal(): 1 | -1 {
    return this.next() < 0.5 ? -1 : 1;
  }
  escolher<T>(lista: readonly T[]): T {
    return lista[Math.floor(this.next() * lista.length)] as T;
  }
  gauss(): number {
    const u = 1 - this.next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * this.next());
  }
}

/** Mistura uma seed com um índice, para lances independentes da mesma série. */
export function derivar(seed: number, i: number): number {
  let h = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

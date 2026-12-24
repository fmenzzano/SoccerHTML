import { T } from '../config/tuning';

export interface Ponto { x: number; y: number; /** segundos */ t: number }

export interface Gesto {
  cancelado: boolean;
  fimX: number;
  fimY: number;
  /** 0 a 1, antes do limite do atributo. */
  forca: number;
  /** -1 a 1. Positivo: traço abre para a direita. */
  efeito: number;
  /** Alturas de tela. */
  comprimento: number;
  /** Alturas de tela por segundo, nos últimos 60% do traço. */
  velocidade: number;
}

export const AMOSTRAS = 24;

/** 24 pontos igualmente espaçados ao longo do traço, com tempo interpolado. */
export function reamostrar(pts: readonly Ponto[], n = AMOSTRAS): Ponto[] {
  const limpos: Ponto[] = [];
  for (const p of pts) {
    const u = limpos[limpos.length - 1];
    if (!u || Math.hypot(p.x - u.x, p.y - u.y) >= 1.5) limpos.push(p);
  }
  const primeiro = limpos[0];
  if (!primeiro) return [];
  const acum = [0];
  for (let i = 1; i < limpos.length; i++) {
    const a = limpos[i - 1]!, b = limpos[i]!;
    acum.push(acum[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = acum[acum.length - 1]!;
  const out: Ponto[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    if (total === 0) { out.push({ ...primeiro }); continue; }
    const s = (total * i) / (n - 1);
    while (j < limpos.length - 1 && acum[j]! < s) j++;
    const a = limpos[j - 1]!, b = limpos[j]!;
    const k = (s - acum[j - 1]!) / Math.max(1e-9, acum[j]! - acum[j - 1]!);
    out.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, t: a.t + (b.t - a.t) * k });
  }
  return out;
}

/** Suaviza o tremor do dedo, com as pontas fixas. */
export function suavizar(pts: Ponto[], voltas = 2): Ponto[] {
  let a = pts;
  for (let v = 0; v < voltas; v++) {
    a = a.map((p, i) => {
      const e = a[i - 1], d = a[i + 1];
      if (!e || !d) return p;
      return { x: (e.x + 2 * p.x + d.x) / 4, y: (e.y + 2 * p.y + d.y) / 4, t: p.t };
    });
  }
  return a;
}

export function lerGesto(brutos: readonly Ponto[], alturaTela: number): Gesto {
  const g = T.gesto;
  const vazio: Gesto = { cancelado: true, fimX: 0, fimY: 0, forca: 0, efeito: 0, comprimento: 0, velocidade: 0 };
  if (brutos.length < 2) return vazio;
  const p = suavizar(reamostrar(brutos));
  const ini = p[0]!, fim = p[p.length - 1]!;
  const dx = fim.x - ini.x, dy = fim.y - ini.y;
  const corda = Math.hypot(dx, dy);
  const comprimento = corda / alturaTela;
  // Curto demais, ou para baixo: desistiu do chute.
  if (comprimento < g.cancelar || dy > -0.3 * corda) return { ...vazio, comprimento };

  const corte = Math.floor((p.length - 1) * 0.4);
  let arco = 0;
  for (let i = corte + 1; i < p.length; i++) arco += Math.hypot(p[i]!.x - p[i - 1]!.x, p[i]!.y - p[i - 1]!.y);
  const dt = Math.max(0.008, fim.t - p[corte]!.t);
  const velocidade = arco / alturaTela / dt;

  // Desvio médio à direita da reta; 1,5× a média é o pico de um arco.
  const nx = -dy / corda, ny = dx / corda;
  let soma = 0;
  for (const q of p) soma += (q.x - ini.x) * nx + (q.y - ini.y) * ny;
  const desvio = ((soma / p.length) * 1.5) / corda;
  const mod = Math.min(1, Math.max(0, (Math.abs(desvio) - g.desvioMorto) / (g.desvioMax - g.desvioMorto)));

  return {
    cancelado: false,
    fimX: fim.x,
    fimY: fim.y,
    forca: Math.min(1, Math.max(0, (velocidade - g.velMin) / (g.velMax - g.velMin))),
    efeito: mod * Math.sign(desvio),
    comprimento,
    velocidade,
  };
}

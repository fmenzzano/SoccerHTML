import { criarSituacao } from '../src/core/cenarios';
import { Rng, derivar } from '../src/core/rng';
import { chutarRobo, type Robo } from '../src/core/robo';
import type { Atributos } from '../src/core/tipos';

export { ROBOS, chutarRobo, type Robo } from '../src/core/robo';

export function atributos(n: number): Atributos {
  return { finalizacao: n, forca: n, efeito: n, mentalidade: n };
}

export function serie(tipo: 'parada' | 'rolando' | 'falta', nAtr: number, nivel: number, robo: Robo, n: number, seed = 1) {
  const cont: Record<string, number> = {};
  const a = atributos(nAtr);
  let perto = 0;
  for (let i = 0; i < n; i++) {
    const s = criarSituacao(tipo, derivar(seed, i), nivel);
    const r = chutarRobo(s, a, robo, new Rng(derivar(seed + 9, i)));
    cont[r.desfecho] = (cont[r.desfecho] ?? 0) + 1;
    if (r.chegada && Math.hypot(r.chegada.x - r.comando.alvoX, r.chegada.y - r.comando.alvoY) < 1.2) perto++;
  }
  return { gol: (cont.gol ?? 0) / n, cont, n, perto: perto / n };
}

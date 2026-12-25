import { T, velocidadeForte } from '../src/config/tuning';
import { criarSituacao } from '../src/core/cenarios';
import { ajudarFalta } from '../src/core/falta';
import { avaliarContato, bolaEm, simular } from '../src/core/lance';
import { Rng, derivar } from '../src/core/rng';
import type { Atributos, Comando, Resultado, Situacao } from '../src/core/tipos';

/** Três níveis de dedo. Erro em metros no plano do gol; ritmo em segundos no anel. */
export const ROBOS = {
  iniciante: { erro: 0.6, ritmo: 0.16, forca: [0.4, 0.95], leGoleiro: 0.4, canto: 0.78, efeito: 0.12 },
  medio: { erro: 0.46, ritmo: 0.11, forca: [0.45, 0.9], leGoleiro: 0.65, canto: 0.82, efeito: 0.25 },
  experiente: { erro: 0.36, ritmo: 0.08, forca: [0.5, 0.84], leGoleiro: 0.75, canto: 0.84, efeito: 0.4 },
} as const;
export type Robo = keyof typeof ROBOS;

export function atributos(n: number): Atributos {
  return { finalizacao: n, forca: n, efeito: n, mentalidade: n };
}

export function chutarRobo(s: Situacao, a: Atributos, robo: Robo, rng: Rng): Resultado {
  const r = ROBOS[robo];
  const atraso = s.temAnel ? rng.gauss() * r.ritmo : 0;
  const tempoJogo = s.temAnel ? Math.max(0.02, (T.anel.duracao + atraso + 0.25) * T.tempo.camaraLenta) : 0;
  const b = bolaEm(s, tempoJogo);
  const leu = rng.next() < r.leGoleiro;
  // Quem lê o goleiro chuta no lado mais aberto; quem não lê escolhe um lado qualquer.
  const centro = (b.x / b.z) * s.goleiro.z;
  let lado = leu && Math.abs(s.goleiro.x - centro) > 0.3 ? -Math.sign(s.goleiro.x - centro) : rng.sinal();
  const porCima = s.tipo === 'falta' && leu && rng.next() < 0.75;
  // Falta: por cima da barreira, com força média para a bola cair a tempo.
  if (s.tipo === 'falta') lado = (porCima ? 1 : -1) * (Math.sign(b.x) || 1);
  const cavadinha = robo !== 'iniciante' && leu && s.goleiro.z > T.gesto.cavadinhaGoleiroZ;
  const xc = 3.66 * rng.entre(r.canto - 0.22, r.canto - 0.02) * lado;
  const alto = s.tipo === 'falta' ? porCima || rng.next() < 0.6 : rng.next() < 0.45;
  const c: Comando = {
    alvoX: (cavadinha ? lado * 1.6 : xc) + rng.gauss() * r.erro,
    alvoY: cavadinha ? 1.2 : Math.max(0.12, (alto ? rng.entre(1.4, 2.05) : rng.entre(0.2, 0.8)) + rng.gauss() * r.erro * 0.8),
    forca: porCima ? (rng.entre(20.5, 24) - T.chute.velFraca) / (velocidadeForte(a.forca) - T.chute.velFraca) : rng.entre(r.forca[0], r.forca[1]),
    efeito: rng.next() < r.efeito ? lado * rng.entre(0.3, 1) : 0,
    contato: s.temAnel ? avaliarContato(atraso) : 'bom',
    atrasoContato: atraso,
    cavadinha,
    tempoJogo,
  };
  // A mesma ajuda que o dedo recebe na falta.
  return simular(s, a, ajudarFalta(s, a, c));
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

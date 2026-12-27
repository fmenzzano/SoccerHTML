import { T, velocidadeForte } from '../config/tuning';
import { criarRebote } from './cenarios';
import { depoisDoDrible, janelaDaVez, proximoMarcador, sabe, temMais } from './drible';
import { ajudarFalta } from './falta';
import { avaliarContato, bolaEm, simular } from './lance';
import { etapasDe } from './partida';
import { companheiroEm, simularPasse } from './passe';
import type { Rng } from './rng';
import type { Atributos, Comando, Etapa, Resultado, Situacao } from './tipos';

/** Robôs que jogam com as mesmas regras do dedo: medem o balanceamento e são a máquina do amistoso. */
/** Três níveis de dedo. Erro em metros no plano do gol; ritmo em segundos no anel. */
export const ROBOS = {
  iniciante: { erro: 0.6, ritmo: 0.16, forca: [0.4, 0.95], leGoleiro: 0.4, canto: 0.78, efeito: 0.12 },
  medio: { erro: 0.46, ritmo: 0.11, forca: [0.45, 0.9], leGoleiro: 0.65, canto: 0.82, efeito: 0.25 },
  experiente: { erro: 0.36, ritmo: 0.08, forca: [0.5, 0.84], leGoleiro: 0.75, canto: 0.84, efeito: 0.4 },
} as const;
export type Robo = keyof typeof ROBOS;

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

/** Um lance inteiro da partida. `marca` recebe cada acerto e erro. */
export function jogarChance(s: Situacao, a: Atributos, robo: Robo, rng: Rng, marca: (k: string, ok: boolean) => void = () => undefined): Etapa[] {
  const r = ROBOS[robo];
  if (s.tipo === 'drible') {
    const reacao = 0.42 + rng.gauss() * 0.11 + (robo === 'iniciante' ? 0.22 : robo === 'medio' ? 0.1 : 0);
    const ok = reacao < janelaDaVez(a, s) && rng.next() > (robo === 'iniciante' ? 0.15 : 0.05);
    marca('drible', ok);
    if (!ok) return [{ tipo: 'drible', ok }];
    // Na fila, conta o que a bola andou até o bote: são vários, e a distância do chute muda.
    const q = s.fila ? { ...s, bola: { ...s.bola, z: s.bola.z + s.bola.vz * (s.bote!.quando + reacao) } } : s, lado = rng.sinal(), d = rng.next() < 0.5 ? 'corte' : sabe(a, 'chapeu') ? 'chapeu' : sabe(a, 'carretilha2') ? 'carretilha2' : sabe(a, 'carretilha') ? 'carretilha' : sabe(a, 'caneta') ? 'caneta' : 'corte';
    if (temMais(q, lado, d)) return [{ tipo: 'drible', ok }, ...jogarChance(proximoMarcador(q, lado, d), a, robo, rng, marca)];
    if (s.meio) return [{ tipo: 'drible', ok }];
    return [{ tipo: 'drible', ok }, ...jogarChance(depoisDoDrible(q, lado, d), a, robo, rng, marca)];
  }
  if (s.tipo === 'passe' || s.tipo === 'lancamento') {
    const m = s.companheiros![rng.next() < (robo === 'iniciante' ? 0.65 : 0.88) ? 0 : 1]!;
    const q = companheiroEm(m, s.tipo === 'passe' ? 1.1 : 1.6);
    const c: Comando = { alvoX: q.x + rng.gauss() * r.erro * 1.6, alvoY: q.z + rng.gauss() * r.erro * 2.2, forca: rng.entre(0.2, 0.7), efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.3 };
    const p = simularPasse(s, a, c), ok = p.desfecho === 'recebido';
    marca(s.meio ? 'passe no meio' : s.tipo, ok);
    if (!ok || !p.continua) return [{ tipo: 'passe', ok }];
    const g = simular(p.continua.sit, p.continua.atr, p.continua.comando).gol;
    marca('companheiro finaliza', g);
    return [{ tipo: 'passe', ok }, { tipo: 'companheiro', gol: g }];
  }
  const g = chutarRobo(s.tipo === 'penalti' ? s : s, a, robo, rng);
  marca(s.tipo, g.gol);
  if (g.rebote) {
    const g2 = chutarRobo(criarRebote(s, g.rebote), a, robo, rng);
    marca('rebote meu', g2.gol);
    return etapasDe(g2, false);
  }
  if (g.continua) marca('sobra do colega', simular(g.continua.sit, g.continua.atr, g.continua.comando).gol);
  return etapasDe(g, false);
}

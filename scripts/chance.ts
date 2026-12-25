/** Como cada robô resolve um lance da partida. */
import { criarRebote } from '../src/core/cenarios';
import { depoisDoDrible, janelaDaVez, proximoMarcador, sabe, temMais } from '../src/core/drible';
import { simular } from '../src/core/lance';
import { etapasDe } from '../src/core/partida';
import { companheiroEm, simularPasse } from '../src/core/passe';
import type { Rng } from '../src/core/rng';
import type { Atributos, Comando, Etapa, Situacao } from '../src/core/tipos';
import { ROBOS, chutarRobo, type Robo } from './robos';

/** Acertos e tentativas de cada tipo de lance. */
export const conta: Record<string, [number, number]> = {};
const marca = (k: string, ok: boolean) => { const c = (conta[k] ??= [0, 0]); c[1]++; if (ok) c[0]++; };

export function jogarChance(s: Situacao, a: Atributos, robo: Robo, rng: Rng): Etapa[] {
  const r = ROBOS[robo];
  if (s.tipo === 'drible') {
    const reacao = 0.42 + rng.gauss() * 0.11 + (robo === 'iniciante' ? 0.22 : robo === 'medio' ? 0.1 : 0);
    const ok = reacao < janelaDaVez(a, s) && rng.next() > (robo === 'iniciante' ? 0.15 : 0.05);
    marca('drible', ok);
    if (!ok) return [{ tipo: 'drible', ok }];
    // Na fila, conta o que a bola andou até o bote: são vários, e a distância do chute muda.
    const q = s.fila ? { ...s, bola: { ...s.bola, z: s.bola.z + s.bola.vz * (s.bote!.quando + reacao) } } : s, lado = rng.sinal(), d = rng.next() < 0.5 ? 'corte' : sabe(a, 'chapeu') ? 'chapeu' : sabe(a, 'carretilha2') ? 'carretilha2' : sabe(a, 'carretilha') ? 'carretilha' : sabe(a, 'caneta') ? 'caneta' : 'corte';
    if (temMais(q, lado, d)) return [{ tipo: 'drible', ok }, ...jogarChance(proximoMarcador(q, lado, d), a, robo, rng)];
    if (s.meio) return [{ tipo: 'drible', ok }];
    return [{ tipo: 'drible', ok }, ...jogarChance(depoisDoDrible(q, lado, d), a, robo, rng)];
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

/** Dilemas: situações que aparecem do nada entre dois jogos. A escolha é sua; a consequência é sorteada com seed. */
import { DILEMAS, type Dilema, type Efeito, type Saida } from '../data/dilemas';
import { XP_PONTO, type Carreira } from './carreira';
import { conferir, somar } from './conquistas';
import { Rng, derivar } from './rng';
import { subir, tetoEnergia } from './vida';

/** Fica na carreira até você ver o resultado. */
export interface DilemaAberto { id: string; /** Opção escolhida e o que saiu dela. */ opcao?: number; saida?: number; /** Quanto cada coisa mudou de verdade. */ mudou?: Mudou }
export type Mudou = Partial<Record<'energia' | 'moral' | 'elenco' | 'torcida' | 'fama' | 'xp' | 'dinheiro' | 'fora', number>>
export interface Desfalque { motivo: 'lesao' | 'suspenso'; jogos: number }

export const DILEMA = { chance: 0.34, folga: 2, primeiro: 2, lembra: 9 };
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const dilemaDe = (id: string): Dilema | undefined => DILEMAS.find((d) => d.id === id);
const cabe = (c: Carreira, d: Dilema) => (!d.se?.idade || c.idade >= d.se.idade) && (!d.se?.ate || c.idade <= d.se.ate) && (d.se?.torcidaAte === undefined || c.torcida <= d.se.torcidaAte) && (!d.se?.dinheiro || c.dinheiro >= c.salario * d.se.dinheiro)
  // Machucado não volta a escolher se joga machucado.
  && !(c.desfalque && d.opcoes.some((o) => o.saidas.some((s) => s.efeito.fora)));

/** Depois de um jogo, às vezes. Nunca dois colados, nem um que você viu há pouco. */
export function talvezDilema(c: Carreira): Carreira {
  const jogos = c.marcas.jogos ?? 0, ultimo = c.dilemas?.ultimo ?? -9, vistos = c.dilemas?.vistos ?? [];
  if (c.dilema || c.fimTemporada || c.aposentado || jogos < DILEMA.primeiro || jogos - ultimo < DILEMA.folga) return c;
  const rng = new Rng(derivar(c.seed, 21000 + c.ano * 100 + jogos));
  if (rng.next() > DILEMA.chance) return c;
  const l = DILEMAS.filter((d) => cabe(c, d) && !vistos.includes(d.id));
  if (!l.length) return c;
  const d = rng.escolher(l);
  return { ...c, dilema: { id: d.id }, dilemas: { ultimo: jogos, vistos: [...vistos, d.id].slice(-DILEMA.lembra) } };
}

export function escolher(c0: Carreira, opcao: number): Carreira {
  const a = c0.dilema, o = a && dilemaDe(a.id)?.opcoes[opcao];
  if (!a || !o || a.opcao !== undefined) return c0;
  let r = new Rng(derivar(c0.seed, 22000 + c0.ano * 100 + (c0.marcas.jogos ?? 0) * 5 + opcao)).next() * o.saidas.reduce((s, x) => s + x.peso, 0);
  const saida = Math.max(0, o.saidas.findIndex((x) => (r -= x.peso) <= 0));
  const c = aplicar({ ...c0, marcas: { ...c0.marcas }, dilema: { ...a, opcao, saida } }, o.saidas[saida]!.efeito);
  const mudou: Mudou = {};
  for (const k of ['energia', 'moral', 'elenco', 'torcida', 'fama', 'xp', 'dinheiro'] as const) { const d = Math.round(c[k]) - Math.round(c0[k]); if (d) mudou[k] = d; }
  if (o.saidas[saida]!.efeito.fora) mudou.fora = c.desfalque!.jogos;
  c.dilema = { ...c.dilema!, mudou };
  // Experiência que fecha um ponto vira ponto na hora.
  const p = Math.floor(c.xp / XP_PONTO); c.xp -= p * XP_PONTO; c.pontos += p;
  somar(c, 'dilemas');
  return conferir(c);
}
function aplicar(c: Carreira, e: Efeito): Carreira {
  c.energia = lim(c.energia + (e.energia ?? 0), 5, tetoEnergia(c));
  for (const k of ['moral', 'elenco', 'torcida'] as const) c[k] = Math.max(5, subir(c[k], e[k] ?? 0));
  c.fama = lim(c.fama + (e.fama ?? 0), 0, 100);
  c.xp += e.xp ?? 0;
  c.dinheiro = Math.max(0, c.dinheiro + valorDe(c, e));
  if (e.fora) c.desfalque = { motivo: e.motivo ?? 'lesao', jogos: Math.max(e.fora, c.desfalque?.jogos ?? 0) };
  return c;
}
export const valorDe = (c: Carreira, e: Efeito) => Math.round((c.salario * (e.dinheiro ?? 0)) / 10) * 10;
export const saidaDe = (a: DilemaAberto): Saida | null => (a.opcao === undefined || a.saida === undefined ? null : dilemaDe(a.id)?.opcoes[a.opcao]?.saidas[a.saida] ?? null);
export const fecharDilema = (c: Carreira): Carreira => (c.dilema?.opcao === undefined ? c : { ...c, dilema: null });

/** Save editado ou de versão com outro catálogo: some o dilema, não a carreira. */
export function dilemaValido(c: Carreira): Carreira {
  const ok = !c.dilema || (dilemaDe(c.dilema.id) && (c.dilema.opcao === undefined || saidaDe(c.dilema)));
  const d = c.desfalque, certo = !d || (Number.isInteger(d.jogos) && d.jogos > 0 && d.jogos <= 5 && (d.motivo === 'lesao' || d.motivo === 'suspenso'));
  return ok && certo ? c : { ...c, dilema: ok ? c.dilema ?? null : null, desfalque: certo ? d ?? null : null };
}

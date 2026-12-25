/** A vida entre dois jogos: semana, energia, relações, contas e patrocínio. */
import { CARROS, CASAS, MARCAS, PERGUNTAS, QUIZ, REMEDIOS, type Pergunta, type Remedio } from '../data/vida';
import type { Atributo, Carreira } from './carreira';
import { andarNamoro, bonusMarca, custosExtras, descansoExtra, energiaDoAmor, estiloDeVida, ostenta, temNaEquipe } from './patrimonio';
import { Rng, derivar } from './rng';
import { conferir, somar } from './conquistas';

export type Acao = 'churrasco' | 'tecnico' | 'evento' | 'sair';
/** `treinos`: atributos já treinados. Treino não ocupa espaço da semana, só perna e bolso. */
export interface Semana { feitas: Acao[]; remedios: Remedio[]; treinos: Atributo[] }
export type MetaPatrocinio = 'gols' | 'assist' | 'vitorias';
export interface Patrocinio { marca: number; meta: MetaPatrocinio; alvo: number; feito: number; restam: number; porJogo: number; premio: number; ativo: boolean }

export const VIDA = {
  espacos: 2,
  /** Energia que volta de graça entre dois jogos, fora a moradia. */
  recupera: 12,
  descanso: 14,
  churrasco: 6, evento: 12,
  /** Resposta certa e errada. */
  certa: 7, errada: -4,
  /** Quiz da torcida, por número de acertos em três perguntas. */
  quiz: [-3, 3, 7, 12],
  /** Recusar proposta agrada a quem fica. */
  fidelidade: { moral: 6, torcida: 8 },
  /** Quem chega como reserva vira titular ao convencer o técnico, ou depois destes jogos. */
  titularMoral: 58, titularJogos: 6,
  /** Abaixo disto o jogador começa no banco. Metade da barra: fácil de lembrar. */
  bancoEnergia: 50, bancoMoral: 28,
  entraAos: 55,
  torcidaNova: 40, torcidaTraido: 22,
};
const lim = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
/** Perto de 100 cada ponto custa mais. */
export const subir = (v: number, d: number) => lim(v + (d > 0 ? d * lim((112 - v) / 50, 0.15, 1) : d));

export const semanaNova = (): Semana => ({ feitas: [], remedios: [], treinos: [] });
export const livres = (c: Carreira) => Math.max(0, VIDA.espacos - c.semana.feitas.length);
export const custoSemana = (c: Carreira) => CASAS[c.casa]!.custo + CARROS[c.carro]!.custo + custosExtras(c);
/** Energia que volta por espaço livre: quem tem para onde fugir descansa mais. */
export const descanso = (c: Carreira) => VIDA.descanso + descansoExtra(c);
export const viagem = (c: Carreira, mandante: boolean) => (mandante ? 0 : CARROS[c.carro]!.viagem);
/** O máximo guardado: com o descanso dos espaços livres, a barra fecha em 100. Sem isso, o que passava de 100 escondia o gasto do dilema e do treino. */
export const tetoEnergia = (c: Carreira) => 100 - livres(c) * descanso(c);
/** Já conta o descanso dos espaços livres. */
export const descansado = (c: Carreira) => lim(c.energia + livres(c) * descanso(c));
/** Espaço que sobra na semana vira descanso. */
export const energiaNoJogo = (c: Carreira, mandante: boolean) => lim(descansado(c) - viagem(c, mandante));
export type Banco = 'cansaco' | 'tecnico' | 'reserva' | null;
export const banco = (c: Carreira, mandante: boolean): Banco => (energiaNoJogo(c, mandante) < VIDA.bancoEnergia ? 'cansaco' : c.moral < VIDA.bancoMoral ? 'tecnico' : c.reserva ? 'reserva' : null);

export const custoChurrasco = (c: Carreira) => Math.max(200, Math.round((c.salario * 0.4) / 10) * 10);
export const cacheEvento = (c: Carreira) => Math.round((c.salario * (0.35 + c.torcida * 0.006) * (1 + estiloDeVida(c) * 0.003)) / 10) * 10;

/** Cada atividade cabe uma vez por semana. */
export function pode(c: Carreira, a: Acao): boolean {
  if (!livres(c) || c.semana.feitas.includes(a)) return false;
  if (a === 'churrasco') return c.dinheiro >= custoChurrasco(c) && c.energia >= VIDA.churrasco;
  return a === 'tecnico' || a === 'sair' || c.energia >= VIDA.evento + 10;
}
export const gastar = (c: Carreira, a: Acao): Carreira => ({ ...c, marcas: { ...c.marcas }, semana: { ...c.semana, feitas: [...c.semana.feitas, a] } });


export type Encontro = Exclude<Acao, 'evento' | 'sair'>;
export interface Questao { pergunta: Pergunta; /** Índices de `opcoes` na ordem da tela. */ ordem: number[] }
const embaralhar = (rng: Rng) => [0, 1, 2].map((i) => [rng.next(), i] as const).sort((x, y) => x[0] - y[0]).map(([, i]) => i);
/** Sempre a mesma entre um jogo e outro; só repete depois de passar pela lista toda. */
export function questaoDaSemana(c: Carreira, a: Encontro): Questao {
  const l = PERGUNTAS[a], n = c.marcas.jogos ?? 0;
  return { pergunta: l[(c.seed + n) % l.length]!, ordem: embaralhar(new Rng(derivar(c.seed, 6000 + n * 3 + (a === 'tecnico' ? 0 : 1)))) };
}
/** Três perguntas: uma fácil, uma de clube ou regra e uma de atualidades. */
export function quizDaSemana(c: Carreira): Questao[] {
  const n = c.marcas.jogos ?? 0;
  return [QUIZ.facil, QUIZ.clubes, QUIZ.hoje].map((l, i) => ({ pergunta: l[(c.seed + n) % l.length]!, ordem: embaralhar(new Rng(derivar(c.seed, 16000 + n * 3 + i))) }));
}
const BARRA = { tecnico: 'moral', churrasco: 'elenco' } as const;
/** `opcao` é o índice em `opcoes`: 0 é a certa. */
export function responder(c0: Carreira, a: Encontro, opcao: number): Carreira {
  if (!pode(c0, a)) return c0;
  const c = gastar(c0, a), k = BARRA[a], certa = opcao === 0;
  c[k] = Math.max(5, subir(c[k], certa ? VIDA.certa : VIDA.errada));
  if (a === 'churrasco') { c.dinheiro -= custoChurrasco(c0); c.energia -= VIDA.churrasco; somar(c, 'churrascos'); }
  if (certa) somar(c, 'certas');
  return conferir(c);
}
export function responderQuiz(c0: Carreira, acertos: number): Carreira {
  if (!pode(c0, 'evento')) return c0;
  const c = gastar(c0, 'evento');
  c.torcida = Math.max(5, subir(c.torcida, VIDA.quiz[acertos]!));
  c.dinheiro += cacheEvento(c0); c.energia -= VIDA.evento;
  somar(c, 'eventos'); if (acertos) somar(c, 'certas', acertos);
  return conferir(c);
}
export function tomar(c: Carreira, id: Remedio): Carreira {
  const r = REMEDIOS[id];
  if (c.semana.remedios.includes(id) || c.dinheiro < r.preco || c.energia >= tetoEnergia(c)) return c;
  return { ...c, dinheiro: c.dinheiro - r.preco, energia: lim(c.energia + r.energia, 0, tetoEnergia(c)), semana: { ...c.semana, remedios: [...c.semana.remedios, id] } };
}

/** Compra e já usa. O que é seu continua seu: dá para voltar ao mais barato quando o dinheiro aperta. */
export function comprarBem(c: Carreira, tipo: 'casa' | 'carro', n: number): Carreira {
  const q = (tipo === 'casa' ? CASAS : CARROS)[n], meus = tipo === 'casa' ? c.casas : c.carros;
  if (!q) return c;
  const tem = meus.includes(n);
  if (!tem && c.dinheiro < q.preco) return c;
  const lista = tem ? meus : [...meus, n], d = c.dinheiro - (tem ? 0 : q.preco);
  return conferir(tipo === 'casa' ? { ...c, casa: n, casas: lista, dinheiro: d } : { ...c, carro: n, carros: lista, dinheiro: d });
}

// ---------- Depois do jogo ----------

/** Relação alta não se guarda sozinha: a confiança do técnico e do elenco esfria, e quem é famoso é mais cobrado. */
export function esfriar(c: Carreira): void {
  const k = 0.042 * (0.5 + c.fama * 0.007);
  c.moral -= Math.max(0, c.moral - 58) * k;
  c.elenco -= Math.max(0, c.elenco - 62) * k * 0.9;
}
/** Paga as contas e recupera o corpo. Sem dinheiro, paga o que tem e a casa não ajuda nesta semana. */
export function virarSemana(c: Carreira, energiaFim: number): { contas: number; atrasou: boolean; foi: string | null } {
  const conta = custoSemana(c), contas = Math.min(conta, Math.max(0, c.dinheiro)), atrasou = contas < conta;
  c.dinheiro -= contas;
  const casa = CASAS[c.casa]!;
  c.energia = lim(energiaFim + VIDA.recupera + energiaDoAmor(c) + (atrasou ? 0 : casa.recupera + CARROS[c.carro]!.conforto + (temNaEquipe(c, 'nutri') ? 4 : 0)));
  if (casa.elenco && !atrasou) c.elenco = subir(c.elenco, casa.elenco);
  // Sem pagamento, a equipe vai embora.
  if (atrasou) c.patrimonio = { ...c.patrimonio, equipe: [] };
  if (ostenta(c)) c.torcida = subir(c.torcida, -1.5);
  // O carinho esfria: quem para de jogar bem volta aos poucos para perto da metade.
  c.torcida = subir(c.torcida, CARROS[c.carro]!.torcida - Math.max(0, c.torcida - 45) * (0.045 + c.fama * 0.0006) * (temNaEquipe(c, 'assessor') ? 0.6 : 1));
  const foi = andarNamoro(c);
  c.semana = semanaNova();
  c.energia = Math.min(c.energia, tetoEnergia(c));
  return { contas, atrasou, foi };
}

export function reagirTorcida(c: Carreira, j: { gols: number; assist: number; saldo: number; craque: boolean; classico: boolean }): void {
  c.jejum = j.gols + j.assist > 0 ? 0 : c.jejum + 1;
  const d = j.gols * 1.5 + j.assist * 0.6 + (j.craque ? 1 : 0) + Math.sign(j.saldo) * 1.2 - (c.jejum >= 3 ? 2 : 0);
  c.torcida = subir(c.torcida, d * (j.classico ? 2 : 1));
}

const ALVO: Record<MetaPatrocinio, [number, number]> = { gols: [0.75, 1.1], assist: [0.5, 0.75], vitorias: [0.5, 0.7] };
export const JOGOS_PATROCINIO = 6;
/** Avança o contrato em vigor ou, sem contrato, talvez traga uma oferta. */
export function andarPatrocinio(c: Carreira, j: { gols: number; assist: number; saldo: number }, rng: Rng): { marca: number; ok: boolean; premio: number } | null {
  const p = c.patrocinio;
  if (p?.ativo) {
    const q = { ...p, feito: p.feito + (p.meta === 'gols' ? j.gols : p.meta === 'assist' ? j.assist : j.saldo > 0 ? 1 : 0), restam: p.restam - 1 };
    c.dinheiro += q.porJogo;
    if (q.feito < q.alvo && q.restam > 0) { c.patrocinio = q; return null; }
    c.patrocinio = null;
    const ok = q.feito >= q.alvo;
    if (ok) { c.dinheiro += q.premio; c.torcida = subir(c.torcida, 3); somar(c, 'patrocinios'); }
    return { marca: q.marca, ok, premio: ok ? q.premio : 0 };
  }
  // Oferta não aceita vale até o jogo seguinte.
  c.patrocinio = null;
  if (c.torcida < 30 || rng.next() > 0.06 + c.torcida * 0.0025) return null;
  const meta = (['gols', 'assist', 'vitorias'] as const)[rng.inteiro(0, 2)]!, base = c.salario * (0.5 + c.torcida / 100) * bonusMarca(c);
  const dez = (v: number) => Math.round(v / 10) * 10;
  c.patrocinio = { marca: rng.inteiro(0, MARCAS.length - 1), meta, alvo: Math.round(JOGOS_PATROCINIO * rng.entre(...ALVO[meta])), feito: 0, restam: JOGOS_PATROCINIO, porJogo: dez(base * 0.15), premio: dez(base * 2.5), ativo: false };
  return null;
}
export const assinarPatrocinio = (c: Carreira): Carreira => (c.patrocinio && !c.patrocinio.ativo ? { ...c, patrocinio: { ...c.patrocinio, ativo: true } } : c);

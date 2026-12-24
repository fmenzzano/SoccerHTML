import { chuteira } from '../data/chuteiras';
import { artigo, clubeBase, type ClubeBase } from '../data/clubes';
import * as K from '../core/carreira';
import * as V from '../core/vida';
import { conquista } from '../core/conquistas';
import { criarSituacao } from '../core/cenarios';
import { criarDrible } from '../core/drible';
import { aplicarLance, avancar, etapasDe, gritar, situacaoDaChance, type Partida, type Posicao, type Postura } from '../core/partida';
import { criarPasse } from '../core/passe';
import { derivar } from '../core/rng';
import type { Etapa, Resultado, Situacao } from '../core/tipos';
import type { Figurino, Uniforme } from '../scene/palco';
import { som } from '../audio/som';
import { create } from 'zustand';
import * as L from './loja';

export interface Rascunho { nome: string; pe: 'direito' | 'esquerdo'; estilo: K.Estilo; pele: number }
export type Aba = 'inicio' | 'proximo' | 'semana' | 'atividade' | 'trofeus' | 'perfil' | 'tabela' | 'loja' | 'jornada' | 'situacoes';
export const TESTES = 4;

export interface Medidas { energia: number; moral: number; elenco: number; torcida: number }
export interface Atividade { tipo: V.Encontro | 'treino' | 'fica'; questao?: V.Questao; escolha: number | null; antes?: Medidas; titulo?: string; texto?: string; conquista?: string }
const medir = ({ energia, moral, elenco, torcida }: K.Carreira): Medidas => ({ energia, moral, elenco, torcida });

interface Estado {
  atividade: Atividade | null;
  rascunho: Rascunho;
  seed: number;
  teste: { i: number; marcas: boolean[] };
  aba: Aba;
  /** Última coisa que aconteceu na semana. */
  recado: string;
  /** Partida como estava antes do lance: é o placar que se mostra até o desfecho. */
  antes: Partida | null;
  etapas: Etapa[];
  rapido: boolean;
}
export const useCarreira = create<Estado>(() => ({
  rascunho: { nome: '', pe: 'direito', estilo: 'matador', pele: 2 }, seed: 1, teste: { i: 0, marcas: [] }, aba: 'inicio', atividade: null, recado: '', antes: null, etapas: [], rapido: false,
}));
const { getState: ver, setState: mudar } = useCarreira;

export const atual = () => L.ler().salvo.carreira;
const gravar = (carreira: K.Carreira | null) => L.salvar({ carreira, jaJogou: true });
const com = (f: (c: K.Carreira) => K.Carreira) => { const c = atual(); if (c) gravar(f(c)); som.toque(); };

// ---------- Uniformes ----------

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!); };
const vestir = (c: ClubeBase, reserva = false): Uniforme => (reserva ? { camisa: c.c2, calcao: c.c1, meiao: c.c2, numero: c.c1 } : { camisa: c.c1, calcao: c.c2, meiao: c.c1, numero: c.c2 });
/** Cores do rival, trocadas quando confundem com as nossas. */
export const coresRival = (nos: ClubeBase, eles: ClubeBase): [string, string] => { const e = figurino(nos, eles, 0, 'surrada').eles; return [e.camisa, e.calcao]; };
function figurino(nos: ClubeBase, eles: ClubeBase, pele: number, calcada: string, clima?: Figurino['clima'], numero = 10): Figurino {
  let e = vestir(eles);
  if (dist(nos.c1, eles.c1) < 130) e = dist(nos.c1, eles.c2) > 130 ? vestir(eles, true) : { camisa: '#e9e9ee', calcao: '#23262f', meiao: '#e9e9ee', numero: '#23262f' };
  return { nos: vestir(nos), eles: e, pele, numero, chuteira: chuteira(calcada).cor, ...(clima ? { clima } : {}) };
}

// ---------- Criação e teste ----------

/** Sem a 10, o novato usa um número alto. */
export const NUMERO_NOVATO = 27;
const numero = (c: K.Carreira) => (c.dez ? 10 : NUMERO_NOVATO);

export function abrirCriacao(): void { mudar({ seed: L.novaSeed() }); L.por({ tela: L.ler().salvo.tutorial ? 'criar' : 'aprender' }); som.toque(); }
export const editar = (r: Partial<Rascunho>) => mudar({ rascunho: { ...ver().rascunho, ...r } });
export const nomeLimpo = (n: string) => n.replace(/\s+/g, ' ').trim().slice(0, 16);

const TESTE = { clube: 'FER', rival: 'ABC' };
function lanceTeste(): void {
  const { seed, teste, rascunho } = ver(), s = derivar(seed, 50 + teste.i);
  const sits: Situacao[] = [criarSituacao('rolando', s, 34), criarPasse('passe', s, 34, 45), criarDrible(s, 34), criarSituacao('falta', s, 34)];
  L.montarPara(donoTeste, 'teste', sits[teste.i]!, { ...K.fichaInicial(rascunho.estilo), pe: rascunho.pe }, figurino(clubeBase(TESTE.clube), clubeBase(TESTE.rival), rascunho.pele, 'surrada', 'dia'));
}
export function comecarTeste(): void { mudar({ teste: { i: 0, marcas: [] }, seed: ver().seed }); lanceTeste(); }
const marcar = (ok: boolean) => { const t = ver().teste, marcas = t.marcas.slice(0, t.i); marcas[t.i] = ok; mudar({ teste: { ...t, marcas } }); };
const donoTeste: L.Dono = {
  // No drible o que vale é passar pelo marcador; o chute depois é brinde.
  driblou: marcar,
  decidiu: (r: Resultado) => { if (ver().teste.i !== 2) marcar(r.gol || r.desfecho === 'recebido'); },
  mostrou: () => undefined,
  proximo: () => {
    const t = ver().teste;
    if (t.i + 1 < TESTES) { mudar({ teste: { ...t, i: t.i + 1 } }); lanceTeste(); return; }
    assinar();
  },
};
export function assinar(clube?: string): void {
  const { rascunho, seed, teste } = ver();
  const acertos = clube ? 0 : teste.marcas.filter(Boolean).length;
  gravar(K.novaCarreira({ ...rascunho, nome: nomeLimpo(rascunho.nome), seed, acertos, ...(clube ? { clube } : {}) }));
  mudar({ aba: 'inicio' });
  L.por({ tela: 'contrato' });
  som.apito();
}

// ---------- Casa ----------

/** Abre a carreira onde ela parou. */
export function abrir(aba: Aba = 'inicio'): void {
  const c = atual();
  if (!c) { abrirCriacao(); return; }
  mudar({ aba, recado: '' });
  L.por({ tela: c.partida ? 'partida' : c.posJogo ? 'posjogo' : c.fimTemporada ? 'temporada' : c.aposentado ? 'fim' : 'casa' });
  som.toque();
}
export const irAba = (aba: Aba) => { mudar({ aba, recado: '' }); som.toque(); };
/** Ação da vida fora de campo. Conquista nova entra no recado. */
export function viver(f: (c: K.Carreira) => K.Carreira, recado: string): void {
  const c = atual();
  if (!c) return;
  const d = f(c), nova = d.conquistas.slice(c.conquistas.length).map((id) => conquista(id)?.nome);
  gravar(d); mudar({ recado: nova.length ? `${recado} Conquista: ${nova.join(', ')}!`.trim() : recado }); som.toque();
}
export const evoluir = (k: K.Atributo) => com((c) => K.evoluir(c, k));
export const comprar = (id: string) => com((c) => K.comprar(c, id));
export const aceitar = (i: number) => { com((c) => K.aceitarProposta(c, i)); mudar({ aba: 'inicio' }); };
export const aumento = () => { com(K.pedirAumento); mudar({ aba: 'inicio' }); };
export const pedir = (id: string) => com((c) => K.candidatar(c, id));
export function recusar(i: number): void {
  const c = atual()!, q = c.propostas[i]!;
  com((x) => K.recusarProposta(x, i));
  if (!q.pedida) mudar({ aba: 'atividade', atividade: { tipo: 'fica', escolha: null, antes: medir(c), titulo: 'Você ficou!', texto: `A notícia correu: não ${artigo(clubeBase(q.clube).nome) === 'a' ? 'à' : 'ao'} ${clubeBase(q.clube).nome}. O clube gostou da sua palavra.` } });
}
export function abrirAtividade(tipo: V.Encontro): void { mudar({ aba: 'atividade', atividade: { tipo, questao: V.questaoDaSemana(atual()!, tipo), escolha: null } }); som.toque(); }
export function responder(opcao: number): void {
  const c = atual()!, a = ver().atividade!;
  if (a.escolha !== null) return;
  const d = V.responder(c, a.tipo as V.Encontro, opcao), nova = d.conquistas.slice(c.conquistas.length).map((id) => conquista(id)?.nome).join(', ');
  gravar(d); mudar({ atividade: { ...a, escolha: opcao, antes: medir(c), conquista: nova } });
  if (opcao === 0) som.ponto(4); else som.uuh();
}
/** A carreira atual só sai quando o contrato novo é assinado: dá para voltar atrás na criação. */
export function recomecar(): void { mudar({ rascunho: { ...ver().rascunho, nome: atual()?.nome ?? '' } }); abrirCriacao(); }
export const apagar = () => { gravar(null); L.irParaMenu(); };

export function treinar(): void {
  const c = atual()!;
  const s = criarSituacao('falta', derivar(c.seed, 3000 + c.ano * 100 + c.rodada), 45);
  const eu = clubeBase(c.clube);
  let gol = false;
  L.montarPara({
    driblou: () => undefined, mostrou: () => undefined,
    decidiu: (r) => { gol = r.gol; gravar(K.treinar(c, r.gol)); },
    proximo: () => { mudar({ atividade: { tipo: 'treino', escolha: null, antes: medir(c), titulo: gol ? 'No ângulo do treino!' : 'Mais uma para a conta', texto: gol ? 'O preparador de goleiros pediu para você parar.' : 'Hoje não entrou, mas o pé vai calibrando.' } }); abrir('atividade'); },
  }, 'treinoClube', s, K.emCampo(c), figurino(eu, { ...eu, c1: '#ff8a3c', c2: '#23262f' }, c.pele, c.calcada, 'tarde', numero(c)));
}

// ---------- Partida ----------

export function jogar(): void {
  const c = atual()!;
  gravar(K.comecarPartida(c));
  mudar({ antes: null, etapas: [] });
  L.por({ tela: 'partida' });
  som.liberar(); som.apito();
}
export function postura(p: Postura): void { const c = atual(); if (c?.partida) gravar({ ...c, partida: { ...c.partida, postura: p } }); som.toque(); }
export function posicao(q: Posicao): void { const c = atual(); if (c?.partida) gravar({ ...c, posicao: q, partida: { ...c.partida, posicao: q } }); som.toque(); }
export function levantar(): void { const c = atual(); if (c?.partida) gravar({ ...c, partida: gritar(c.partida) }); som.apito(); }
export const alternarRapido = () => { mudar({ rapido: !ver().rapido }); som.toque(); };

/** Um minuto de jogo. */
export function minuto(): void {
  const c = atual();
  if (!c?.partida || c.partida.fim || c.partida.aberta !== null) return;
  const a = c.partida, p = avancar(a);
  const u = p.linhas.length > a.linhas.length ? p.linhas[p.linhas.length - 1]! : null;
  if (u?.tipo === 'golNosso') som.gol(); else if (u?.tipo === 'golDeles' || u?.tipo === 'golContra') som.uuh(); else if (u?.tipo === 'perigo') som.uuh();
  else if (u?.tipo === 'penNosso' || u?.tipo === 'penDelesNao') som.ponto(4); else if (u?.tipo === 'penDeles' || u?.tipo === 'penNossoNao') som.uuh();
  else if (u?.tipo === 'penaltis' || u?.tipo === 'intervalo' || u?.tipo === 'fim') som.apito(); else if (u?.tipo === 'chance' || u?.tipo === 'penMinha') som.ponto(4);
  gravar({ ...c, partida: p });
}

export function abrirChance(): void {
  const c = atual();
  if (!c?.partida || c.partida.aberta === null) return;
  const p = c.partida, a = K.emCampo(c, p.energia);
  mudar({ antes: p, etapas: [] });
  const { rival } = K.proximoJogo(c);
  const clima = (['dia', 'tarde', 'noite'] as const)[(c.rodada + c.ano) % 3]!;
  L.montarPara(donoPartida, 'partida', situacaoDaChance(p, a.velocidade), a, figurino(clubeBase(c.clube), clubeBase(rival.id), c.pele, c.calcada, clima, numero(c)));
}

/** Grava já com o resultado: fechar a página não dá segunda chance. */
function aplicar(etapas: Etapa[]): void {
  const c = atual(), a = ver().antes;
  if (c && a) gravar({ ...c, partida: aplicarLance(a, etapas) });
}
const donoPartida: L.Dono = {
  driblou: (ok) => { const e: Etapa[] = [{ tipo: 'drible', ok }]; mudar({ etapas: e }); aplicar(e); },
  // No rebote o segundo chute substitui o primeiro na conta.
  decidiu: (r) => {
    const t = L.ler().sit!.tipo;
    aplicar([...ver().etapas, ...etapasDe(r, t === 'passe' || t === 'lancamento')]);
  },
  mostrou: () => { mudar({ antes: atual()!.partida }); },
  proximo: () => { mudar({ antes: null, etapas: [] }); L.por({ tela: 'partida' }); },
};

export function terminar(): void {
  const c = atual();
  if (!c?.partida?.fim) return;
  gravar(K.encerrarPartida(c));
  L.por({ tela: 'posjogo' });
  som.toque();
}
export function seguir(): void {
  const c = atual()!;
  if (c.posJogo) gravar({ ...c, posJogo: null });
  else if (c.fimTemporada) gravar({ ...c, fimTemporada: null });
  abrir();
}

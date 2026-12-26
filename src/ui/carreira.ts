import { chuteira } from '../data/chuteiras';
import { artigo, clubeBase, type ClubeBase } from '../data/clubes';
import { uniforme, uniformeReserva, type Kit } from '../data/uniformes';
import type { Pais } from '../data/europa';
import type { Aparencia } from '../data/aparencia';
import * as K from '../core/carreira';
import { escolher, fecharDilema } from '../core/dilemas';
import * as V from '../core/vida';
import * as Tr from '../core/treino';
import * as J from '../core/janela';
import { ver as ver_ } from '../core/avisos';
import { NOME_ATRIBUTO } from '../data/textos';
import { conquista, garantidas } from '../core/conquistas';
import { criarSituacao } from '../core/cenarios';
import { criarDrible } from '../core/drible';
import { aplicarLance, avancar, mudarPostura, etapasDe, gritar, situacaoDaChance, type Partida, type Posicao, type Postura } from '../core/partida';
import { criarPasse } from '../core/passe';
import { derivar } from '../core/rng';
import type { Etapa, Resultado, Situacao } from '../core/tipos';
import type { Figurino, Uniforme } from '../scene/palco';
import type { CenaFesta } from '../scene/festa';
import { tacaDe } from './Taca';
import { som, vibrar } from '../audio/som';
import { create } from 'zustand';
import * as L from './loja';

export interface Rascunho { nome: string; pe: 'direito' | 'esquerdo'; estilo: K.Estilo; pele: number; pais: Pais }
export type Aba = 'inicio' | 'mais' | 'proximo' | 'semana' | 'treinos' | 'vida' | 'atividade' | 'trofeus' | 'visual' | 'tabela' | 'loja' | 'jornada' | 'situacoes';
export const TESTES = 4;

export interface Medidas { energia: number; moral: number; elenco: number; torcida: number }
/** O que um treino rendeu: de quanto a quanto a barra foi e quantos pontos o atributo ganhou. */
export interface Rendimento { k: K.Atributo; marcas: boolean[]; de: number; para: number; subiu: number }
export interface Atividade { tipo: V.Acao | 'treino' | 'fica'; questao?: V.Questao; /** Quiz da torcida: três perguntas e o que já respondeu. */ quiz?: V.Questao[]; vez?: number; acertos?: number; treino?: Rendimento; escolha: number | null; antes?: Medidas; titulo?: string; texto?: string; conquista?: string }
export const medir = (c: K.Carreira): Medidas => { const { moral, elenco, torcida } = c; return ({ energia: K.energiaHoje(c), moral, elenco, torcida }); };

interface Estado {
  atividade: Atividade | null;
  rascunho: Rascunho;
  seed: number;
  teste: { i: number; marcas: boolean[] };
  aba: Aba;
  /** Seção em que a aba deve abrir. */
  secao: string;
  /** Explicação do overall aberta em Evoluir. */
  explica: boolean;
  treino: { k: K.Atributo; i: number; marcas: boolean[] };
  /** Última coisa que aconteceu na semana. */
  recado: string;
  /** Partida como estava antes do lance: é o placar que se mostra até o desfecho. */
  antes: Partida | null;
  etapas: Etapa[];
  rapido: boolean;
  /** Conquistas a mostrar no canto, uma por vez, e as que este jogo já avisou. */
  /** Conversa com o presidente aberta na tela. */
  reuniao: { sim: boolean; de: number; para: number } | null;
  avisos: string[];
  /** Cena da festa do título. */
  festa: CenaFesta;
  avisadas: string[];
}
export const useCarreira = create<Estado>(() => ({
  rascunho: { nome: '', pe: 'direito', estilo: 'matador', pele: 2, pais: 'BR' }, seed: 1, teste: { i: 0, marcas: [] }, aba: 'inicio', secao: '', explica: false, treino: { k: 'finalizacao', i: 0, marcas: [] }, atividade: null, recado: '', festa: 0, antes: null, etapas: [], rapido: false, reuniao: null, avisos: [], avisadas: [],
}));
const { getState: ver, setState: mudar } = useCarreira;

export const atual = () => L.ler().salvo.carreira;
const gravar = (carreira: K.Carreira | null) => L.salvar({ carreira, jaJogou: true });
const com = (f: (c: K.Carreira) => K.Carreira) => { const c = atual(); if (c) gravar(f(c)); som.toque(); };

// ---------- Uniformes ----------

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!); };
const vestir = ({ camisa, calcao, meiao, numero }: Kit): Uniforme => ({ camisa, calcao, meiao, numero });
/** Cores do rival, trocadas quando confundem com as nossas. */
export const coresRival = (nos: ClubeBase, eles: ClubeBase): [string, string] => { const e = figurino(nos, eles, 0, 'surrada').eles; return [e.camisa, e.numero]; };
export function figurino(nos: ClubeBase, eles: ClubeBase, pele: number, calcada: string, clima?: Figurino['clima'], numero = 10, aparencia?: Aparencia): Figurino {
  let e = vestir(uniforme(eles));
  if (dist(nos.c1, eles.c1) < 130) e = dist(nos.c1, uniformeReserva(eles).camisa) > 130 ? vestir(uniformeReserva(eles)) : { camisa: '#e9e9ee', calcao: '#23262f', meiao: '#e9e9ee', numero: '#23262f' };
  return { nos: vestir(uniforme(nos)), eles: e, pele, numero, chuteira: chuteira(calcada).cor, ...(chuteira(calcada).sola ? { sola: chuteira(calcada).sola! } : {}), ...(clima ? { clima } : {}), ...(aparencia ? { aparencia } : {}) };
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
  L.por({ tela: c.partida ? 'partida' : c.posJogo ? 'posjogo' : c.fimTemporada ? 'temporada' : c.aposentado ? 'fim' : c.janela ? 'janela' : 'casa' });
  som.toque();
}
/** `secao` abre a tela já no lugar certo, para quem veio de um aviso. */
export const irAba = (aba: Aba, secao = '') => { mudar({ aba, secao, recado: '', explica: false }); if (!secao) marcarVisto(aba); som.toque(); };
export function marcarVisto(aba: string, secao?: string): void { const c = atual(); if (!c) return; const d = ver_(c, aba, secao); if (d !== c) gravar(d); }
export const explicarOverall = (explica = true) => { mudar({ aba: 'treinos', explica }); som.toque(); };
/** Ação da vida fora de campo. Conquista nova entra no recado. */
export function viver(f: (c: K.Carreira) => K.Carreira, recado: string): void {
  const c = atual();
  if (!c) return;
  const d = f(c), nova = d.conquistas.slice(c.conquistas.length).map((id) => conquista(id)?.nome);
  gravar(d); mudar({ recado: nova.length ? `${recado} Conquista: ${nova.join(', ')}!`.trim() : recado }); som.toque();
}
export const avisar_ = (recado: string) => mudar({ recado });
export const evoluir = (k: K.Atributo) => com((c) => K.evoluir(c, k));
export const comprar = (id: string) => com((c) => K.comprar(c, id));
export const aceitar = (i: number) => { com((c) => K.aceitarProposta(c, i)); mudar({ aba: 'inicio' }); };
// ---------- Janela de transferências ----------
const naJanela = (f: (c: K.Carreira) => K.Carreira) => com(f);
export function procurar(id: string): void { naJanela((c) => J.procurar(c, id)); const r = atual()!.janela?.respostas.at(-1); if (r?.clube === id) { if (r.sim) som.ponto(4); else som.uuh(); } }
export function negociar(i: number): 'sim' | 'nao' | 'saiu' { const r = J.negociar(atual()!, i); gravar(r.c); if (r.deu === 'sim') som.ponto(4); else som.uuh(); return r.deu; }
export function pedirMais(): 'sim' | 'nao' { const r = J.pedirMais(atual()!); gravar(r.c); if (r.deu === 'sim') som.ponto(4); else som.uuh(); return r.deu; }
export const renovar = () => { naJanela(J.renovar); sairDaJanela(); };
export const assinarCom = (i: number) => { naJanela((c) => J.assinarCom(c, i)); if (!atual()!.janela) abrir('inicio'); };
export function sairDaJanela(): void { gravar(J.fecharJanela(atual()!)); abrir('inicio'); }

export function aumento(): void {
  const de = atual()!;
  com(K.pedirAumento);
  const para = atual()!;
  if (para.proxAumento !== de.proxAumento) mudar({ reuniao: { sim: para.noticia?.tipo === 'aumentoSim', de: de.salario, para: para.salario } });
}
export function decidir(i: number): void {
  const c = atual()!, d = escolher(c, i), nova = d.conquistas.slice(c.conquistas.length).map((id) => conquista(id)?.nome);
  gravar(d); som.toque();
  if (nova.length) mudar({ recado: `Conquista: ${nova.join(', ')}!` });
}
export const fimDilema = () => { gravar(fecharDilema(atual()!)); som.toque(); };
/** Fora do jogo não há o que decidir: dá para ir direto ao placar. */
export function irAoResultado(): void {
  const c = atual();
  if (!c?.partida?.ausente) return;
  let p = c.partida; while (!p.fim) p = avancar(p);
  gravar({ ...c, partida: p }); terminar();
}
export const fimReuniao = () => mudar({ reuniao: null });
export const pedir = (id: string) => com((c) => K.candidatar(c, id));
export function recusar(i: number): void {
  const c = atual()!, q = c.propostas[i]!;
  com((x) => K.recusarProposta(x, i));
  if (!q.pedida) mudar({ aba: 'atividade', atividade: { tipo: 'fica', escolha: null, antes: medir(c), titulo: 'Você ficou!', texto: `A notícia correu: não ${artigo(clubeBase(q.clube).nome) === 'a' ? 'à' : 'ao'} ${clubeBase(q.clube).nome}. O clube gostou da sua palavra.` } });
}
export function abrirAtividade(tipo: V.Encontro): void { mudar({ aba: 'atividade', atividade: { tipo, questao: V.questaoDaSemana(atual()!, tipo), escolha: null } }); som.toque(); }
export function abrirQuiz(): void { mudar({ aba: 'atividade', atividade: { tipo: 'evento', quiz: V.quizDaSemana(atual()!), vez: 0, acertos: 0, escolha: null } }); som.toque(); }
/** Só grava ao fim da terceira: a torcida julga o conjunto. */
export function responderQuiz(opcao: number): void {
  const a = ver().atividade!;
  if (a.escolha !== null) return;
  mudar({ atividade: { ...a, escolha: opcao, acertos: a.acertos! + (opcao === 0 ? 1 : 0) } });
  if (opcao === 0) som.ponto(4); else som.uuh();
}
export function seguirQuiz(): void {
  const a = ver().atividade!, c = atual()!;
  som.toque();
  if (a.vez! < a.quiz!.length - 1) { mudar({ atividade: { ...a, vez: a.vez! + 1, escolha: null } }); return; }
  const d = V.responderQuiz(c, a.acertos!), nova = d.conquistas.slice(c.conquistas.length).map((id) => conquista(id)?.nome).join(', ');
  gravar(d); mudar({ atividade: { ...a, vez: a.quiz!.length, antes: medir(c), conquista: nova } });
}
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

/** Três tentativas do atributo escolhido. Cada acerto já fica gravado. */
export function treinar(k: K.Atributo): void {
  const c0 = atual()!, c = Tr.comecarTreino(c0, k);
  if (c === c0) return;
  gravar(c);
  const antes = medir(c0), de = c0.progresso[k] / Tr.barraDe(c0.ficha[k]), ficha = c0.ficha[k], eu = clubeBase(c.clube);
  const marcas: boolean[] = [];
  let i = 0;
  const marcar = (ok: boolean) => {
    // Gol no rebote corrige a tentativa, sem contar duas vezes.
    if (ok && !marcas[i]) gravar(Tr.acertarTreino(atual()!, k, marcas.filter(Boolean).length));
    marcas[i] = !!marcas[i] || ok;
  };
  const lance = () => {
    mudar({ treino: { k, i, marcas: [...marcas] } });
    L.montarPara(dono, 'treinoClube', Tr.lanceTreino(c, k, i), K.emCampo(c), figurino(eu, { ...eu, id: '', c1: '#ff8a3c', c2: '#23262f' }, c.pele, c.calcada, 'tarde', numero(c), c.aparencia));
  };
  const dono: L.Dono = {
    driblou: (ok) => { if (k === 'drible') marcar(ok); },
    decidiu: (r, parcial) => { if (k !== 'drible' && !parcial) marcar(Tr.acertou(k, r)); },
    mostrou: () => mudar({ treino: { k, i, marcas: [...marcas] } }),
    proximo: () => {
      if (++i < Tr.TREINO.tentativas) { lance(); return; }
      const d = atual()!, n = marcas.filter(Boolean).length;
      mudar({ atividade: { tipo: 'treino', escolha: null, antes, treino: { k, marcas, de, para: d.progresso[k] / Tr.barraDe(d.ficha[k]), subiu: d.ficha[k] - ficha }, titulo: ['Hoje não foi', 'Já é um começo', 'Bom treino!', 'Treino perfeito!'][n]!, texto: n ? `${n} de ${Tr.TREINO.tentativas} em ${NOME_ATRIBUTO[k]}.` : 'Nenhum acerto: só sobrou o cansaço.' } });
      abrir('atividade');
    },
  };
  lance();
}

// ---------- Partida ----------

export function jogar(): void {
  const c = atual()!;
  gravar(K.comecarPartida(c));
  mudar({ antes: null, etapas: [], avisos: [], avisadas: [] });
  L.por({ tela: 'partida' });
  som.liberar(); som.apito();
}
export function postura(p: Postura): void { const c = atual(); if (c?.partida) gravar({ ...c, partida: mudarPostura(c.partida, p) }); som.toque(); }
export function posicao(q: Posicao): void { const c = atual(); if (c?.partida) gravar({ ...c, posicao: q, partida: { ...c.partida, posicao: q } }); som.toque(); }
export function levantar(): void { const c = atual(); if (c?.partida) gravar({ ...c, partida: gritar(c.partida) }); som.apito(); }
export const velocidade = (rapido: boolean) => { if (ver().rapido === rapido) return; mudar({ rapido }); som.toque(); };

/** Um minuto de jogo. */
export function minuto(): void {
  const c = atual();
  if (!c?.partida || c.partida.fim || c.partida.aberta !== null) return;
  const a = c.partida, p = avancar(a);
  const u = p.linhas.length > a.linhas.length ? p.linhas[p.linhas.length - 1]! : null;
  if (u?.tipo === 'perigo') som.uuh();
  else if (u?.tipo === 'penaltis' || u?.tipo === 'intervalo' || (u?.tipo === 'fim' && !a.disputa)) som.apito(); else if (u?.tipo === 'chance' || u?.tipo === 'penMinha') som.ponto(4);
  // O minuto não decide nada que o sorteio não refaça: grava aos poucos, sem travar a tela.
  if (p.fim || p.aberta !== null) gravar({ ...c, partida: p }); else L.salvarDepois({ carreira: { ...c, partida: p } });
}
/** Toca quando a bola entra, não quando o minuto vira. */
export const somDoGol = (nosso: boolean) => { if (nosso) { som.gol(); vibrar([40, 40, 80]); } else som.uuh(); };

/** Leu a lista da convocação. */
export function verTorneio(): void { const c = atual(); if (c?.torneio) gravar({ ...c, torneio: { ...c.torneio, visto: true } }); som.toque(); }

export function abrirChance(): void {
  const c = atual();
  if (!c?.partida || c.partida.aberta === null) return;
  const p = c.partida, a = K.emCampo(c, p.energia);
  mudar({ antes: p, etapas: [], avisadas: garantidas(c) });
  const { rival } = K.proximoJogo(c);
  const clima = (['dia', 'tarde', 'noite'] as const)[(c.rodada + c.ano) % 3]!;
  L.montarPara(donoPartida, 'partida', situacaoDaChance(p, a.velocidade), a, figurino(clubeBase(K.meuTime(c).id), clubeBase(rival.id), c.pele, c.calcada, clima, numero(c), c.aparencia));
}

/** Grava já com o resultado: fechar a página não dá segunda chance. */
function aplicar(etapas: Etapa[]): void {
  const c = atual(), a = ver().antes;
  if (c && a) gravar({ ...c, partida: aplicarLance(a, etapas) });
}
/** Só depois que o lance foi visto, para não contar o final antes. */
function avisar(): void {
  const { avisos, avisadas } = ver(), novas = garantidas(atual()!).filter((id) => !avisadas.includes(id));
  if (!novas.length) return;
  mudar({ avisos: [...avisos, ...novas], avisadas: [...avisadas, ...novas] });
  som.ponto(4);
}
export const abrirConta = () => { L.por({ tela: 'conta' }); som.toque(); };
export const passarAviso = () => mudar({ avisos: ver().avisos.slice(1) });
const donoPartida: L.Dono = {
  driblou: (ok, qual) => { const e: Etapa[] = [...ver().etapas, { tipo: 'drible', ok, ...(qual ? { qual } : {}) }]; mudar({ etapas: e }); aplicar(e); },
  // No rebote o segundo chute substitui o primeiro na conta.
  decidiu: (r) => {
    const t = L.ler().sit!.tipo;
    aplicar([...ver().etapas, ...etapasDe(r, t === 'passe' || t === 'lancamento')]);
  },
  mostrou: () => { mudar({ antes: atual()!.partida }); avisar(); },
  proximo: () => { mudar({ antes: null, etapas: [] }); avisar(); L.por({ tela: 'partida' }); },
};

export function terminar(): void {
  const c = atual();
  if (!c?.partida?.fim) return;
  const d = K.encerrarPartida(c);
  gravar(d);
  // O que aconteceu já está salvo: a festa é só festa.
  if (d.posJogo?.campeao) { festejar(); return; }
  L.por({ tela: 'posjogo' });
  som.toque();
}
/** Festa do título, em 3D. Dá para rever na tela do resultado. */
export function festejar(): void {
  const c = atual()!, r = c.posJogo!, eu = clubeBase(r.time ?? c.clube), palco = L.obterPalco();
  if (!r.campeao || !palco) { L.por({ tela: 'posjogo' }); return; }
  mudar({ festa: 0 }); L.por({ tela: 'taca' }); som.liberar(); som.campeao();
  palco.festejar(tacaDe(r.campeao), figurino(eu, eu, c.pele, c.calcada, 'noite', numero(c), c.aparencia), c.seed + c.ano, (festa) => { mudar({ festa }); if (festa === 1) som.ergueu(); });
}
export const pularFesta = () => L.obterPalco()?.pularFesta();
export function sairDaFesta(): void { L.obterPalco()?.pararFesta(); som.calarBanda(); L.por({ tela: 'posjogo' }); som.toque(); }
export function seguir(): void {
  const c = atual()!;
  if (c.posJogo) gravar({ ...c, posJogo: null });
  else if (c.fimTemporada) gravar({ ...c, fimTemporada: null });
  abrir();
}

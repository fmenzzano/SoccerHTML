import { create } from 'zustand';
import { APP } from '../config/app';
import { T } from '../config/tuning';
import * as A from '../core/amistoso';
import * as D from '../core/duelo';
import { etapasDe, placarPenaltis, type Disputa } from '../core/partida';
import type { Comando, Etapa, Resultado } from '../core/tipos';
import { CLUBES, clubeBase } from '../data/clubes';
import { CLUBES_EUROPA } from '../data/europa';
import { ROBOS, chutarRobo, jogarChance, type Robo } from '../core/robo';
import { Rng, derivar } from '../core/rng';
import { JOGADORES, elencoDe } from '../data/jogadores';
import { abrirCanal, pulsar, type Canal } from '../online/conexao';
import { reservarNome } from '../online/nomes';
import { som, vibrar } from '../audio/som';
import { figurino } from './carreira';
import * as L from './loja';

const EXISTE = new Set([...CLUBES, ...Object.values(CLUBES_EUROPA).flat()].map((c) => c.id));
const clubeOk = (id: unknown): string => (typeof id === 'string' && EXISTE.has(id) ? id : CLUBES[0]!.id);

// ---------- O que fica neste navegador ----------

export interface Retrospecto { nome: string; v: number; d: number; ultimo: string; /** Os últimos jogos, do mais novo para o mais velho. */ jogos?: Jogo[] }
export interface Jogo { modo: D.Modo; gols: [number, number]; pen?: [number, number]; clubes: [string, string]; ganhei: boolean }
interface Ficha { pessoa: string; nome: string; /** Nome confirmado como único, e o que prova que ele é deste aparelho. */ reservado: string; segredo: string; clube: string; contra: Record<string, Retrospecto> }
const CHAVE = `${APP.slug}-online`;
const sorteio = (n: number) => crypto.getRandomValues(new Uint8Array(n));
function abrirFicha(): Ficha {
  let f: Partial<Ficha> = {};
  try { f = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Ficha>; } catch { /* navegador sem memória: vale só agora */ }
  const contra = Object.fromEntries(Object.entries(f.contra ?? {}).filter(([, r]) => r && Number.isFinite(r.v) && Number.isFinite(r.d)));
  return { pessoa: typeof f.pessoa === 'string' && f.pessoa ? f.pessoa : D.codigo(sorteio(16)), nome: D.apelido(f.nome), reservado: D.apelido(f.reservado), segredo: typeof f.segredo === 'string' && f.segredo.length === 32 ? f.segredo : D.codigo(sorteio(32)), clube: typeof f.clube === 'string' ? f.clube : '', contra };
}
const ficha = abrirFicha();
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(ficha)); } catch { /* segue sem guardar */ } };
/** Duas abas no mesmo navegador também podem se enfrentar. */
const ABA = D.codigo(sorteio(12));

// ---------- Estado ----------

export interface Presente { aba: string; nome: string; ocupado: boolean }
export interface Desafio { de: string; nome: string; sala: string }
export interface Outro extends D.Aviso { quando: number }
interface Estado {
  etapa: 'nome' | 'saguao' | 'sala' | 'vestiario' | 'campo' | 'cobranca' | 'fim';
  /** O que o próximo convite ou desafio vai ser. */ modo: D.Modo;
  /** Amistoso: minuto do jogo neste celular. */ min: number;
  nome: string; clube: string; /** Confirmando o nome no banco. */ conferindo: boolean;
  /** Já passei pela escolha de time nesta sala. */ escolheu: boolean;
  /** Nível da máquina, quando não é outro celular. */ maquina: Robo | null;
  /** Conexão deste celular. */ ligado: boolean;
  presentes: Presente[]; desafio: Desafio | null; recado: string;
  sala: string; /** Quem eu desafiei e ainda não entrou. */ chamei: string; cheia: boolean; versao: boolean;
  ele: Outro | null; sumiu: number | null;
  pronto: number; feito: D.Feito; canto: D.Escolha | null; lance: D.Lance | null;
  /** Cobranças já vistas na tela. */ vistas: number; vez: D.Vez | null; mirado: Comando | null; prazo: number;
}
const SALA_VAZIA = { escolheu: false, maquina: null, chamei: '', cheia: false, versao: false, ele: null, sumiu: null, pronto: 0, feito: D.NADA, canto: null, lance: null, vistas: 0, vez: null, mirado: null, prazo: 0, min: 0 };
export const useOnline = create<Estado>(() => ({ etapa: 'nome', modo: 'amistoso', nome: ficha.nome, clube: clubeOk(ficha.clube), conferindo: false, ligado: false, presentes: [], desafio: null, recado: '', sala: '', ...SALA_VAZIA }));
const { getState: ver, setState: mudar } = useOnline;

let saguao: Canal | null = null, canal: Canal | null = null, relogio: ReturnType<typeof setInterval> | undefined, enviado = 0;

// ---------- Entrada e lista ----------

/** Sem internet para conferir, o nome vale só por agora. */
let semRede = '';
const temNome = () => !!ficha.nome && (ficha.reservado === ficha.nome || semRede === ficha.nome);
export function abrirOnline(): void {
  som.liberar(); som.toque(); pulsar();
  mudar({ etapa: temNome() ? 'saguao' : 'nome', recado: ficha.nome && !temNome() ? 'Agora o nome é único: ninguém mais usa o seu. Confirme para continuar.' : '', clube: clubeOk(ficha.clube) });
  L.por({ tela: 'online' });
  if (temNome()) entrarNoSaguao();
}
/** Endereço com sala: cai direto nela, só com o apelido no caminho se ainda não tiver um. */
export function lerConvite(): void {
  const s = new URLSearchParams(location.search).get('sala');
  if (!D.salaValida(s)) return;
  L.definirConvite(() => { mudar({ sala: s }); abrirOnline(); if (temNome()) entrarNaSala(s); });
}
const RECUSA = { ocupado: 'Esse nome já tem dono. Tente outro.', invalido: 'Use de 3 a 16 letras ou números.' };
export async function definirNome(n: string): Promise<void> {
  const nome = D.apelido(n);
  if (!nome || ver().conferindo) return;
  som.liberar(); som.toque();
  if (nome !== ficha.reservado) {
    mudar({ conferindo: true, recado: '' });
    const r = await reservarNome(nome, ficha.segredo);
    mudar({ conferindo: false });
    if (r === 'ocupado' || r === 'invalido') { mudar({ recado: RECUSA[r] }); return; }
    if (r === 'ok') ficha.reservado = nome; else semRede = nome;
  }
  ficha.nome = nome; guardar();
  // Quem voltou ao menu enquanto conferia não é puxado de volta.
  if (L.ler().tela !== 'online' || ver().etapa !== 'nome') { mudar({ nome }); return; }
  const { sala } = ver();
  mudar({ nome, etapa: 'saguao', recado: '' });
  entrarNoSaguao();
  if (sala) entrarNaSala(sala);
}
export const definirModo = (modo: D.Modo) => { mudar({ modo }); som.toque(); };
/** A conta já tinha um nome: ele vem para este aparelho. */
export const segredoDoNome = () => { guardar(); return ficha.segredo; };
export function adotarNome(nome: string): void { ficha.nome = ficha.reservado = D.apelido(nome); guardar(); mudar({ nome: ficha.nome }); }
export const trocarNome = () => { mudar({ etapa: 'nome', recado: '' }); som.toque(); };
export function definirClube(id: string): void { ficha.clube = clubeOk(id); guardar(); mudar({ clube: ficha.clube, escolheu: true }); enviar(); }
/** Entre um jogo e outro, os dois podem escolher de novo. */
export function trocarTime(): void { mudar({ etapa: 'sala', escolheu: false, pronto: ver().feito.jogo }); som.toque(); enviar(); }

const marcar = () => saguao?.marcar({ aba: ABA, nome: ver().nome, ocupado: !!ver().sala });
function entrarNoSaguao(): void {
  if (saguao) { marcar(); return; }
  saguao = abrirCanal('saguao', {
    estado: (ligado) => { if (!canal) mudar({ ligado }); },
    presentes: (l) => {
      const vistos = new Map<string, Presente>();
      for (const x of l as Partial<Presente>[]) if (typeof x?.aba === 'string' && x.aba !== ABA && D.apelido(x.nome)) vistos.set(x.aba, { aba: x.aba, nome: D.apelido(x.nome), ocupado: x.ocupado === true });
      mudar({ presentes: [...vistos.values()].slice(0, 50) });
    },
    receber: (ev, x) => {
      const m = x as Partial<Desafio> & { para?: string };
      if (m?.para !== ABA || typeof m.de !== 'string') return;
      const nome = D.apelido(m.nome) || 'Alguém';
      if (ev === 'desafio' && D.salaValida(m.sala ?? null)) {
        if (ver().sala) saguao?.enviar('recusa', { para: m.de, de: ABA, nome: ver().nome });
        else { mudar({ desafio: { de: m.de, nome, sala: m.sala! } }); som.apito(); vibrar([60, 60, 60]); }
      } else if (ev === 'desistiu' && ver().desafio?.de === m.de) mudar({ desafio: null });
      else if (ev === 'recusa' && ver().chamei && !ver().ele) { sairDaSala(); mudar({ recado: `${nome} não pode jogar agora.` }); }
    },
  });
  marcar();
}
export function sairDoOnline(): void {
  sairDaSala();
  saguao?.fechar(); saguao = null;
  mudar({ presentes: [], desafio: null, recado: '', ligado: false });
  L.irParaMenu(); som.toque();
}

export function desafiar(p: Presente): void {
  const sala = D.novaSala(ver().modo, sorteio(8));
  entrarNaSala(sala);
  mudar({ chamei: p.nome });
  chamado = p.aba;
  saguao?.enviar('desafio', { para: p.aba, de: ABA, nome: ver().nome, sala });
}
let chamado = '';
export function responder(aceita: boolean): void {
  const d = ver().desafio;
  mudar({ desafio: null });
  if (!d) return;
  if (aceita) entrarNaSala(d.sala); else { saguao?.enviar('recusa', { para: d.de, de: ABA, nome: ver().nome }); som.toque(); }
}
export const criarSala = () => entrarNaSala(D.novaSala(ver().modo, sorteio(8)));
export const eAmistoso = () => D.modoDaSala(ver().sala) === 'amistoso';

// ---------- Sala ----------

function endereco(sala: string | null): string {
  const u = new URL(location.href);
  if (sala) u.searchParams.set('sala', sala); else u.searchParams.delete('sala');
  return u.href;
}
export const linkDaSala = () => `${location.origin}${location.pathname}?sala=${ver().sala}`;

function entrarNaSala(sala: string): void {
  canal?.fechar();
  mudar({ ...SALA_VAZIA, sala, etapa: 'sala', ligado: false, desafio: null, recado: '' });
  // Se o celular recarregar a página na volta do WhatsApp, cai de novo na mesma sala.
  history.replaceState(null, '', endereco(sala));
  canal = abrirCanal(`sala-${sala}`, { estado: (ligado) => { mudar({ ligado }); if (ligado) enviar(); }, receber: (ev, x) => { if (ev === 'aviso') receber(D.lerAviso(x)); } });
  clearInterval(relogio); relogio = setInterval(tique, 250);
  marcar(); som.toque();
}
export function sairDaSala(): void {
  if (!ver().sala) return;
  if (chamado && !ver().ele) saguao?.enviar('desistiu', { para: chamado, de: ABA, nome: ver().nome });
  chamado = '';
  enviar(true);
  canal?.fechar(); canal = null; clearInterval(relogio);
  history.replaceState(null, '', endereco(null));
  mudar({ ...SALA_VAZIA, sala: '', nome: ficha.nome, etapa: temNome() ? 'saguao' : 'nome', ligado: !!saguao });
  marcar();
  if (L.ler().tela === 'jogo') L.por({ tela: 'online' });
}

function enviar(saiu = false): void {
  if (!canal) return;
  const { nome, clube, ele, pronto, feito, canto, lance } = ver();
  const a: D.Aviso = { v: D.VERSAO, pessoa: ficha.pessoa, aba: ABA, nome, clube, par: ele?.pessoa ?? null, pronto, feito, voce: ele?.feito ?? D.NADA, canto, lance, saiu };
  enviado = Date.now();
  canal.enviar('aviso', a);
}

function receber(a: D.Aviso | null): void {
  if (!a || a.aba === ABA) return;
  const { ele, pronto, feito } = ver();
  if (a.v !== D.VERSAO) { mudar({ versao: true }); return; }
  if (a.par && a.par !== ficha.pessoa) { if (!ele) mudar({ cheia: true }); return; }
  if (ele && ele.pessoa !== a.pessoa) return;
  if (a.saiu) {
    if (!ele) return;
    // Antes do primeiro jogo a sala continua aberta para outra pessoa.
    if (feito.jogo) mudar({ ele: { ...ele, saiu: true } }); else mudar({ ele: null, pronto: 0 });
    return;
  }
  const novo: Outro = { ...a, clube: clubeOk(a.clube), feito: ele ? D.maisNovo(ele.feito, a.feito) : a.feito, quando: Date.now() };
  mudar({ ele: novo, sumiu: null, cheia: false });
  if (!ele) { som.apito(); vibrar(40); enviar(); }
  // Recarreguei a página no meio: o outro lembra das minhas cobranças.
  if (D.maisNovo(feito, a.voce) !== feito) {
    const d = D.disputaDe(a.voce, novo.feito, primeiro());
    mudar({ feito: a.voce, pronto: Math.max(pronto, a.voce.jogo), vistas: D.feitas(d) });
    if (!eAmistoso() || D.feitas(d)) { mudar({ min: 90 }); turno(); } else { mudar({ min: A.minutoDe(cena()) }); andar(); }
    return;
  }
  comecar();
  if (ver().etapa === 'vestiario') { andar(); return; }
  const v = ver().vez;
  if (!v) return;
  if (v.bato) tentar(); else assistir();
}

/** Os dois celulares chegam à mesma resposta sem combinar. */
const primeiro = () => { const e = ver().ele!; return `${ficha.pessoa}${ABA}` < `${e.pessoa}${e.aba}`; };
export const disputa = (): Disputa => { const { feito, ele } = ver(); return D.disputaDe(feito, ele?.feito ?? D.NADA, ele ? primeiro() : true); };
export const disputaVista = (): Disputa => D.ateAqui(disputa(), ver().vistas);

export function ficarPronto(sim = true): void {
  const { feito } = ver();
  som.liberar(); som.toque();
  mudar({ pronto: sim ? feito.jogo + 1 : feito.jogo });
  enviar(); comecar();
}
/** No amistoso os dois times têm força parecida. */
export function combinam(): boolean { const { clube, ele } = ver(); return !eAmistoso() || !ele || A.parelhos(clubeBase(clube).forca, clubeBase(ele.clube).forca); }
function comecar(): void {
  const { feito, pronto, ele, etapa } = ver(), j = feito.jogo + 1;
  if (!ele || (etapa !== 'sala' && etapa !== 'fim')) return;
  // Se o outro já começou, é porque viu os dois prontos.
  if (ele.feito.jogo < j) {
    if (pronto !== j || ele.pronto < j) return;
    if (!combinam()) { if (!primeiro()) { mudar({ pronto: feito.jogo, recado: `${ele.nome} confirmou antes. Escolha um time de força parecida.` }); enviar(); } return; }
  }
  mudar({ feito: { ...D.NADA, jogo: j }, pronto: j, vistas: 0, canto: null, lance: null, vez: null, min: 0, recado: '' });
  enviar(); som.apito();
  if (eAmistoso()) andar(); else turno();
}

// ---------- Cobranças ----------

/** `lance` guarda a última cobrança que passou aqui; fica até a próxima, para o outro que perdeu o recado. */
const doLance = (i: number): D.Lance | null => { const { lance: l, feito } = ver(); return l && l.jogo === feito.jogo && l.i === i ? l : null; };

function turno(): void {
  const { ele, feito, sala } = ver();
  if (!ele) return;
  const d = disputa();
  let v = D.vez(disputaVista());
  // Cobrança que já aconteceu enquanto a página recarregava: conta, mas não passa de novo.
  while (v && v.i < D.feitas(d) && !(!v.bato && !doLance(v.i) && ele.lance?.jogo === feito.jogo && ele.lance.i === v.i)) { mudar({ vistas: v.i + 1 }); v = D.vez(disputaVista()); }
  if (!v) { acabar(); return; }
  mudar({ vez: v, mirado: null, prazo: Date.now() + (v.bato ? T.duelo.mirar : T.duelo.defender) * 1000, etapa: 'cobranca' });
  const eu = clubeBase(ver().clube), rival = clubeBase(ele.clube), seed = D.seedDaSala(sala), [bate, pega] = v.bato ? [eu, rival] : [rival, eu];
  // Ninguém leva o craque da carreira: os dois batem com um jogador comum.
  const fig = figurino(bate, pega, (seed + (v.bato === primeiro() ? 0 : 2)) % 5, 'surrada', 'noite');
  L.montarPara(dono, 'online', D.cobranca(seed, feito.jogo, v.i, 1), D.ATLETA_DUELO, fig, { defende: !v.bato, mirou: mirar });
  if (v.bato) tentar(); else assistir();
}
const dono: L.Dono = {
  decidiu: () => undefined, driblou: () => undefined,
  mostrou: () => { const v = ver().vez; if (v) mudar({ vistas: Math.max(ver().vistas, v.i + 1) }); },
  proximo: () => { if (ver().ele && !ver().ele!.saiu) turno(); },
};

function mirar(c: Comando): void { mudar({ mirado: c }); vibrar(15); tentar(); }
/** Já mirei e o goleiro já escolheu: quem bate faz a conta e publica antes de a bola sair. */
function tentar(): void {
  const { vez: v, mirado, ele, feito, sala } = ver(), k = ele?.canto;
  if (!v?.bato || !mirado || doLance(v.i) || !k || k.jogo !== feito.jogo || k.i !== v.i || feito.chutes.length !== v.n) return;
  const s = D.cobranca(D.seedDaSala(sala), feito.jogo, v.i, k.canto), gol = D.bater(s, mirado);
  mudar({ feito: { ...feito, chutes: [...feito.chutes, gol] }, lance: { ...k, comando: mirado, gol } });
  enviar();
  L.obterPalco()?.executar(s, mirado);
}
export function escolherCanto(canto: number): void {
  const { vez: v, feito, canto: k } = ver();
  if (!v || v.bato || (k?.jogo === feito.jogo && k.i === v.i)) return;
  mudar({ canto: { jogo: feito.jogo, i: v.i, canto } });
  vibrar(15); som.toque(); enviar();
}
function assistir(): void {
  const { vez: v, ele, feito, sala } = ver(), l = ele?.lance;
  if (!v || v.bato || doLance(v.i) || !l || l.jogo !== feito.jogo || l.i !== v.i) return;
  mudar({ lance: l });
  const s = D.cobranca(D.seedDaSala(sala), l.jogo, l.i, l.canto);
  L.obterPalco()?.executar(s, D.repetir(s, l.comando, l.gol));
}

/** No amistoso com vencedor no tempo normal não houve pênaltis. */
export const venceu = (): boolean => { const [a, b] = golsJa(); return eAmistoso() && a !== b ? a > b : D.venci(disputa()); };
function acabar(): void {
  const { ele, feito, sala } = ver(), id = `${sala}-${feito.jogo}`, r = ficha.contra[ele!.pessoa] ?? { nome: '', v: 0, d: 0, ultimo: '' }, ganhei = venceu();
  if (r.ultimo !== id) {
    const p = placarPenaltis(disputa()), g = golsJa(), am = eAmistoso(), bateram = D.feitas(disputa()) > 0;
    const jogo: Jogo = { modo: am ? 'amistoso' : 'penaltis', gols: am ? g : p, ...(am && bateram ? { pen: p } : {}), clubes: [ver().clube, ele!.clube], ganhei };
    ficha.contra[ele!.pessoa] = { nome: ele!.nome, v: r.v + (ganhei ? 1 : 0), d: r.d + (ganhei ? 0 : 1), ultimo: id, jogos: [jogo, ...(Array.isArray(r.jogos) ? r.jogos : [])].slice(0, 10) }; guardar();
    if (ganhei) som.campeao(); else som.apito();
  }
  mudar({ etapa: 'fim', vez: null });
  L.por({ tela: 'online' });
  comecar();
}
export const retrospecto = (pessoa: string): Retrospecto | null => ficha.contra[pessoa] ?? null;

/** Sem sinal por este tempo, o outro caiu. */
const CAIU = 9000;
/** Depois disto dá para encerrar. */
export const ESPERA = 60;
function tique(): void {
  const t = Date.now(), { ele, sumiu, vez: v, mirado, canto, feito, prazo, ligado } = ver();
  if (t - enviado > 2500) enviar();
  if (!ele || ele.saiu) return;
  if (!ligado) { if (sumiu !== null) mudar({ sumiu: null }); ele.quando = t; return; }
  if (sumiu === null && t - ele.quando > CAIU) { if (feito.jogo) mudar({ sumiu: t }); else mudar({ ele: null, pronto: 0 }); }
  if (ver().maquina) { ele.quando = t; robo(t); }
  tempoDoAmistoso(t);
  if (!v || t < prazo || v.i < ver().vistas) return;
  if (v.bato) { if (!mirado) mirar(D.chuteNoSusto()); } else if (canto?.jogo !== feito.jogo || canto.i !== v.i) escolherCanto(1);
}

// ---------- Amistoso ----------

const dele = (): D.Feito => { const { ele, feito } = ver(); return ele && ele.feito.jogo === feito.jogo ? ele.feito : D.NADA; };
export function cena(): A.Cena {
  const { feito, ele, min, sala, clube } = ver(), d = dele(), dono = !ele || primeiro(), f = (id: string) => clubeBase(id).forca;
  const lados = <X,>(meu: X, seu: X): [X, X] => (dono ? [meu, seu] : [seu, meu]);
  return { seed: derivar(D.seedDaSala(sala), feito.jogo), lado: dono ? 0 : 1, min, taticas: lados(feito.taticas, d.taticas), lances: lados(feito.lances, d.lances), forcas: lados(f(clube), f(ele?.clube ?? clube)) };
}
export const golsJa = (): [number, number] => [A.gols(ver().feito.lances), A.gols(dele().lances)];
export const taticasDoTempo = (): [A.Tatica | undefined, A.Tatica | undefined] => { const q = ver().min >= 45 ? 1 : 0; return [ver().feito.taticas[q], dele().taticas[q]]; };

/** Vestiário enquanto faltar tática de alguém; senão, campo. */
export function andar(): void {
  const { etapa, feito, ele } = ver();
  if (!ele || !feito.jogo) return;
  const [minha, sua] = taticasDoTempo();
  if (minha && sua) { if (etapa !== 'campo') { som.apito(); mudar({ etapa: 'campo' }); L.por({ tela: 'online' }); } } else if (etapa !== 'vestiario') { mudar({ etapa: 'vestiario', prazo: Date.now() + T.amistoso.escolher * 1000 }); L.por({ tela: 'online' }); }
}
export function escolherTatica(t: A.Tatica): void {
  const { feito, etapa } = ver();
  if (etapa !== 'vestiario' || taticasDoTempo()[0]) return;
  mudar({ feito: { ...feito, taticas: [...feito.taticas, t] } });
  som.toque(); vibrar(15); enviar(); andar();
}
/** Um minuto a mais, se ninguém estiver com a bola. */
export function minuto(): void {
  const { etapa, min } = ver();
  if (etapa !== 'campo' || min >= 90 || A.pendente(cena())) return;
  mudar({ min: min + 1 });
}
export function fecharTempo(): void {
  const { min, etapa } = ver();
  if (etapa !== 'campo') return;
  if (min < 90) { const [x, y] = taticasDoTempo(); if (x && y) mudar({ min: min + 1 }); else andar(); return; }
  const [a, b] = golsJa();
  if (a === b) { som.apito(); turno(); } else acabar();
}

/** Pele do jogador comum do amistoso. */
export const PELE = 2;
/** O melhor atacante ou meia do elenco de começo de jogo: é o nome que a narração usa. */
export const estrela = (clube: string): number => { const l = elencoDe(clube), f = l.filter((n) => 'MA'.includes(JOGADORES[n - 1000]?.setor ?? 'G')); return (f.length ? f : l).reduce((a, b) => ((JOGADORES[b - 1000]?.over ?? 0) > (JOGADORES[a - 1000]?.over ?? 0) ? b : a), (f[0] ?? l[0])!); };

let dribles: Etapa[] = [], final: Etapa[] = [];
export function abrirLance(): void {
  const c = cena(), l = A.pendente(c), { ele, clube } = ver();
  if (!l || l.lado !== c.lado || !ele) return;
  dribles = []; final = [];
  mudar({ prazo: Date.now() + T.amistoso.jogar * 1000 });
  L.montarPara(donoLance, 'amistoso', A.situacaoDe(l), A.ATLETA_AMISTOSO, figurino(clubeBase(clube), clubeBase(ele.clube), PELE, 'surrada', (['dia', 'tarde', 'noite'] as const)[c.seed % 3]));
}
/** O resultado só vai para o outro quando aparece aqui: os dois gritam gol juntos. */
function publicar(f: A.Fim): void {
  const c = cena(), l = A.pendente(c), { feito } = ver();
  if (!l || l.lado !== c.lado) return;
  mudar({ feito: { ...feito, lances: [...feito.lances, f] } });
  enviar();
}
const donoLance: L.Dono = {
  driblou: (ok, qual) => { dribles = final = [...dribles, { tipo: 'drible', ok, ...(qual ? { qual } : {}) }]; mudar({ prazo: Date.now() + T.amistoso.jogar * 1000 }); },
  // No rebote o segundo chute substitui o primeiro.
  decidiu: (r) => { const t = L.ler().sit!.tipo; final = [...dribles, ...etapasDe(r, t === 'passe' || t === 'lancamento')]; },
  mostrou: () => publicar(A.fimDe(final)),
  proximo: () => L.por({ tela: 'online' }),
};
function tempoDoAmistoso(t: number): void {
  const { etapa, prazo } = ver(), l = L.ler();
  if (t < prazo) return;
  if (etapa === 'vestiario') escolherTatica('meio');
  else if (etapa === 'campo' && l.tela === 'jogo' && l.modo === 'amistoso' && (l.fase === 'mira' || l.fase === 'entrada')) { publicar(0); L.por({ tela: 'online' }); }
}

// ---------- Máquina ----------

const MAQUINA = 'maquina';
export const contraMaquina = () => !!ver().maquina;
/** Mesma sala, sem internet: do outro lado há um robô que joga pelas mesmas regras. */
export function jogarMaquina(): void {
  som.liberar(); canal?.fechar(); canal = null;
  mudar({ ...SALA_VAZIA, nome: ver().nome || 'Você', sala: D.novaSala(ver().modo, sorteio(8)), etapa: 'sala', ligado: true, maquina: 'medio', desafio: null, recado: '' });
  clearInterval(relogio); relogio = setInterval(tique, 250);
  marcar(); som.toque();
  falar({});
}
export const definirNivel = (maquina: Robo) => { if (maquina in ROBOS) mudar({ maquina }); som.toque(); };
function falar(p: Partial<D.Aviso>): void {
  const { ele, feito, clube } = ver();
  receber({ v: D.VERSAO, pessoa: MAQUINA, aba: MAQUINA, nome: 'Máquina', clube: ele?.clube ?? clube, par: ficha.pessoa, pronto: ele?.pronto ?? 0, feito: ele?.feito ?? D.NADA, voce: feito, canto: ele?.canto ?? null, lance: ele?.lance ?? null, saiu: false, ...p });
}
const TODOS = [...CLUBES, ...Object.values(CLUBES_EUROPA).flat()];
let pensa = 0;
/** Um tempo antes de agir, para parecer gente. */
function pensou(t: number, ms: number): boolean { if (!pensa) { pensa = t + ms; return false; } if (t < pensa) return false; pensa = 0; return true; }
function robo(t: number): void {
  const { etapa, ele, pronto, feito, clube, maquina, vez: v, mirado, canto, sala } = ver(), acaso = new Rng(crypto.getRandomValues(new Uint32Array(1))[0]!);
  if (!ele || !maquina) return;
  if (etapa === 'sala' || etapa === 'fim') {
    if (etapa === 'sala' && ver().escolheu && (ele.clube === clube || !A.parelhos(clubeBase(clube).forca, clubeBase(ele.clube).forca))) {
      const l = TODOS.filter((c) => c.id !== clube && A.parelhos(c.forca, clubeBase(clube).forca));
      if (l.length) { falar({ clube: l[acaso.inteiro(0, l.length - 1)]!.id }); return; }
    }
    if (pronto > feito.jogo && ele.pronto < pronto && pensou(t, 500)) falar({ pronto });
    return;
  }
  if (ele.feito.jogo < feito.jogo) { falar({ feito: { ...D.NADA, jogo: feito.jogo } }); return; }
  if (etapa === 'vestiario') { if (!taticasDoTempo()[1] && pensou(t, 1500)) falar({ feito: { ...ele.feito, taticas: [...ele.feito.taticas, A.TATICAS[acaso.inteiro(0, 2)]!] } }); return; }
  if (etapa === 'campo') {
    const c = cena(), l = A.pendente(c);
    if (l && l.lado !== c.lado && pensou(t, 3200)) falar({ feito: { ...ele.feito, lances: [...ele.feito.lances, A.fimDe(jogarChance(A.situacaoDe(l), A.ATLETA_AMISTOSO, maquina, acaso))] } });
    return;
  }
  if (etapa !== 'cobranca' || !v) return;
  const deste = (x: D.Escolha | null) => x?.jogo === feito.jogo && x.i === v.i;
  if (v.bato) { if (mirado && !deste(ele.canto) && pensou(t, 600)) falar({ canto: { jogo: feito.jogo, i: v.i, canto: acaso.inteiro(0, 5) } }); } else if (deste(canto) && !deste(ele.lance) && pensou(t, 900)) {
    const s = D.cobranca(D.seedDaSala(sala), feito.jogo, v.i, canto!.canto), comando = chutarRobo(s, D.ATLETA_DUELO, maquina, acaso).comando, gol = D.bater(s, comando);
    falar({ feito: { ...ele.feito, chutes: [...ele.feito.chutes, gol] }, lance: { jogo: feito.jogo, i: v.i, canto: canto!.canto, comando, gol } });
  }
}

/** Manchete da cobrança para os dois lados. */
export function manchete(r: Resultado): { titulo: string; sub: string; bom: boolean } | null {
  const { vez: v, ele, lance } = ver();
  if (!v || v.bato || !ele) return null;
  const mesmo = lance && Math.sign(D.CANTOS[lance.canto]!.x) === Math.sign(r.chegada?.x ?? 9);
  if (r.gol) return { titulo: 'GOL!', sub: mesmo ? `Você acertou o lado, mas ${ele.nome} caprichou.` : `${ele.nome} tirou de você.`, bom: false };
  if (r.desfecho === 'trave') return { titulo: 'NA TRAVE!', sub: 'Dessa você escapou.', bom: true };
  if (r.desfecho === 'fora') return { titulo: 'PRA FORA!', sub: `${ele.nome} mandou longe.`, bom: true };
  return { titulo: 'VOCÊ PEGOU!', sub: 'Leu o canto e buscou.', bom: true };
}

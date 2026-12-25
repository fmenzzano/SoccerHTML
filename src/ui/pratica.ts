import { create } from 'zustand';
import type { Aparencia } from '../data/aparencia';
import { CHUTEIRAS } from '../data/chuteiras';
import { PELES } from '../data/aparencia';
import * as K from '../core/carreira';
import { TUTORIAL, pratica } from '../data/situacoes';
import { aplicarLance, avancar, etapasDe, novaPartida, situacaoDaChance, type Disputa, type Partida } from '../core/partida';
import { Rng } from '../core/rng';
import { CLUBES, clubeBase } from '../data/clubes';
import type { Atributos, Resultado } from '../core/tipos';
import type { Figurino } from '../scene/palco';
import { som } from '../audio/som';
import * as C from './carreira';
import * as L from './loja';

export const NIVEIS = [['Fraco', 45], ['Médio', 66], ['Elite', 86]] as const;
interface Estado { id: string; nivel: number; /** 0 é o seu jogador; os outros são atletas com tudo nesse nível. */ quem: number; tentativas: number; certos: number; passo: number; tentativa: number; acertou: boolean; volta: 'casa' | 'menu';
  /** Disputa de exemplo: o jogo de mentira, o rival e o seu clube. */ disputa: Partida | null; /** Como estava quando você foi bater: só muda depois de visto. */ placar: Partida | null; clubes: [string, string] }
export const usePratica = create<Estado>(() => ({ id: 'rolando', nivel: 45, quem: 0, tentativas: 0, certos: 0, passo: 0, tentativa: 0, acertou: false, volta: 'menu', disputa: null, placar: null, clubes: ['FER', 'ABC'] }));
const { getState: ver, setState: mudar } = usePratica;

const FIG = (pele: number, aparencia?: Aparencia): Figurino => ({ ...(aparencia ? { aparencia } : {}), nos: { camisa: '#ffc91f', calcao: '#123c8c', meiao: '#ffffff', numero: '#123c8c' }, eles: { camisa: '#6a35b8', calcao: '#6a35b8', meiao: '#ffffff', numero: '#ffffff' }, pele: pele % PELES.length, numero: 10, chuteira: CHUTEIRAS[0]!.cor, clima: 'tarde' });

// ---------- Situações de jogo ----------

export function abrirSituacoes(volta: Estado['volta']): void { mudar({ volta }); if (volta === 'casa') C.irAba('situacoes'); else { L.por({ tela: 'situacoes' }); som.toque(); } }
export const ajustar = (e: Partial<Pick<Estado, 'nivel' | 'quem'>>) => { mudar(e); som.toque(); };
export function praticar(id: string): void { mudar({ id, tentativas: 0, certos: 0 }); if (id === 'disputa') comecarDisputa(); else lance(); som.toque(); }
/** Para sentir quanto o jogador muda até o topo. */
export const ATLETAS = [[60, 'Bom de bola'], [70, 'Titular da Série A'], [80, 'Craque da seleção'], [90, 'Príncipe da Vila, no auge'], [100, 'O Rei']] as const;
export const atributosDe = (quem: number): Atributos => {
  const c = C.atual();
  if (!quem && c) return K.emCampo(c, 100);
  const v = quem || 60; return { finalizacao: v, forca: v, efeito: v, mentalidade: v, passe: v, drible: v, velocidade: v };
};
const atributos = (): Atributos => atributosDe(ver().quem);
function lance(): void {
  const { id, nivel } = ver(), c = C.atual(), d = pratica(id).drible, emprestado = d ? { drible: d, repertorio: d } : {};
  L.montarPara(donoSituacao, 'situacao', pratica(id).criar(L.novaSeed(), nivel), { ...atributos(), ...emprestado }, FIG(c?.pele ?? 2, c?.aparencia));
}
const contar = (ok: boolean) => mudar({ tentativas: ver().tentativas + 1, certos: ver().certos + (ok ? 1 : 0) });
const donoSituacao: L.Dono = {
  driblou: () => undefined, decidiu: () => undefined,
  mostrou: (r: Resultado) => contar(r.gol),
  proximo: lance,
};
export function sairDaPratica(): void {
  if (L.ler().modo === 'tutorial') { acabarTutorial(); return; }
  if (ver().volta === 'casa' && C.atual()) C.abrir('situacoes'); else { L.irParaMenu(); L.por({ tela: 'situacoes' }); }
}

// ---------- Disputa de pênaltis de exemplo ----------

function comecarDisputa(): void {
  const c = C.atual(), seed = L.novaSeed(), nos = c?.clube ?? 'FER', rival = new Rng(seed).escolher(CLUBES.filter((k) => k.id !== nos)).id;
  const p = novaPartida({ seed, mandante: true, neutro: true, forcaNossa: 70, forcaDeles: 25 + ver().nivel, peso: 'comum', energia: 100, marcacao: 0, elenco: 60, dez: true, capitao: false, posicao: 'meio', torcida: 50, entra: 0, mata: true });
  const vazia: Disputa = { comeca: seed % 2 ? 'nos' : 'eles', nos: [], eles: [] };
  mudar({ clubes: [nos, rival], disputa: { ...p, min: 90, nos: 1, eles: 1, disputa: vazia, linhas: [{ min: 90, quem: 'neutro', tipo: 'penaltis', texto: 0 }] } });
  L.por({ tela: 'disputa' });
}
export const denovoDisputa = () => { comecarDisputa(); som.toque(); };
export function cobrancaDaDisputa(): void { const p = ver().disputa; if (p) mudar({ disputa: avancar(p) }); }
export function baterNaDisputa(): void {
  const p = ver().disputa, c = C.atual(), [nos, rival] = ver().clubes;
  if (!p || p.aberta === null) return;
  const a = atributos();
  mudar({ placar: p });
  L.montarPara(donoDisputa, 'situacao', situacaoDaChance(p, a.velocidade ?? 60), a, C.figurino(clubeBase(nos), clubeBase(rival), c?.pele ?? 2, c?.calcada ?? 'surrada', 'noite', 10, c?.aparencia));
}
const donoDisputa: L.Dono = {
  driblou: () => undefined, mostrou: () => mudar({ placar: ver().disputa }),
  decidiu: (r) => { const p = ver().disputa; if (p && p.aberta !== null) mudar({ disputa: aplicarLance(p, etapasDe(r, false)) }); },
  proximo: () => L.por({ tela: 'disputa' }),
};

// ---------- Tutorial ----------

export function comecarTutorial(): void { mudar({ passo: 0, tentativa: 0, acertou: false }); passo(); som.toque(); }
function passo(): void {
  const { passo: i, tentativa } = ver();
  mudar({ acertou: false });
  L.montarPara(donoTutorial, 'tutorial', TUTORIAL[i]!.criar(tentativa), { finalizacao: 78, forca: 65, efeito: 75, mentalidade: 80, passe: 85, drible: 59, velocidade: 70 }, FIG(C.useCarreira.getState().rascunho.pele));
}
const donoTutorial: L.Dono = {
  driblou: (ok) => { if (ok) mudar({ acertou: true }); },
  decidiu: (r, parcial) => { if (!parcial && (r.gol || r.desfecho === 'recebido')) mudar({ acertou: true }); },
  mostrou: () => undefined,
  proximo: () => {
    const { passo: i, tentativa, acertou } = ver();
    if (!acertou) { mudar({ tentativa: tentativa + 1 }); passo(); return; }
    if (i + 1 >= TUTORIAL.length) { acabarTutorial(); return; }
    mudar({ passo: i + 1, tentativa: 0 }); passo();
  },
};
/** Pular vale como feito: não pergunta de novo. */
export function acabarTutorial(): void {
  L.salvar({ tutorial: true, jaJogou: true });
  if (C.atual()) L.irParaMenu(); else C.abrirCriacao();
}

import { create } from 'zustand';
import type { Aparencia } from '../data/aparencia';
import { CHUTEIRAS } from '../data/chuteiras';
import { PELES } from '../scene/palco';
import * as K from '../core/carreira';
import { ATLETA_LAB } from '../core/cenarios';
import { TUTORIAL, pratica } from '../data/situacoes';
import type { Atributos, Resultado } from '../core/tipos';
import type { Figurino } from '../scene/palco';
import { carregarAtleta, type Pacote } from '../scene/atleta';
import { som } from '../audio/som';
import * as C from './carreira';
import * as L from './loja';

export const NIVEIS = [['Fraco', 45], ['Médio', 66], ['Elite', 86]] as const;
interface Estado { id: string; nivel: number; /** Atributos do seu jogador ou um atleta mediano. */ meus: boolean; tentativas: number; certos: number; passo: number; tentativa: number; acertou: boolean; volta: 'casa' | 'menu';
  /** Amostra do boneco novo: com qual corpo o lance abre. */ corpo: 'novo' | 'atual'; baixando: boolean; falhou: boolean }
export const usePratica = create<Estado>(() => ({ id: 'rolando', nivel: 45, meus: true, tentativas: 0, certos: 0, passo: 0, tentativa: 0, acertou: false, volta: 'menu', corpo: 'novo', baixando: false, falhou: false }));
const { getState: ver, setState: mudar } = usePratica;

const FIG = (pele: number, aparencia?: Aparencia): Figurino => ({ ...(aparencia ? { aparencia } : {}), nos: { camisa: '#ffc91f', calcao: '#123c8c', meiao: '#ffffff', numero: '#123c8c' }, eles: { camisa: '#6a35b8', calcao: '#6a35b8', meiao: '#ffffff', numero: '#ffffff' }, pele: pele % PELES.length, numero: 10, chuteira: CHUTEIRAS[0]!.cor, clima: 'tarde' });

// ---------- Situações de jogo ----------

export function abrirSituacoes(volta: Estado['volta']): void { mudar({ volta }); if (volta === 'casa') C.irAba('situacoes'); else { L.por({ tela: 'situacoes' }); som.toque(); } }
export const ajustar = (e: Partial<Pick<Estado, 'nivel' | 'meus'>>) => { mudar(e); som.toque(); };
let boneco: Pacote | null = null, semente = 0;
export const naAmostra = (id: string) => id.startsWith('amostra');
/** Baixa o boneco novo só quando alguém abre a amostra. */
export async function abrirAmostra(id: string): Promise<void> {
  if (ver().baixando) return;
  if (!boneco) {
    mudar({ baixando: true, falhou: false });
    try { boneco = await carregarAtleta(); } catch { mudar({ falhou: true }); return; } finally { mudar({ baixando: false }); }
  }
  // Quem saiu da lista enquanto baixava não é puxado de volta.
  if (L.ler().tela !== 'situacoes' && !(L.ler().tela === 'casa' && C.useCarreira.getState().aba === 'situacoes')) return;
  mudar({ corpo: 'novo' }); praticar(id);
}
/** O mesmo lance de novo, com o outro boneco. */
export function trocarBoneco(): void { mudar({ corpo: ver().corpo === 'novo' ? 'atual' : 'novo' }); lance(semente); som.toque(); }
export function praticar(id: string): void { mudar({ id, tentativas: 0, certos: 0 }); lance(); som.toque(); }
function lance(seed = L.novaSeed()): void {
  const { id, nivel, meus, corpo } = ver(), c = C.atual();
  const a: Atributos = meus && c ? K.emCampo(c, 100) : { ...ATLETA_LAB, passe: 60, drible: 60, velocidade: 60 };
  L.montarPara(donoSituacao, 'situacao', pratica(id).criar(seed, nivel), a, { ...FIG(c?.pele ?? 2, c?.aparencia), novo: naAmostra(id) && corpo === 'novo' ? boneco : null });
  semente = seed;
}
const contar = (ok: boolean) => mudar({ tentativas: ver().tentativas + 1, certos: ver().certos + (ok ? 1 : 0) });
const donoSituacao: L.Dono = {
  driblou: () => undefined, decidiu: () => undefined,
  mostrou: (r: Resultado) => contar(r.gol),
  proximo: () => lance(),
};
export function sairDaPratica(): void {
  if (L.ler().modo === 'tutorial') { acabarTutorial(); return; }
  if (ver().volta === 'casa' && C.atual()) C.abrir('situacoes'); else { L.irParaMenu(); L.por({ tela: 'situacoes' }); }
}

// ---------- Tutorial ----------

export function comecarTutorial(): void { mudar({ passo: 0, tentativa: 0, acertou: false }); passo(); som.toque(); }
function passo(): void {
  const { passo: i, tentativa } = ver();
  mudar({ acertou: false });
  L.montarPara(donoTutorial, 'tutorial', TUTORIAL[i]!.criar(tentativa), { finalizacao: 78, forca: 65, efeito: 75, mentalidade: 80, passe: 85, drible: 95, velocidade: 70 }, FIG(C.useCarreira.getState().rascunho.pele));
}
const donoTutorial: L.Dono = {
  driblou: (ok) => { if (ok) mudar({ acertou: true }); },
  decidiu: (r) => { if (r.gol || r.desfecho === 'recebido') mudar({ acertou: true }); },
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

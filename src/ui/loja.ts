import { create } from 'zustand';
import { ATLETA_LAB, criarSituacao } from '../core/cenarios';
import { CHUTES, pontuar, situacaoDesafio, type Pontos } from '../core/desafio';
import type { Atributos, Resultado, Situacao, NomeDrible } from '../core/tipos';
import { gravar, salvoInicial, type Marca, type Salvo } from '../save/local';
import type { Fase, Figurino, Online, Palco } from '../scene/palco';
import { baixar, entrou, enviar } from '../save/nuvem';
import { som } from '../audio/som';

export type Modo = 'primeiro' | 'desafio' | 'treino' | 'teste' | 'partida' | 'treinoClube' | 'situacao' | 'tutorial' | 'online' | 'amistoso';
export type Treino = 'parada' | 'rolando' | 'falta';
export type Tela = 'jogo' | 'menu' | 'placar' | 'criar' | 'contrato' | 'casa' | 'partida' | 'posjogo' | 'temporada' | 'janela' | 'fim' | 'situacoes' | 'aprender' | 'disputa' | 'conta' | 'taca' | 'online';

/** Regras de quem usa a cena fora do desafio (a carreira). */
export interface Dono { /** `parcial`: a falta ainda pode ganhar curva no ar; o resultado que vale vem depois. */ decidiu(r: Resultado, parcial: boolean): void; mostrou(r: Resultado): void; driblou(ok: boolean, qual?: NomeDrible): void; proximo(): void }
let dono: Dono | null = null;

interface Loja {
  tela: Tela;
  modo: Modo;
  treino: Treino;
  sit: Situacao | null;
  fase: Fase;
  seed: number;
  marcas: Marca[];
  /** Quantas marcas já podem aparecer (o resultado é salvo antes de ser visto). */
  vistas: number;
  gols: number;
  tentativas: number;
  resultado: Resultado | null;
  pontos: Pontos | null;
  bateuRecorde: boolean;
  /** Recorde ao começar: o último chute pode ser gravado duas vezes, com o rebote. */
  recordeAntes: { pontos: number; gols: number };
  dica: { texto: string; n: number } | null;
  semContexto: boolean;
  arrastando: boolean;
  salvo: Salvo;
  atleta: Atributos;
  nivelFixo: number | null;
}

export const useLoja = create<Loja>(() => ({
  tela: 'jogo', modo: 'primeiro', treino: 'parada', sit: null, fase: 'vazio', seed: 0, marcas: [], vistas: 0, gols: 0, tentativas: 0,
  resultado: null, pontos: null, bateuRecorde: false, recordeAntes: { pontos: 0, gols: 0 }, dica: null, semContexto: false, arrastando: false, salvo: salvoInicial(), atleta: { ...ATLETA_LAB }, nivelFixo: null,
}));
export const { getState: ler, setState: por } = useLoja;
// Telas cheias cobrem o estádio: a cena dorme para poupar bateria.
useLoja.subscribe((s) => { if (palco) palco.dormindo = s.tela !== 'jogo' && s.tela !== 'menu' && s.tela !== 'taca'; });

let palco: Palco | null = null;
export const definirPalco = (p: Palco | null) => { palco = p; };
export const obterPalco = () => palco;

export const novaSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;

let adiado: ReturnType<typeof setTimeout> | undefined;
/** Mostra já e grava em até 3 s: a carreira inteira a cada minuto de jogo pesava no celular. */
export function salvarDepois(m: Partial<Salvo>): void {
  por({ salvo: { ...ler().salvo, ...m, mudou: Date.now() } });
  adiado ??= setTimeout(gravarAdiado, 3000);
}
function gravarAdiado(): void {
  if (adiado === undefined) return;
  clearTimeout(adiado); adiado = undefined;
  void gravar(ler().salvo);
}
// Sair do navegador no meio grava o que faltava.
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (document.hidden) gravarAdiado(); }); window.addEventListener('pagehide', gravarAdiado); }

export function salvar(m: Partial<Salvo>): void {
  clearTimeout(adiado); adiado = undefined;
  const salvo = { ...ler().salvo, ...m, mudou: Date.now() };
  por({ salvo });
  void gravar(salvo);
  if ('carreira' in m) enviar(salvo.carreira, salvo.mudou);
}

/** Lance da carreira: quem chama recebe o resultado. */
export function montarPara(d: Dono, modo: Modo, s: Situacao, a: Atributos, fig: Figurino, online: Online | null = null): void {
  dono = d;
  por({ modo, sit: s, resultado: null, pontos: null, dica: null, arrastando: false, tela: 'jogo' });
  palco?.montar(s, a, fig, online);
}

function montar(s: Situacao): void {
  dono = null;
  const { atleta, nivelFixo } = ler();
  const sit = nivelFixo === null ? s : { ...s, goleiro: { ...s.goleiro, nivel: nivelFixo } };
  por({ sit, resultado: null, pontos: null, dica: null, arrastando: false, tela: 'jogo' });
  palco?.montar(sit, atleta);
}

let convite: (() => void) | null = null;
export const definirConvite = (f: () => void) => { convite = f; };

export function iniciar(salvo: Salvo): void {
  por({ salvo });
  aplicarOpcoes();
  // Quem abriu um convite vai direto para a sala.
  if (convite) { irParaMenu(); convite(); } else if (salvo.jaJogou) irParaMenu(); else primeiroChute();
  if (entrou()) void baixar().then((r) => {
    // Só troca no menu, e só se a conta tem algo mais novo que este aparelho.
    if (r && r.mudou > ler().salvo.mudou && ler().tela === 'menu') { const s = { ...ler().salvo, carreira: r.carreira, mudou: r.mudou }; por({ salvo: s }); void gravar(s); }
  }).catch(() => undefined);
}

export function primeiroChute(): void {
  por({ modo: 'primeiro' });
  const s = criarSituacao('parada', 2024, 12, 'direita');
  montar({ ...s, bola: { x: -0.6, z: 15.5, vx: 0, vz: 0 }, goleiro: { nivel: 12, x: 0.75, z: 0.7 } });
}

export function comecarDesafio(continuar = false): void {
  const d = ler().salvo.desafio;
  const seed = continuar && d ? d.seed : novaSeed();
  const marcas = continuar && d ? d.marcas : [];
  por({ modo: 'desafio', seed, marcas, vistas: marcas.length, bateuRecorde: false, recordeAntes: { pontos: ler().salvo.recorde, gols: ler().salvo.recordeGols } });
  if (!continuar) salvar({ desafio: null, jaJogou: true });
  montar(situacaoDesafio(seed, marcas.length));
}

export function comecarTreino(t: Treino): void {
  por({ modo: 'treino', treino: t, gols: 0, tentativas: 0 });
  proximoTreino();
}
function proximoTreino(): void {
  const { treino } = ler();
  const seed = novaSeed();
  montar(criarSituacao(treino, seed, 45 + (seed % 16)));
}

/** Ação principal depois de um lance. */
export function proximo(): void {
  const { modo, marcas, resultado } = ler();
  som.toque();
  if (modo === 'primeiro') { if (resultado?.gol) por({ tela: ler().salvo.tutorial ? 'criar' : 'aprender' }); else primeiroChute(); return; }
  if (dono) { dono.proximo(); return; }
  if (modo === 'treino') { proximoTreino(); return; }
  if (marcas.length >= CHUTES) { por({ tela: 'placar' }); return; }
  montar(situacaoDesafio(ler().seed, marcas.length));
}

export function repetirLance(): void { const s = ler().sit; if (s) montar(s.tipo === 'rebote' ? { ...s } : s); }

export function irParaMenu(): void {
  // Ao fundo, um lance parado; o menu cobre os toques.
  montar(criarSituacao('parada', 31, 40, 'normal'));
  por({ tela: 'menu' });
}

export const total = (m: readonly Marca[]) => m.reduce((s, x) => s + x.pontos, 0);
export const totalGols = (m: readonly Marca[]) => m.filter((x) => x.gol).length;

/** O índice em jogo é `vistas`: um rebote reescreve a mesma marca. */
export function decidiu(r: Resultado, parcial = false): void {
  const { modo, marcas, vistas, seed, salvo, recordeAntes: ra } = ler();
  if (dono) { dono.decidiu(r, parcial); return; }
  if (modo !== 'desafio') { if (!salvo.jaJogou) salvar({ jaJogou: true }); return; }
  const antes = marcas.slice(0, vistas);
  let seq = 0;
  for (let i = antes.length - 1; i >= 0 && antes[i]!.gol; i--) seq++;
  const p = pontuar(r, seq);
  const novas = [...antes, { gol: r.gol, pontos: p.total }];
  por({ marcas: novas });
  if (novas.length < CHUTES) { salvar({ desafio: { seed, marcas: novas } }); return; }
  const t = total(novas), g = totalGols(novas);
  por({ bateuRecorde: t > ra.pontos });
  salvar({ desafio: null, recorde: Math.max(t, ra.pontos), recordeGols: Math.max(g, ra.gols) });
}

export function mostrou(r: Resultado): void {
  const { modo, marcas, gols, tentativas } = ler();
  por({ resultado: r });
  if (dono) { dono.mostrou(r); return; }
  if (modo === 'treino') por({ gols: gols + (r.gol ? 1 : 0), tentativas: tentativas + 1 });
  if (modo !== 'desafio') return;
  const antes = marcas.slice(0, -1);
  let seq = 0;
  for (let i = antes.length - 1; i >= 0 && antes[i]!.gol; i--) seq++;
  por({ vistas: marcas.length, pontos: pontuar(r, seq) });
}

export function driblou(ok: boolean, qual?: NomeDrible): void { dono?.driblou(ok, qual); }

export function mudarFase(fase: Fase): void { por({ fase }); }
let nDica = 0;
export function mostrarDica(texto: string): void { por({ dica: { texto, n: ++nDica } }); }
export function mudarArraste(arrastando: boolean): void { por({ arrastando }); }
export function mudarContexto(semContexto: boolean): void { por({ semContexto }); }

export function opcao(k: keyof Salvo['opcoes']): void {
  const o = ler().salvo.opcoes;
  salvar({ opcoes: { ...o, [k]: !o[k] } });
  aplicarOpcoes();
  som.liberar();
  som.toque();
}

export function aplicarOpcoes(): void {
  const o = ler().salvo.opcoes;
  som.calar(o.mudo);
  if (!palco) return;
  palco.reduzirMovimento = o.reduzir;
  palco.folgaTempo = o.maisTempo ? 1.6 : 1;
}

export const definirAtleta = (a: Partial<Atributos>) => por({ atleta: { ...ler().atleta, ...a } });
export const definirNivel = (n: number | null) => por({ nivelFixo: n });

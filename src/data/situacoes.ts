import { criarRebote, criarSituacao } from '../core/cenarios';
import { criarDrible, criarDribleMeio, criarFila, criarPenalti } from '../core/drible';
import { posicaoBase } from '../core/goleiro';
import { criarPasse, criarPasseMeio } from '../core/passe';
import { Rng, derivar } from '../core/rng';
import type { Situacao } from '../core/tipos';

export type Grupo = 'Finalização' | 'Bola parada' | 'Criação';
export interface Pratica { id: string; nome: string; grupo: Grupo; texto: string; /** Ideia nova, ainda fora das partidas. */ ideia?: boolean; /** Drible emprestado, para experimentar o que ainda não sabe, e a instrução na tela. */ drible?: number; como?: string; criar(seed: number, nivel: number): Situacao }

const base = (nivel: number) => ({ vento: 0, defensores: [], goleiro: { nivel, x: 0, z: 0.7 } });

export const PRATICAS: Pratica[] = [
  { id: 'rolando', nome: 'Bola rolando', grupo: 'Finalização', texto: 'Chute com marcador chegando. Solte quando o anel encostar.', criar: (s, n) => criarSituacao('rolando', s, n) },
  { id: 'cara', nome: 'Cara a cara', grupo: 'Finalização', texto: 'O goleiro sai no seu pé. Tire dele ou cave com um arraste curto e lento.', ideia: true, criar: (s, n) => {
    const r = new Rng(derivar(s, 61)), x = r.entre(-3.5, 3.5), z = r.entre(13, 15), g = posicaoBase(x, z, 3.9);
    return { ...base(n), tipo: 'rolando', seed: s, bola: { x, z, vx: -Math.sign(x) * 0.5, vz: -2.4 }, goleiro: { nivel: n, x: g.x, z: g.z }, temAnel: true,
      defensores: [{ tipo: 'marcador', x: x + r.sinal() * 2.4, z: z + 5, altura: 1.84, pulo: 9 }] };
  } },
  { id: 'cruzamento', nome: 'Cruzamento rasteiro', grupo: 'Finalização', texto: 'A bola atravessa a área. Bata de primeira, no tempo do anel.', ideia: true, criar: (s, n) => {
    const r = new Rng(derivar(s, 62)), l = r.sinal(), x = l * r.entre(1.2, 2.4), z = r.entre(8.5, 10.5), g = posicaoBase(x * 2, z, 0.6);
    return { ...base(n), tipo: 'rolando', seed: s, bola: { x, z, vx: -l * 5.5, vz: 0.2 }, goleiro: { nivel: n, x: g.x + l * 0.7, z: g.z }, temAnel: true };
  } },
  { id: 'rebote', nome: 'Rebote', grupo: 'Finalização', texto: 'O goleiro soltou perto de você. O anel fecha mais rápido.', criar: (s, n) => {
    const r = new Rng(derivar(s, 63)), a = criarSituacao('parada', s, n);
    return criarRebote(a, { x: r.entre(-4, 4), z: r.entre(7, 11), goleiroX: r.sinal() * r.entre(1, 2.6), goleiroZ: 0.8 });
  } },
  { id: 'penalti', nome: 'Pênalti', grupo: 'Bola parada', texto: 'O goleiro já escolheu o canto. Escolha o seu.', criar: criarPenalti },
  { id: 'disputa', nome: 'Disputa de pênaltis', grupo: 'Bola parada', texto: 'A decisão inteira: veja cada cobrança no campinho e bata a terceira.', criar: criarPenalti },
  { id: 'falta', nome: 'Falta', grupo: 'Bola parada', texto: 'A mira mostra só o começo do caminho e não conta o vento. Com a bola no ar, uma arrastadinha para o lado dá a curva.', criar: (s, n) => criarSituacao('falta', s, n) },
  { id: 'escanteio', nome: 'Escanteio', grupo: 'Bola parada', texto: 'Da bandeirinha para quem ataca a área.', ideia: true, criar: (s, n) => {
    const r = new Rng(derivar(s, 64)), l = r.sinal();
    return { ...base(n), tipo: 'lancamento', escanteio: true, seed: s, bola: { x: l * 33, z: 0.8, vx: 0, vz: 0 }, temAnel: false, nivelTime: n - 4,
      companheiros: [{ x: l * r.entre(6, 8), z: r.entre(9, 11), vx: -l * 0.4, vz: -1.8, numero: 9 }, { x: -l * r.entre(1, 3), z: r.entre(9, 12), vx: l * 0.3, vz: -1.6, numero: 4 }],
      defensores: [{ tipo: 'zaga', x: l * 8.6, z: 6.4, altura: 1.84, pulo: 9 }, { tipo: 'zaga', x: l * 1.6, z: 6.2, altura: 1.84, pulo: 9 }, { tipo: 'zaga', x: -l * 4.4, z: 8, altura: 1.84, pulo: 9 }] };
  } },
  { id: 'passe', nome: 'Passe', grupo: 'Criação', texto: 'Arraste da bola até um companheiro livre.', criar: (s, n) => criarPasse('passe', s, n, n) },
  { id: 'lancamento', nome: 'Lançamento', grupo: 'Criação', texto: 'Mire à frente de quem corre, longe do zagueiro.', criar: (s, n) => criarPasse('lancamento', s, n, n) },
  { id: 'drible', nome: 'Drible', grupo: 'Criação', texto: 'Espere o bote e puxe para o lado da seta, ou use um drible do seu nível. Depois, chute.', criar: criarDrible },
  { id: 'passeMeio', nome: 'Passe no meio-campo', grupo: 'Criação', texto: 'Ache quem está livre. O passe certo leva o time ao ataque.', criar: (s, n) => criarPasseMeio(s, n, n) },
  { id: 'fila', nome: 'Fila de marcadores', grupo: 'Criação', texto: 'Dois ou três no caminho. Passe por todos, ou toque em Chutar depois do primeiro.', criar: (s, n) => criarFila(s, n, 2 + (s % 2)) },
  { id: 'carretilha', nome: 'Carretilha', grupo: 'Criação', texto: 'Depois do bote, toque duas vezes na tela. Na carreira, abre com Drible 75.', drible: 75, como: 'Espere o bote e toque duas vezes na tela', criar: criarDrible },
  { id: 'carretilha2', nome: 'Carretilha do Neymar', grupo: 'Criação', texto: 'Os mesmos dois toques, com as duas pernas de uma vez. Na carreira, abre com Drible 80.', drible: 80, como: 'Espere o bote e toque duas vezes na tela', criar: criarDrible },
  { id: 'dribleMeio', nome: 'Drible no meio-campo', grupo: 'Criação', texto: 'Espere o bote e puxe para o lado da seta. O time sobe com você.', criar: criarDribleMeio },
  { id: 'capitao', nome: 'Capitão: mandar correr', grupo: 'Criação', texto: 'Toque em um companheiro para ele arrancar. Depois passe à frente dele. Na carreira, só com a faixa.', criar: (s, n) => ({ ...criarPasse('lancamento', s, n, n), capitao: true }) },
  { id: 'tabela', nome: 'Tabela', grupo: 'Criação', texto: 'Toque para o companheiro. Ele devolve na frente e você chuta.', ideia: true, criar: (s, n) => ({ ...criarPasse('passe', s, n, n), tabela: true }) },
  { id: 'contra', nome: 'Contra-ataque', grupo: 'Criação', texto: 'Dois companheiros disparam contra um zagueiro só. Solte antes que passem da linha.', ideia: true, criar: (s, n) => {
    const p = criarPasse('lancamento', s, n, n);
    // O único zagueiro dá a linha: eles partem atrás dele e passam correndo.
    const cs = p.companheiros!, z = Math.min(...cs.map((m) => m.z)) - 2.6, x = (cs[0]!.x + cs[1]!.x) / 2;
    return { ...p, companheiros: cs.map((m) => ({ ...m, vz: m.vz * 1.9 })), defensores: [{ ...p.defensores[1]!, x, z }] };
  } },
];
export const pratica = (id: string): Pratica => PRATICAS.find((p) => p.id === id)!;

/** Só o último zagueiro, com folga para ninguém começar perto do impedimento. */
const umZagueiro = (s: Situacao) => s.defensores.slice(2).map((d) => ({ ...d, z: Math.min(d.z, ...s.companheiros!.map((m) => m.z - 2.5)) }));

/** Passos do tutorial: goleiro e zaga fracos, uma ideia por vez. */
export interface Passo { titulo: string; texto: string; certo: string; criar(tentativa: number): Situacao }
export const TUTORIAL: Passo[] = [
  { titulo: 'Chute', texto: 'Dedo na bola, arraste até o canto do gol e solte. Mais rápido, mais forte.', certo: 'É isso. O canto manda mais que a força.', criar: () => ({ ...criarSituacao('parada', 2024, 12, 'direita'), bola: { x: -0.6, z: 15.5, vx: 0, vz: 0 }, goleiro: { nivel: 12, x: 0.75, z: 0.7 } }) },
  { titulo: 'Bola rolando', texto: 'Ponha o dedo na bola e espere: comece o arraste quando o anel encostar nela.', certo: 'Contato na hora certa sai muito mais preciso.', criar: (t) => { const l = t % 2 ? 1 : -1; return { ...criarSituacao('rolando', 900 + t, 5, 'normal'), defensores: [], goleiro: { nivel: 5, x: l * 1.1, z: 0.7 } }; } },
  { titulo: 'Falta', texto: 'Arraste da bola até o gol e solte. Com a bola no ar, dê uma arrastadinha para o lado: ela faz curva até o gol. Quanto maior o Efeito, mais curva.', certo: 'Mais Efeito, mais curva. Mais Força, mais rápido ela passa da barreira. E a mira não conta o vento: isso é com você.', criar: (t) => ({ ...criarSituacao('falta', 300 + t, 12, 'normal'), vento: 0 }) },
  { titulo: 'Passe', texto: 'Arraste da bola até o companheiro com o anel amarelo.', certo: 'Passe certo aproxima o elenco de você.', criar: (t) => { const s = criarPasse('passe', 40 + t, 20, 60); return { ...s, defensores: umZagueiro(s) }; } },
  { titulo: 'Lançamento', texto: 'Agora a bola vai pelo alto. Mire à frente de quem corre, antes que ele passe da linha: depois dela é impedimento.', certo: 'No espaço, ele chega primeiro.', criar: (t) => { const s = criarPasse('lancamento', 70 + t, 20, 60); return { ...s, defensores: umZagueiro(s) }; } },
  { titulo: 'Drible', texto: 'Espere o marcador dar o bote. A seta acende no lado livre: arraste para lá.', certo: 'Passou por ele, o chute é seu.', criar: (t) => criarDrible(80 + t, 15) },
];

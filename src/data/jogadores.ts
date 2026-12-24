/** Todos os jogadores do jogo: os de verdade, em `elencos.ts`, e os garotos inventados que aparecem quando alguém se aposenta. */
import { ELENCOS } from './elencos';
import { paisDe, type Pais } from './europa';
import type { Rng } from '../core/rng';

/** Goleiro, defensor, meia ou atacante. */
export type Setor = 'G' | 'D' | 'M' | 'A';
export const SETORES: Record<Setor, string> = { G: 'Goleiro', D: 'Defensor', M: 'Meia', A: 'Atacante' };
export interface Dados { nome: string; setor: Setor; over: number; idade: number }

const DE = new Map<string, number[]>();
/** O save guarda 1000 + a posição nesta lista. Jogador novo entra em uma linha nova no fim de `elencos.ts`. */
export const JOGADORES: Dados[] = [];
for (const linha of ELENCOS.trim().split('\n')) {
  const [id, todos] = linha.split('|') as [string, string], l = DE.get(id) ?? [];
  for (const j of todos.split(';')) { const [nome, setor, over, idade] = j.split(',') as [string, Setor, string, string]; l.push(1000 + JOGADORES.length); JOGADORES.push({ nome, setor, over: Number(over), idade: Number(idade) }); }
  DE.set(id, l);
}
export const elencoDe = (id: string): readonly number[] => DE.get(id) ?? [];

const LETRAS: readonly Setor[] = ['G', 'D', 'M', 'A'];
const l = (s: string) => s.split(' ');
/** Vinte nomes e vinte sobrenomes por país: 400 garotos diferentes em cada função. A ordem não pode mudar. */
export const NOVOS: Record<Pais, [string[], string[]]> = {
  BR: [l('Kauã Ryan Caíque Enzo Davi Luan Pablo Yuri Murilo Vitor Kaique João Pedro Wesley Thiago Ruan Ítalo Nathan Igor Breno'), l('Souza Lima Alves Rocha Nunes Teixeira Barros Freitas Moura Pires Xavier Cardoso Batista Ramos Guedes Farias Leal Brito Prado Viana')],
  ING: [l('Harry Jack Alfie Charlie Archie Leo Freddie Oscar Theo Finley Mason Ethan Callum Jude Reece Tyler Lewis Kai Dylan Toby'), l('Walsh Harris Collins Mason Doyle Fletcher Kirby Barnes Shaw Webb Palmer Hughes Cole Ward Bennett Dixon Hale Porter Reed Lowe')],
  ESP: [l('Pablo Iker Hugo Marc Álex Diego Rubén Asier Unai Nico Mario Adrián Javi Dani Sergio Aitor Pau Izan Gael Bruno'), l('Vega Soler Ortega Navas Rubio Marín Cano Prieto Lozano Molina Serra Pons Gil Ibáñez Campos Reyes Bravo Nieto Rojas Santos')],
  ITA: [l('Matteo Luca Marco Davide Simone Andrea Pietro Nicolò Giacomo Filippo Tommaso Riccardo Samuele Edoardo Gabriele Elia Leo Diego Fabio Dario'), l('Rossi Ferri Conti Greco Marini Galli Rizzo Fontana Villa Riva Serra Testa Longo Gatti Monti Sala Neri Bassi Costa Moretti')],
  ALE: [l('Lukas Jonas Felix Leon Finn Paul Max Tim Niklas Jan Moritz Julian Emil Noah Ben Tom Fabian Luca David Erik'), l('Weber Schmitt Krause Vogel Keller Brandt Lang Huber Winter Kuhn Roth Beck Seidel Graf Busch Lorenz Haas Ernst Kaiser Schuster')],
  FRA: [l('Lucas Hugo Nathan Théo Enzo Mathis Yanis Noah Rayan Adam Léo Maël Ibrahim Moussa Axel Gabin Sacha Ilyes Malo Tom'), l('Martin Petit Moreau Garnier Faure Roussel Blanc Morel Girard Diallo Traoré Lambert Fontaine Mercier Renaud Konaté Camara Dupuis Leroy Meunier')],
  POR: [l('Tomás Diogo Rodrigo Afonso Martim Duarte Gonçalo Tiago Rui Nuno Francisco Miguel André Rafael Simão Dinis Bernardo Vasco Hugo Fábio'), l('Mendes Lopes Marques Faria Pinto Correia Neves Tavares Sousa Matos Moreira Leite Cunha Reis Coelho Antunes Serrano Vaz Borges Fonseca')],
};
const ORDEM = Object.keys(NOVOS) as Pais[], BASE = 100000, NOMES = 7 * 1600;
/** Garoto da base para um clube, com nome do país. */
export function daBase(clube: string, s: Setor, rng: Rng): number {
  const p = clube[0] === 'x' ? 'ESP' : clube.startsWith('EU:') ? 'ALE' : paisDe(clube);
  // Dois garotos podem ter o mesmo nome; o número, com mil séries por nome, não se repete.
  return -(BASE + rng.inteiro(0, 999) * NOMES + ((ORDEM.indexOf(p) * 4 + LETRAS.indexOf(s)) * 20 + rng.inteiro(0, 19)) * 20 + rng.inteiro(0, 19));
}
export const posicaoDe = (n: number): Setor => (n >= 1000 ? JOGADORES[n - 1000]?.setor : n <= -BASE ? LETRAS[Math.floor(((-n - BASE) % NOMES) / 400) % 4] : undefined) ?? 'A';
export function nomeJogador(n: number): string {
  if (n >= 1000) return JOGADORES[n - 1000]?.nome ?? 'Juninho';
  if (n > -BASE) return 'Juninho';
  const k = (-n - BASE) % NOMES, [a, b] = NOVOS[ORDEM[Math.floor(k / 1600)]!] ?? NOVOS.BR;
  return `${a[Math.floor(k / 20) % 20]} ${b[k % 20]}`;
}

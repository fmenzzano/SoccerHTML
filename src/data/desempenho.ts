import type { Ficha } from '../core/carreira';

/** Itens que fazem você render mais por alguns jogos. `todos` soma nos sete atributos. */
export interface Performance { id: string; nome: string; frase: string; preco: number; jogos: number; todos?: number; bonus?: Partial<Ficha>; energia?: number; /** Jogos até poder usar de novo, contados da compra. */ espera: number }
export const PERFORMANCE: Performance[] = [
  { id: 'cafe', nome: 'Café do roupeiro', frase: 'Coado na meia. Ninguém dorme em campo.', preco: 600, jogos: 1, bonus: { velocidade: 5, mentalidade: 5 }, espera: 2 },
  { id: 'psicologa', nome: 'Sessão com a psicóloga', frase: 'Cabeça no lugar na hora do pênalti.', preco: 2000, jogos: 3, bonus: { mentalidade: 10, finalizacao: 4 }, espera: 5 },
  { id: 'video', nome: 'Análise de vídeo', frase: 'Cada mania do marcador, anotada.', preco: 3000, jogos: 3, bonus: { drible: 7, passe: 7 }, espera: 5 },
  { id: 'fisioelite', nome: 'Fisioterapia de elite', frase: 'O doutor que os craques escondem dos rivais.', preco: 5000, jogos: 5, todos: 3, energia: 15, espera: 8 },
  { id: 'matador', nome: 'Clínica do matador', frase: 'Um velho camisa 9 ensina o canto certo.', preco: 8000, jogos: 4, bonus: { finalizacao: 10, forca: 7, efeito: 5 }, espera: 7 },
  { id: 'camara', nome: 'Câmara hiperbárica', frase: 'Uma hora respirando o ar das montanhas.', preco: 12000, jogos: 4, todos: 4, energia: 25, espera: 8 },
  { id: 'cientista', nome: 'Cientista do esporte', frase: 'Mede até o seu sono. E acerta.', preco: 25000, jogos: 5, todos: 6, espera: 10 },
  { id: 'final', nome: 'Preparação de final', frase: 'Hotel fechado, chef, massagem e silêncio. Para o jogo da vida.', preco: 45000, jogos: 1, todos: 11, energia: 40, espera: 10 },
  { id: 'suica', nome: 'Clínica na Suíça', frase: 'Avião de manhã, craque à noite.', preco: 150000, jogos: 8, todos: 8, energia: 30, espera: 16 },
];

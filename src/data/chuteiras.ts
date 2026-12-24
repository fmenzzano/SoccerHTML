export type Faixa = 'troca' | 'neutra' | 'elite' | 'lenda';
export interface Chuteira { id: string; nome: string; frase: string; preco: number; faixa: Faixa; cor: string; bonus: Partial<Record<'finalizacao' | 'forca' | 'efeito' | 'passe' | 'drible' | 'velocidade' | 'mentalidade', number>> }
/** Barata troca um atributo por outro; a do meio só soma, pouco; a de elite soma muito em um estilo; a lenda soma em tudo. */
export const CHUTEIRAS: Chuteira[] = [
  { id: 'surrada', nome: 'Surrada', frase: 'A de sempre. Já viu muita várzea.', preco: 0, faixa: 'neutra', cor: '#6b6b6b', bonus: {} },
  { id: 'terrao', nome: 'Terrão', frase: 'Trava alta, toque duro.', preco: 1500, faixa: 'troca', cor: '#8a5a2b', bonus: { velocidade: 5, passe: -3 } },
  { id: 'tijolo', nome: 'Tijolo', frase: 'Pesada, mas a bola anda.', preco: 2500, faixa: 'troca', cor: '#b0492f', bonus: { forca: 7, drible: -4 } },
  { id: 'sabonete', nome: 'Sabonete', frase: 'Escorrega para o marcador também.', preco: 2500, faixa: 'troca', cor: '#7cc7ef', bonus: { drible: 7, forca: -4 } },
  { id: 'canhao', nome: 'Canhão', frase: 'Bico duro para bater forte.', preco: 5000, faixa: 'troca', cor: '#e8482a', bonus: { forca: 10, efeito: -3 } },
  { id: 'pincel', nome: 'Pincel', frase: 'Pega na bola e faz a curva.', preco: 5000, faixa: 'troca', cor: '#8a4fff', bonus: { efeito: 10, forca: -3 } },
  { id: 'relampago', nome: 'Relâmpago', frase: 'Leve para arrancar e driblar.', preco: 9000, faixa: 'troca', cor: '#ffc91f', bonus: { velocidade: 9, drible: 7, forca: -4 } },
  { id: 'padrao', nome: 'Feijão com Arroz', frase: 'Simples e sem surpresa.', preco: 4000, faixa: 'neutra', cor: '#f0e2c0', bonus: { passe: 3, finalizacao: 2 } },
  { id: 'garcom', nome: 'Garçom', frase: 'Passe redondo, na medida.', preco: 10000, faixa: 'neutra', cor: '#1f9e6a', bonus: { passe: 7 } },
  { id: 'pontaria', nome: 'Pontaria', frase: 'O canto fica maior.', preco: 14000, faixa: 'neutra', cor: '#d9261c', bonus: { finalizacao: 6 } },
  { id: 'ventania', nome: 'Ventania', frase: 'Chega antes na bola.', preco: 14000, faixa: 'neutra', cor: '#12c2ae', bonus: { velocidade: 5, drible: 4 } },
  { id: 'gelo', nome: 'Gelo', frase: 'Para quem não treme.', preco: 18000, faixa: 'neutra', cor: '#bfe6ff', bonus: { mentalidade: 9, finalizacao: 3 } },
  { id: 'completa', nome: 'Pau pra Toda Obra', frase: 'Um pouco de cada coisa.', preco: 32000, faixa: 'neutra', cor: '#2a6fb0', bonus: { finalizacao: 3, forca: 3, efeito: 3, passe: 3, drible: 3, velocidade: 3 } },
  { id: 'canhaopro', nome: 'Canhão Pro', frase: 'O goleiro sente a mão.', preco: 70000, faixa: 'elite', cor: '#a3140a', bonus: { forca: 14, finalizacao: 6 } },
  { id: 'pincelpro', nome: 'Pincel Ouro', frase: 'Falta vira pênalti.', preco: 90000, faixa: 'elite', cor: '#d4a017', bonus: { efeito: 14, finalizacao: 6 } },
  { id: 'maestro', nome: 'Maestro', frase: 'Para quem manda no meio.', preco: 110000, faixa: 'elite', cor: '#0b3d91', bonus: { passe: 13, drible: 6, mentalidade: 4 } },
  { id: 'cometa', nome: 'Cometa', frase: 'Quando viram, você já foi.', preco: 130000, faixa: 'elite', cor: '#ff7ac8', bonus: { velocidade: 13, drible: 11 } },
  { id: 'camisa10', nome: 'Pé de Craque', frase: 'Feita à mão, uma por ano. Melhora tudo.', preco: 900000, faixa: 'lenda', cor: '#ffd700', bonus: { finalizacao: 11, forca: 11, efeito: 11, passe: 11, drible: 11, velocidade: 11, mentalidade: 11 } },
];
export const NOME_FAIXA: Record<Faixa, [string, string]> = {
  neutra: ['Sem contraindicação', 'Somam e não tiram nada'], troca: ['Baratas', 'Somam em um lado e tiram de outro'],
  elite: ['Elite', 'Somam muito em um estilo'], lenda: ['Lenda', 'Soma em tudo'],
};
export const chuteira = (id: string): Chuteira => CHUTEIRAS.find((c) => c.id === id) ?? CHUTEIRAS[0]!;

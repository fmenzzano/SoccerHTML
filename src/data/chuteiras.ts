export interface Chuteira { id: string; nome: string; frase: string; preco: number; cor: string; bonus: Partial<Record<'finalizacao' | 'forca' | 'efeito' | 'passe' | 'drible' | 'velocidade', number>> }
/** Nenhuma é melhor em tudo: cada uma puxa para um estilo e cobra em outro. */
export const CHUTEIRAS: Chuteira[] = [
  { id: 'surrada', nome: 'Surrada', frase: 'A de sempre. Já viu muita várzea.', preco: 0, cor: '#6b6b6b', bonus: {} },
  { id: 'canhao', nome: 'Canhão', frase: 'Bico duro para bater forte.', preco: 6000, cor: '#e8482a', bonus: { forca: 9, efeito: -3 } },
  { id: 'pincel', nome: 'Pincel', frase: 'Pega na bola e faz a curva.', preco: 6000, cor: '#8a4fff', bonus: { efeito: 9, forca: -3 } },
  { id: 'garcom', nome: 'Garçom', frase: 'Passe redondo, na medida.', preco: 9000, cor: '#1f9e6a', bonus: { passe: 9, finalizacao: -2 } },
  { id: 'relampago', nome: 'Relâmpago', frase: 'Leve para arrancar e driblar.', preco: 12000, cor: '#ffc91f', bonus: { velocidade: 8, drible: 7, forca: -4 } },
  { id: 'canhaopro', nome: 'Canhão Pro', frase: 'O goleiro sente a mão.', preco: 70000, cor: '#a3140a', bonus: { forca: 15, finalizacao: 5, efeito: -4 } },
  { id: 'pincelpro', nome: 'Pincel Ouro', frase: 'Falta vira pênalti.', preco: 90000, cor: '#d4a017', bonus: { efeito: 15, finalizacao: 5, velocidade: -4 } },
  { id: 'maestro', nome: 'Maestro', frase: 'Para quem manda no meio.', preco: 110000, cor: '#0b3d91', bonus: { passe: 14, drible: 9, forca: -5 } },
];
export const chuteira = (id: string): Chuteira => CHUTEIRAS.find((c) => c.id === id) ?? CHUTEIRAS[0]!;

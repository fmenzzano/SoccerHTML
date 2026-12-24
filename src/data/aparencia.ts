/** Visual do jogador e itens de luxo. Só dados. */
export const CORTES = { careca: 'Careca', baixo: 'Baixinho', black: 'Black power', moicano: 'Moicano', dreads: 'Dreads', coque: 'Coque', longo: 'Comprido' } as const;
export const BARBAS = { sem: 'Sem barba', cavanhaque: 'Cavanhaque', cheia: 'Cheia', bigode: 'Bigode' } as const;
export const CABECAS = { nada: 'Nada', faixa: 'Faixa branca', jesus: '100% Jesus', bandana: 'Bandana' } as const;
export const BRINCOS = { sem: 'Sem brinco', argola: 'Argola', brilhante: 'Brilhante' } as const;
export const CAMISAS = { dentro: 'Para dentro', fora: 'Para fora' } as const;
export const MANGAS = { curta: 'Curta', comprida: 'Comprida' } as const;
export const COMPANHIAS = { ninguem: 'Sozinho', namorada: 'Namorada', namorado: 'Namorado' } as const;
export const CORES_CABELO = [['Preto', '#17110e'], ['Castanho', '#4a2c1a'], ['Mel', '#8a5a2b'], ['Loiro', '#e0b752'], ['Platinado', '#f1ead6'], ['Ruivo', '#b5482a'], ['Azul', '#2f6fe0'], ['Rosa', '#e0489a']] as const;
/** Namoro só com jogador adulto. */
export const IDADE_NAMORO = 18;

export interface Aparencia {
  corte: keyof typeof CORTES; cor: number; barba: keyof typeof BARBAS; cabeca: keyof typeof CABECAS; brinco: keyof typeof BRINCOS;
  camisa: keyof typeof CAMISAS; manga: keyof typeof MANGAS; companhia: keyof typeof COMPANHIAS;
}
export const APARENCIA: Aparencia = { corte: 'black', cor: 0, barba: 'sem', cabeca: 'nada', brinco: 'sem', camisa: 'dentro', manga: 'curta', companhia: 'ninguem' };

export const LUXOS = {
  caramelo: { nome: 'Cachorro caramelo', frase: 'Vem com vacina e muita opinião.', preco: 900 },
  oculos: { nome: 'Óculos escuros', frase: 'Para o sol e para a imprensa.', preco: 2500 },
  corrente: { nome: 'Corrente de ouro', frase: 'Pesa no pescoço e no bolso.', preco: 12000 },
  relogio: { nome: 'Relógio de ouro', frase: 'Marca a hora do treino, em tese.', preco: 40000 },
  helicoptero: { nome: 'Helicóptero', frase: 'O trânsito fica lá embaixo.', preco: 600000 },
  jato: { nome: 'Jatinho', frase: 'Folga em qualquer lugar do mapa.', preco: 1500000 },
} as const;
export type Luxo = keyof typeof LUXOS;

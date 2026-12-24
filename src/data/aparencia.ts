/** Visual do jogador e itens de luxo. Só dados. */
/** Por comprimento, na ordem em que aparecem no editor. O save guarda a chave: não troque as antigas. */
export const TIPOS_CORTE = {
  Curto: { careca: 'Careca', militar: 'Militar', baixo: 'Baixinho', degrade: 'Degradê', risco: 'Com risco', social: 'Social', crop: 'Franja curta', cascao: 'Franja de 2002', espetado: 'Espetado', moicano: 'Moicano' },
  Médio: { lado: 'De lado', topete: 'Topete', tras: 'Para trás', meio: 'Ao meio', surfista: 'Surfista', cacheado: 'Cachos', mullet: 'Mullet' },
  Longo: { longo: 'Comprido', liso: 'Liso no ombro', juba: 'Juba', meiopreso: 'Meio preso', coque: 'Coque', samurai: 'Samurai', rabo: 'Rabo de cavalo' },
  Afro: { blackbaixo: 'Black baixo', black: 'Black power', flattop: 'Flat top', twists: 'Twists', nago: 'Nagô', trancas: 'Tranças', trancao: 'Tranças longas', dreads: 'Dreads', presos: 'Dreads presos', rasta: 'Rastafári' },
} as const;
type Corte = { [K in keyof typeof TIPOS_CORTE]: keyof (typeof TIPOS_CORTE)[K] }[keyof typeof TIPOS_CORTE];
export const CORTES = Object.assign({}, ...Object.values(TIPOS_CORTE)) as Record<Corte, string>;
export const TIPOS_BARBA = {
  Curta: { sem: 'Sem barba', rala: 'Por fazer', curta: 'Aparada', costeleta: 'Costeletas', bigode: 'Bigode', cavafino: 'Cavanhaque fino', cavanhaque: 'Cavanhaque', queixo: 'No queixo', ancora: 'Âncora', fina: 'Desenhada' },
  Longa: { cheia: 'Cheia', media: 'Encorpada', quadrada: 'Quadrada', longa: 'Lenhador', cavalongo: 'Bode', bigodao: 'Bigodão', viking: 'Viking' },
} as const;
type TipoBarba = { [K in keyof typeof TIPOS_BARBA]: keyof (typeof TIPOS_BARBA)[K] }[keyof typeof TIPOS_BARBA];
export const BARBAS = Object.assign({}, ...Object.values(TIPOS_BARBA)) as Record<TipoBarba, string>;
export const CABECAS = { nada: 'Nada', faixa: 'Faixa branca', tiara: 'Tiara fina', bandana: 'Bandana', jesus: '100% Jesus' } as const;
export const BRINCOS = { sem: 'Sem brinco', ponto: 'Ponto', argola: 'Argola', argolao: 'Argolão', cruz: 'Cruz', brilhante: 'Brilhante' } as const;
/** Cor do brinco. De graça para quem já tem o brinco. */
export const METAIS = { ouro: '#ffc91f', prata: '#e6edf4', preto: '#23262f', vermelho: '#ff3b30', azul: '#2f8bff', verde: '#19d36b' } as const;
export const NOMES_METAL = { ouro: 'Ouro', prata: 'Prata', preto: 'Preto', vermelho: 'Vermelho', azul: 'Azul neon', verde: 'Verde' } as const;
export const PULSOS = { livre: 'Nada', munhequeira: 'Munhequeira', luvas: 'Luvas de frio' } as const;
/** Compram-se no próprio editor. O resto do visual é de graça. */
export const ACESSORIOS = { munhequeira: 100, tiara: 120, faixa: 150, bandana: 250, luvas: 300, jesus: 400, ponto: 250, argola: 500, argolao: 900, cruz: 1200, brilhante: 3000 } as const;
export type Acessorio = keyof typeof ACESSORIOS;
export const CAMISAS = { dentro: 'Para dentro', fora: 'Para fora' } as const;
export const MANGAS = { curta: 'Curta', comprida: 'Comprida' } as const;
export const COMPANHIAS = { ninguem: 'Sozinho', namorada: 'Namorada', namorado: 'Namorado' } as const;
export const CORES_CABELO = [['Preto', '#17110e'], ['Castanho', '#4a2c1a'], ['Mel', '#8a5a2b'], ['Loiro', '#e0b752'], ['Platinado', '#f1ead6'], ['Ruivo', '#b5482a'], ['Azul', '#2f6fe0'], ['Rosa', '#e0489a']] as const;
/** Namoro só com jogador adulto. */
export const IDADE_NAMORO = 18;

export interface Aparencia {
  corte: keyof typeof CORTES; cor: number; barba: keyof typeof BARBAS; cabeca: keyof typeof CABECAS; brinco: keyof typeof BRINCOS; metal: keyof typeof METAIS;
  camisa: keyof typeof CAMISAS; manga: keyof typeof MANGAS; companhia: keyof typeof COMPANHIAS; pulso: keyof typeof PULSOS;
}
export const APARENCIA: Aparencia = { corte: 'black', cor: 0, barba: 'sem', cabeca: 'nada', brinco: 'sem', metal: 'ouro', camisa: 'dentro', manga: 'curta', companhia: 'ninguem', pulso: 'livre' };

export const LUXOS = {
  caramelo: { nome: 'Cachorro caramelo', frase: 'Vem com vacina e muita opinião.', preco: 900 },
  oculos: { nome: 'Óculos escuros', frase: 'Para o sol e para a imprensa.', preco: 2500 },
  corrente: { nome: 'Corrente de ouro', frase: 'Pesa no pescoço e no bolso.', preco: 12000 },
  relogio: { nome: 'Relógio de ouro', frase: 'Marca a hora do treino, em tese.', preco: 40000 },
  helicoptero: { nome: 'Helicóptero', frase: 'O trânsito fica lá embaixo.', preco: 600000 },
  jato: { nome: 'Jatinho', frase: 'Folga em qualquer lugar do mapa.', preco: 1500000 },
} as const;
export type Luxo = keyof typeof LUXOS;

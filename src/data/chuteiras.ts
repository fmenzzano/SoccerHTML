export type Faixa = 'troca' | 'neutra' | 'elite' | 'lenda';
/** Prateleiras da loja, na ordem da jornada. */
export const SERIES = [['varzea', 'Várzea'], ['profissional', 'Profissional'], ['elite', 'Elite'], ['tecnologia', 'Tecnologia'], ['lenda', 'Lendas']] as const;
export type Serie = (typeof SERIES)[number][0];
export interface Chuteira { id: string; nome: string; frase: string; preco: number; faixa: Faixa; serie: Serie; cor: string; /** Sola e travas em campo. */ sola?: string; bonus: Partial<Record<'finalizacao' | 'forca' | 'efeito' | 'passe' | 'drible' | 'velocidade' | 'mentalidade', number>> }
/** Barata troca um atributo por outro; a do meio só soma, pouco; a de elite soma muito em um estilo; a tecnológica soma mais, em dois ou três; a lenda soma em tudo. */
export const CHUTEIRAS: Chuteira[] = [
  { id: 'surrada', nome: 'Surrada', frase: 'A de sempre. Já viu muita várzea.', preco: 0, faixa: 'neutra', serie: 'varzea', cor: '#6b6b6b', bonus: {} },
  { id: 'terrao', nome: 'Terrão', frase: 'Trava alta, toque duro.', preco: 1500, faixa: 'troca', serie: 'varzea', cor: '#8a5a2b', bonus: { velocidade: 5, passe: -3 } },
  { id: 'tijolo', nome: 'Tijolo', frase: 'Pesada, mas a bola anda.', preco: 2500, faixa: 'troca', serie: 'varzea', cor: '#b0492f', bonus: { forca: 7, drible: -4 } },
  { id: 'sabonete', nome: 'Sabonete', frase: 'Escorrega para o marcador também.', preco: 2500, faixa: 'troca', serie: 'varzea', cor: '#7cc7ef', bonus: { drible: 7, forca: -4 } },
  { id: 'canhao', nome: 'Canhão', frase: 'Bico duro para bater forte.', preco: 5000, faixa: 'troca', serie: 'varzea', cor: '#e8482a', bonus: { forca: 10, efeito: -3 } },
  { id: 'pincel', nome: 'Pincel', frase: 'Pega na bola e faz a curva.', preco: 5000, faixa: 'troca', serie: 'varzea', cor: '#8a4fff', bonus: { efeito: 10, forca: -3 } },
  { id: 'relampago', nome: 'Relâmpago', frase: 'Leve para arrancar e driblar.', preco: 9000, faixa: 'troca', serie: 'profissional', cor: '#ffc91f', bonus: { velocidade: 9, drible: 7, forca: -4 } },
  { id: 'padrao', nome: 'Feijão com Arroz', frase: 'Simples e sem surpresa.', preco: 4000, faixa: 'neutra', serie: 'varzea', cor: '#f0e2c0', bonus: { passe: 3, finalizacao: 2 } },
  { id: 'garcom', nome: 'Garçom', frase: 'Passe redondo, na medida.', preco: 10000, faixa: 'neutra', serie: 'profissional', cor: '#1f9e6a', bonus: { passe: 7 } },
  { id: 'pontaria', nome: 'Pontaria', frase: 'O canto fica maior.', preco: 14000, faixa: 'neutra', serie: 'profissional', cor: '#d9261c', bonus: { finalizacao: 6 } },
  { id: 'ventania', nome: 'Ventania', frase: 'Chega antes na bola.', preco: 14000, faixa: 'neutra', serie: 'profissional', cor: '#12c2ae', bonus: { velocidade: 5, drible: 4 } },
  { id: 'gelo', nome: 'Gelo', frase: 'Para quem não treme.', preco: 18000, faixa: 'neutra', serie: 'profissional', cor: '#bfe6ff', bonus: { mentalidade: 9, finalizacao: 3 } },
  { id: 'completa', nome: 'Pau pra Toda Obra', frase: 'Um pouco de cada coisa.', preco: 32000, faixa: 'neutra', serie: 'profissional', cor: '#2a6fb0', bonus: { finalizacao: 3, forca: 3, efeito: 3, passe: 3, drible: 3, velocidade: 3 } },
  { id: 'canhaopro', nome: 'Canhão Pro', frase: 'O goleiro sente a mão.', preco: 70000, faixa: 'elite', serie: 'elite', cor: '#a3140a', bonus: { forca: 14, finalizacao: 6 } },
  { id: 'pincelpro', nome: 'Pincel Ouro', frase: 'Falta vira pênalti.', preco: 90000, faixa: 'elite', serie: 'elite', cor: '#d4a017', bonus: { efeito: 14, finalizacao: 6 } },
  { id: 'maestro', nome: 'Maestro', frase: 'Para quem manda no meio.', preco: 110000, faixa: 'elite', serie: 'elite', cor: '#0b3d91', bonus: { passe: 13, drible: 6, mentalidade: 4 } },
  { id: 'cometa', nome: 'Cometa', frase: 'Quando viram, você já foi.', preco: 130000, faixa: 'elite', serie: 'elite', cor: '#ff7ac8', bonus: { velocidade: 13, drible: 11 } },
  { id: 'camisa10', nome: 'Pé de Craque', frase: 'Feita à mão, uma por ano. Melhora tudo.', preco: 900000, faixa: 'lenda', serie: 'lenda', cor: '#ffc400', sola: '#17171f', bonus: { finalizacao: 11, forca: 11, efeito: 11, passe: 11, drible: 11, velocidade: 11, mentalidade: 11 } },
  { id: 'teia', nome: 'Teia', frase: 'Malha tricotada que abraça o pé.', preco: 24000, faixa: 'neutra', serie: 'profissional', cor: '#6c5ce7', sola: '#d9ff3f', bonus: { drible: 6, efeito: 4 } },
  { id: 'mola', nome: 'Mola', frase: 'O calcanhar devolve cada passada.', preco: 45000, faixa: 'neutra', serie: 'profissional', cor: '#ff6a1a', sola: '#17171f', bonus: { velocidade: 7, forca: 4 } },
  { id: 'carbono', nome: 'Carbono', frase: 'Placa de carro de corrida na sola.', preco: 180000, faixa: 'elite', serie: 'tecnologia', cor: '#23262f', sola: '#ff3b30', bonus: { velocidade: 14, forca: 9 } },
  { id: 'radar', nome: 'Radar', frase: 'Sensores leem o campo antes de você.', preco: 240000, faixa: 'elite', serie: 'tecnologia', cor: '#0e2a3f', sola: '#33f0a5', bonus: { passe: 15, efeito: 8, mentalidade: 5 } },
  { id: 'ima', nome: 'Ímã', frase: 'A bola gruda. O marcador, não.', preco: 320000, faixa: 'elite', serie: 'tecnologia', cor: '#e02440', sola: '#dfe6ee', bonus: { drible: 15, passe: 10 } },
  { id: 'plasma', nome: 'Plasma', frase: 'Esquenta quando vê o gol.', preco: 450000, faixa: 'elite', serie: 'tecnologia', cor: '#5a1cff', sola: '#ff4fd8', bonus: { finalizacao: 14, forca: 13 } },
  { id: 'aurora', nome: 'Aurora', frase: 'Muda de cor conforme a luz.', preco: 650000, faixa: 'lenda', serie: 'tecnologia', cor: '#48d6c8', sola: '#ff8ad8', bonus: { finalizacao: 8, forca: 8, efeito: 8, passe: 8, drible: 8, velocidade: 8, mentalidade: 8 } },
  { id: 'fantasma', nome: 'Fantasma', frase: 'Transparente. Ninguém vê de onde veio.', preco: 1800000, faixa: 'lenda', serie: 'lenda', cor: '#cfeaf5', sola: '#3ef0ff', bonus: { finalizacao: 12, forca: 12, efeito: 12, passe: 12, drible: 14, velocidade: 14, mentalidade: 12 } },
  { id: 'titanio', nome: 'Titânio', frase: 'Metal de foguete, feita para decidir.', preco: 3200000, faixa: 'lenda', serie: 'lenda', cor: '#9aa7b8', sola: '#ff5a1f', bonus: { finalizacao: 16, forca: 16, efeito: 12, passe: 12, drible: 13, velocidade: 13, mentalidade: 13 } },
  { id: 'orbita', nome: 'Gravidade Zero', frase: 'A curva desafia a física.', preco: 5000000, faixa: 'lenda', serie: 'lenda', cor: '#1b1464', sola: '#ffd23f', bonus: { finalizacao: 14, forca: 13, efeito: 17, passe: 17, drible: 14, velocidade: 14, mentalidade: 14 } },
  { id: 'eterna', nome: 'Eterna', frase: 'Só existe um par. É o seu.', preco: 9000000, faixa: 'lenda', serie: 'lenda', cor: '#f7f3e8', sola: '#ffc91f', bonus: { finalizacao: 16, forca: 16, efeito: 16, passe: 16, drible: 16, velocidade: 16, mentalidade: 16 } },
];
export const chuteira = (id: string): Chuteira => CHUTEIRAS.find((c) => c.id === id) ?? CHUTEIRAS[0]!;

/** Moradia, carro, recuperação, patrocínio e conversas. Só dados. */
export interface Bem { nome: string; frase: string; preco: number; /** Por semana, só do que está em uso. */ custo: number }
/** `recupera`: energia a mais por semana. */
export const CASAS: (Bem & { recupera: number })[] = [
  { nome: 'Pensão da Dona Lurdes', frase: 'Quarto dividido e café forte.', preco: 0, custo: 0, recupera: 0 },
  { nome: 'Casa simples', frase: 'Cama própria e quintal.', preco: 12000, custo: 80, recupera: 6 },
  { nome: 'Apartamento', frase: 'Silêncio, piscina e elevador.', preco: 60000, custo: 400, recupera: 12 },
  { nome: 'Cobertura', frase: 'Academia, banheira de gelo e vista.', preco: 400000, custo: 2000, recupera: 18 },
];
/** `viagem`: energia que o jogo fora de casa tira. `torcida`: carisma por semana. */
export const CARROS: (Bem & { viagem: number; torcida: number })[] = [
  { nome: 'Ônibus de linha', frase: 'Duas baldeações até o clube.', preco: 0, custo: 0, viagem: 6, torcida: 0 },
  { nome: 'Popular usado', frase: 'Pega de primeira, quase sempre.', preco: 8000, custo: 40, viagem: 3, torcida: 0 },
  { nome: 'Sedã', frase: 'Banco de couro e ar gelado.', preco: 45000, custo: 150, viagem: 1, torcida: 0 },
  { nome: 'Esportivo', frase: 'A garotada pede foto no portão.', preco: 350000, custo: 900, viagem: 0, torcida: 0.6 },
];
export const REMEDIOS = {
  isotonico: { nome: 'Isotônico', frase: 'Repõe o que o treino levou', preco: 300, energia: 10 },
  fisio: { nome: 'Fisioterapia', frase: 'Uma tarde na maca', preco: 1200, energia: 25 },
} as const;
export type Remedio = keyof typeof REMEDIOS;

export const MARCAS = ['Guaraná Tribo', 'Tintas Arara', 'Pão do Zé', 'Rádio Geral'];

export interface Resposta { texto: string; reacao: string; moral: number; elenco?: number; torcida?: number }
/** Conversa com o técnico: uma resposta agrada mais a ele, a outra agrada um pouco a mais alguém. */
export const CONVERSAS: { fala: string; respostas: [Resposta, Resposta] }[] = [
  { fala: 'Você anda segurando demais a bola. Concorda?', respostas: [{ texto: 'Vou soltar mais cedo', reacao: 'Ele anotou e sorriu.', moral: 6 }, { texto: 'É assim que a torcida gosta', reacao: 'Ele fechou a cara, a arquibancada adorou.', moral: -2, torcida: 6 }] },
  { fala: 'Preciso de alguém que ajude na marcação.', respostas: [{ texto: 'Conta comigo', reacao: 'Ganhou moral com a comissão.', moral: 6 }, { texto: 'Se o time todo ajudar', reacao: 'Ele topou, e o elenco gostou.', moral: 2, elenco: 4 }] },
  { fala: 'O que achou do último jogo?', respostas: [{ texto: 'Podia ter feito mais', reacao: 'Ele gosta de quem se cobra.', moral: 6 }, { texto: 'O grupo correu muito', reacao: 'O recado chegou ao vestiário.', moral: 2, elenco: 4 }] },
  { fala: 'A imprensa quer falar com você. Vai?', respostas: [{ texto: 'Prefiro treinar', reacao: 'Resposta que técnico adora.', moral: 6 }, { texto: 'Vou, a torcida merece', reacao: 'A entrevista rendeu aplausos.', moral: 1, torcida: 5 }] },
  { fala: 'Um colega chegou atrasado. Você viu?', respostas: [{ texto: 'Vi, sim', reacao: 'Ele agradeceu. O vestiário, nem tanto.', moral: 7, elenco: -4 }, { texto: 'Isso a gente resolve entre nós', reacao: 'O elenco fechou com você.', moral: -1, elenco: 6 }] },
  { fala: 'Se eu te tirar no fim do jogo, tudo bem?', respostas: [{ texto: 'O senhor decide', reacao: 'Confiança renovada.', moral: 6 }, { texto: 'Quero jogar até o apito', reacao: 'A torcida ficou sabendo e gostou.', moral: 1, torcida: 5 }] },
];

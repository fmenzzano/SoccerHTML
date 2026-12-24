/** Situações que aparecem do nada entre dois jogos. Só dados: quem sorteia e aplica é `core/dilemas.ts`. */
export type QuemDilema = 'amigos' | 'torcida' | 'tecnico' | 'imprensa' | 'elenco' | 'familia';
/** `dinheiro` em salários. `fora`: jogos sem poder entrar em campo. */
export interface Efeito { energia?: number; moral?: number; elenco?: number; torcida?: number; fama?: number; xp?: number; dinheiro?: number; fora?: number; motivo?: 'lesao' | 'suspenso' }
/** Quanto maior o peso, mais provável. */
export interface Saida { peso: number; texto: string; bom: boolean; efeito: Efeito }
export interface Opcao { texto: string; /** O que dá para prever antes de escolher. */ dica?: string; saidas: Saida[] }
export interface Dilema { id: string; quem: QuemDilema; titulo: string; fala: string; /** Só aparece nestas condições. */ se?: { idade?: number; /** Última idade em que aparece. */ ate?: number; torcidaAte?: number; dinheiro?: number }; opcoes: Opcao[] }

export const DILEMAS: Dilema[] = [
  { id: 'churras', quem: 'amigos', titulo: 'Churrasco na véspera', fala: 'A galera do bairro mandou: "Hoje tem carne e cerveja gelada. É só uma, vai!" Seu técnico não ia gostar.', se: { idade: 18 }, opcoes: [
    { texto: 'Vou e tomo uma', dica: 'Arriscado', saidas: [
      { peso: 45, bom: true, texto: 'Noite boa, risada a noite inteira, e ninguém ficou sabendo.', efeito: { energia: -10, elenco: 4, xp: 10 } },
      { peso: 35, bom: false, texto: 'O auxiliar mora na rua de trás. O técnico soube antes de você acordar.', efeito: { energia: -12, moral: -14 } },
      { peso: 20, bom: false, texto: 'Alguém postou a foto com o copo na sua mão. A torcida viu.', efeito: { energia: -12, moral: -9, torcida: -9 } }] },
    { texto: 'Vou, mas fico na água', dica: 'Gasta um pouco de energia', saidas: [
      { peso: 80, bom: true, texto: 'Comeu bem, voltou cedo e ainda levou marmita.', efeito: { energia: -4, elenco: 4, torcida: 2 } },
      { peso: 20, bom: false, texto: 'Você só bebeu água, mas a foto não mostra isso.', efeito: { energia: -4, moral: -5 } }] },
    { texto: 'Fico em casa', saidas: [{ peso: 1, bom: true, texto: 'Dormiu cedo e acordou voando.', efeito: { energia: 7, moral: 2 } }] }] },
  { id: 'churrasGuri', quem: 'amigos', titulo: 'Churrasco da rua', fala: 'A rua inteira vai estar lá: carne, pagode e refrigerante até tarde. Amanhã cedo tem treino.', se: { ate: 17 }, opcoes: [
    { texto: 'Vou e fico até o fim', dica: 'Arriscado', saidas: [
      { peso: 50, bom: true, texto: 'Saiu de lá com a rua toda cantando o seu nome.', efeito: { energia: -11, torcida: 6, xp: 8 } },
      { peso: 50, bom: false, texto: 'O auxiliar mora na rua de trás e viu você sair às três da manhã. O técnico já sabe.', efeito: { energia: -13, moral: -13 } }] },
    { texto: 'Como e volto cedo', dica: 'Gasta um pouco de energia', saidas: [{ peso: 1, bom: true, texto: 'Dois espetos, um abraço em cada um e cama.', efeito: { energia: -4, torcida: 3 } }] },
    { texto: 'Fico em casa', saidas: [{ peso: 1, bom: true, texto: 'Dormiu cedo e acordou voando.', efeito: { energia: 7, moral: 2 } }] }] },
  { id: 'festaGuri', quem: 'amigos', titulo: 'Festa de quinze anos', fala: 'A turma da escola quer você na pista a noite inteira. O salto do seu amigo já derrubou dois garçons.', se: { ate: 17 }, opcoes: [
    { texto: 'Danço até acabar', dica: 'Muito arriscado', saidas: [
      { peso: 50, bom: true, texto: 'Você ganhou a pista, e o vídeo ganhou a cidade.', efeito: { energia: -14, fama: 1, torcida: 5 } },
      { peso: 50, bom: false, texto: 'Escorregou no refrigerante e torceu o tornozelo.', efeito: { energia: -12, moral: -7, fora: 1, motivo: 'lesao' } }] },
    { texto: 'Danço a valsa e vou embora', dica: 'Gasta energia', saidas: [{ peso: 1, bom: true, texto: 'Pisou em um pé só. Já é vitória.', efeito: { energia: -6, torcida: 3 } }] },
    { texto: 'Hoje não', saidas: [{ peso: 1, bom: true, texto: 'A turma reclamou, o corpo agradeceu.', efeito: { energia: 8 } }] }] },
  { id: 'balada', quem: 'amigos', titulo: 'Camarote liberado', fala: 'Um amigo conseguiu camarote na balada mais disputada da cidade. A van passa em dez minutos.', se: { idade: 18 }, opcoes: [
    { texto: 'Vou até o sol nascer', dica: 'Muito arriscado', saidas: [
      { peso: 35, bom: true, texto: 'Você virou assunto na cidade, e só coisa boa.', efeito: { energia: -18, fama: 2, torcida: 4 } },
      { peso: 35, bom: false, texto: 'Pisou em falso na pista e torceu o tornozelo.', efeito: { energia: -15, moral: -8, fora: 1, motivo: 'lesao' } },
      { peso: 30, bom: false, texto: 'Chegou no treino direto da festa. O técnico afastou você do próximo jogo.', efeito: { energia: -18, moral: -13, fora: 1, motivo: 'suspenso' } }] },
    { texto: 'Dou uma passada rápida', dica: 'Gasta energia', saidas: [
      { peso: 70, bom: true, texto: 'Meia hora, três fotos e cama.', efeito: { energia: -7, fama: 1 } },
      { peso: 30, bom: false, texto: 'A meia hora virou três. O treino da manhã foi um sofrimento.', efeito: { energia: -14, moral: -5 } }] },
    { texto: 'Hoje não', saidas: [{ peso: 1, bom: true, texto: 'Os amigos reclamaram, o corpo agradeceu.', efeito: { energia: 8 } }] }] },
  { id: 'autografos', quem: 'torcida', titulo: 'Fila no portão', fala: 'Você sai morto do treino e dá de cara com cinquenta crianças de caneta na mão.', opcoes: [
    { texto: 'Assino para todo mundo', dica: 'Gasta energia', saidas: [{ peso: 1, bom: true, texto: 'Uma hora de autógrafo. Teve menino que chorou.', efeito: { energia: -7, torcida: 9, fama: 1 } }] },
    { texto: 'Assino uns dez e vou', saidas: [
      { peso: 65, bom: true, texto: 'Foi rápido, mas com sorriso.', efeito: { energia: -2, torcida: 3 } },
      { peso: 35, bom: false, texto: 'Os outros quarenta não esqueceram.', efeito: { energia: -2, torcida: -4 } }] },
    { texto: 'Saio pela porta dos fundos', saidas: [
      { peso: 40, bom: true, texto: 'Ninguém viu. Descanso garantido.', efeito: { energia: 5 } },
      { peso: 60, bom: false, texto: 'Tinha gente filmando nos fundos também.', efeito: { torcida: -9 } }] }] },
  { id: 'xingou', quem: 'torcida', titulo: 'Xingamento na saída', fala: 'Um torcedor encosta na grade e grita: "Joga nada! Vai vender coco!"', se: { torcidaAte: 70 }, opcoes: [
    { texto: 'Respondo no mesmo tom', dica: 'Arriscado', saidas: [
      { peso: 60, bom: false, texto: 'O vídeo rodou o país antes do jantar.', efeito: { torcida: -12, moral: -6 } },
      { peso: 40, bom: true, texto: 'A arquibancada gostou da sua raça.', efeito: { torcida: 7, fama: 1 } }] },
    { texto: 'Paro e converso', saidas: [
      { peso: 75, bom: true, texto: 'Cinco minutos depois ele pediu uma foto.', efeito: { torcida: 7 } },
      { peso: 25, bom: false, texto: 'Ele continuou gritando, agora mais perto.', efeito: { torcida: -2, energia: -3 } }] },
    { texto: 'Entro no carro', saidas: [{ peso: 1, bom: true, texto: 'Cabeça no lugar. Quem responde é a bola.', efeito: { moral: 2 } }] }] },
  { id: 'pelada', quem: 'amigos', titulo: 'Falta um na pelada', fala: 'O time do seu primo está com um a menos no society. "É só meia horinha, ninguém vai entrar forte."', opcoes: [
    { texto: 'Entro para jogar', dica: 'Pode machucar', saidas: [
      { peso: 65, bom: true, texto: 'Fez cinco gols e pagou o refrigerante.', efeito: { energia: -12, torcida: 5, xp: 15 } },
      { peso: 35, bom: false, texto: 'O açougueiro do outro time entrou forte. Você está fora do próximo jogo.', efeito: { energia: -10, moral: -9, fora: 1, motivo: 'lesao' } }] },
    { texto: 'Fico de técnico na beirada', saidas: [{ peso: 1, bom: true, texto: 'Perderam de dez, mas foi divertido.', efeito: { torcida: 2, energia: -2 } }] }] },
  { id: 'coxa', quem: 'tecnico', titulo: 'Fisgada na coxa', fala: 'No fim do treino você sente uma fisgada. Ninguém percebeu, e o jogo está chegando.', opcoes: [
    { texto: 'Aviso o departamento médico', dica: 'Fica fora do próximo jogo', saidas: [{ peso: 1, bom: true, texto: 'Era o começo de uma lesão séria. Parou na hora certa.', efeito: { moral: 6, energia: 20, fora: 1, motivo: 'lesao' } }] },
    { texto: 'Não falo nada e jogo', dica: 'Arriscado', saidas: [
      { peso: 55, bom: true, texto: 'Era só cansaço. A dor sumiu no dia seguinte.', efeito: { elenco: 3, energia: -4 } },
      { peso: 45, bom: false, texto: 'Estourou no aquecimento. Agora são dois jogos fora.', efeito: { moral: -7, energia: -10, fora: 2, motivo: 'lesao' } }] }] },
  { id: 'reporter', quem: 'imprensa', titulo: 'Pergunta venenosa', fala: '"Você jogou fora de posição. O técnico errou?" O microfone está ligado.', opcoes: [
    { texto: 'Defendo o técnico', saidas: [{ peso: 1, bom: true, texto: 'Ele viu a entrevista e agradeceu.', efeito: { moral: 7 } }] },
    { texto: 'Digo o que penso', dica: 'O técnico vai ouvir', saidas: [
      { peso: 65, bom: false, texto: 'Virou manchete. O técnico passou reto por você.', efeito: { moral: -14, torcida: 3 } },
      { peso: 35, bom: true, texto: 'A torcida pensava igual e ficou do seu lado.', efeito: { moral: -5, torcida: 10, fama: 1 } }] },
    { texto: 'Falo que o importante são os três pontos', saidas: [{ peso: 1, bom: true, texto: 'O repórter dormiu em pé. Sem problemas.', efeito: { moral: 1 } }] }] },
  { id: 'emprestimo', quem: 'elenco', titulo: 'Dinheiro emprestado', fala: 'Um colega de time chama você no canto: "Me quebra essa? Devolvo assim que cair o salário."', se: { dinheiro: 2 }, opcoes: [
    { texto: 'Empresto', dica: 'Custa um salário e meio', saidas: [
      { peso: 65, bom: true, texto: 'Ele devolveu tudo e contou para o grupo.', efeito: { elenco: 9 } },
      { peso: 35, bom: false, texto: 'Ele trocou de número. O dinheiro também.', efeito: { dinheiro: -1.5, elenco: 2 } }] },
    { texto: 'Digo que não dá', saidas: [
      { peso: 50, bom: true, texto: 'Ele entendeu.', efeito: {} },
      { peso: 50, bom: false, texto: 'Ele ficou sentido, e o grupo soube.', efeito: { elenco: -6 } }] }] },
  { id: 'arranjado', quem: 'imprensa', titulo: 'Conversa estranha', fala: 'Um desconhecido oferece dinheiro para você "pegar leve" no próximo jogo.', opcoes: [
    { texto: 'Denuncio na hora', saidas: [{ peso: 1, bom: true, texto: 'A polícia agiu e o país aplaudiu.', efeito: { fama: 3, torcida: 9, moral: 5 } }] },
    { texto: 'Aceito', dica: 'Crime', saidas: [{ peso: 1, bom: false, texto: 'Era investigação. Suspensão e vergonha.', efeito: { torcida: -30, moral: -25, fama: -5, fora: 3, motivo: 'suspenso' } }] },
    { texto: 'Viro as costas e não conto', saidas: [
      { peso: 70, bom: true, texto: 'Ele sumiu. Você dormiu mal.', efeito: { energia: -4 } },
      { peso: 30, bom: false, texto: 'Descobriram a conversa, e o clube cobrou o seu silêncio.', efeito: { moral: -9 } }] }] },
  { id: 'publi', quem: 'imprensa', titulo: 'Propaganda relâmpago', fala: 'Uma marca de suplemento que ninguém conhece quer um vídeo seu. Paga à vista, hoje.', opcoes: [
    { texto: 'Gravo agora', dica: 'Rende três salários', saidas: [
      { peso: 60, bom: true, texto: 'Um minuto de vídeo, dinheiro na conta.', efeito: { dinheiro: 3, energia: -3 } },
      { peso: 40, bom: false, texto: 'O produto era furada, e a cara no anúncio era a sua.', efeito: { dinheiro: 3, torcida: -11 } }] },
    { texto: 'Recuso', saidas: [{ peso: 1, bom: true, texto: 'Semanas depois a marca apareceu no jornal, e não foi por bem.', efeito: { torcida: 2 } }] }] },
  { id: 'mae', quem: 'familia', titulo: 'Aniversário da mãe', fala: 'É hoje, a seis horas de estrada. "Se não der, filho, a mãe entende."', opcoes: [
    { texto: 'Pego a estrada', dica: 'Gasta energia', saidas: [{ peso: 1, bom: true, texto: 'Ela abriu a porta e não acreditou. Você voltou cansado e leve.', efeito: { energia: -12, xp: 30, torcida: 3 } }] },
    { texto: 'Mando presente e ligo', dica: 'Custa meio salário', saidas: [{ peso: 1, bom: true, texto: 'Ela gostou. Queria mesmo era o abraço.', efeito: { dinheiro: -0.5, xp: 8 } }] }] },
  { id: 'videogame', quem: 'elenco', titulo: 'Só mais uma', fala: 'Duas da manhã na concentração, e o quarto ao lado chama para o desempate no videogame.', opcoes: [
    { texto: 'Jogo o desempate', dica: 'Gasta energia', saidas: [
      { peso: 65, bom: true, texto: 'Ganhou na prorrogação. O corredor inteiro gritou.', efeito: { energia: -10, elenco: 8 } },
      { peso: 35, bom: false, texto: 'Perdeu a hora do café, e o técnico estava lá contando.', efeito: { energia: -12, elenco: 4, moral: -9 } }] },
    { texto: 'Apago a luz', saidas: [{ peso: 1, bom: true, texto: 'Sono em dia. A zoeira fica para amanhã.', efeito: { energia: 6, elenco: -1 } }] }] },
  { id: 'extra', quem: 'tecnico', titulo: 'Seis da manhã', fala: 'O técnico avisa: "Amanhã, seis horas, treino extra. Não é obrigatório." Ele repete: "Não é obrigatório."', opcoes: [
    { texto: 'Chego às cinco e meia', dica: 'Gasta energia', saidas: [{ peso: 1, bom: true, texto: 'Só você e ele em campo. Aprendeu em uma hora o que levaria um mês.', efeito: { energia: -11, moral: 8, xp: 35 } }] },
    { texto: 'Se não é obrigatório, eu durmo', saidas: [
      { peso: 40, bom: true, texto: 'Ele nem comentou.', efeito: { energia: 6 } },
      { peso: 60, bom: false, texto: 'Era obrigatório.', efeito: { energia: 6, moral: -8 } }] }] },
  { id: 'camisaRival', quem: 'familia', titulo: 'Foto com a camisa errada', fala: 'Seu priminho torce para o maior rival e pede uma foto com você segurando a camisa dele.', opcoes: [
    { texto: 'Tiro a foto', dica: 'A torcida pode ver', saidas: [
      { peso: 50, bom: true, texto: 'Ficou no álbum da família.', efeito: { xp: 6 } },
      { peso: 50, bom: false, texto: 'O priminho tem trezentos seguidores. Bastou um.', efeito: { torcida: -13 } }] },
    { texto: 'Dou a minha camisa para ele', saidas: [
      { peso: 70, bom: true, texto: 'Ganhou um torcedor novo.', efeito: { torcida: 6 } },
      { peso: 30, bom: true, texto: 'Ele usou de pano de chão, mas agradeceu.', efeito: {} }] }] },
  { id: 'viralata', quem: 'elenco', titulo: 'Invasão de campo', fala: 'Um vira-lata entra no treino, rouba a bola e deita no seu pé.', opcoes: [
    { texto: 'Levo para casa', dica: 'Tem ração e veterinário', saidas: [{ peso: 1, bom: true, texto: 'Já tem nome, casinha e fã-clube.', efeito: { dinheiro: -0.3, torcida: 8, fama: 1 } }] },
    { texto: 'Procuro quem adote', saidas: [{ peso: 1, bom: true, texto: 'O roupeiro ficou com ele. Todo mundo visita.', efeito: { elenco: 4, torcida: 2 } }] }] },
  { id: 'hospital', quem: 'torcida', titulo: 'Um pedido do hospital', fala: 'Um garoto internado quer conhecer você. A visita cai bem no seu dia de folga.', opcoes: [
    { texto: 'Vou visitar', dica: 'Gasta energia', saidas: [{ peso: 1, bom: true, texto: 'Você foi dar força e saiu com mais do que levou.', efeito: { energia: -7, torcida: 8, xp: 20 } }] },
    { texto: 'Mando uma camisa autografada', saidas: [{ peso: 1, bom: true, texto: 'Ele dormiu com a camisa.', efeito: { torcida: 4 } }] }] },
  { id: 'abaixo', quem: 'elenco', titulo: 'Abaixo-assinado no vestiário', fala: 'O elenco quer cobrar o técnico por causa dos treinos longos. Falta a sua assinatura.', opcoes: [
    { texto: 'Assino', dica: 'O técnico vai ler', saidas: [{ peso: 1, bom: false, texto: 'O grupo fechou com você. O técnico leu nome por nome.', efeito: { elenco: 10, moral: -11 } }] },
    { texto: 'Não assino', saidas: [{ peso: 1, bom: false, texto: 'O técnico soube e gostou. O grupo soube e não gostou.', efeito: { elenco: -8, moral: 6 } }] },
    { texto: 'Proponho conversar com ele', saidas: [
      { peso: 55, bom: true, texto: 'Saiu acordo. Todo mundo apertou a mão.', efeito: { elenco: 6, moral: 5 } },
      { peso: 45, bom: false, texto: 'A conversa azedou, e sobrou para quem marcou.', efeito: { elenco: -3, moral: -5 } }] }] },
  { id: 'trote', quem: 'elenco', titulo: 'Trote do elenco', fala: 'Os veteranos escolheram você para cantar em cima da mesa no jantar. De peruca.', opcoes: [
    { texto: 'Subo na mesa e canto', saidas: [
      { peso: 80, bom: true, texto: 'Desafinou com coragem. Virou lenda.', efeito: { elenco: 9, torcida: 2 } },
      { peso: 20, bom: false, texto: 'A mesa quebrou. O dono do hotel mandou a conta.', efeito: { elenco: 7, dinheiro: -0.6 } }] },
    { texto: 'Hoje não, pessoal', saidas: [{ peso: 1, bom: false, texto: 'Ficou um silêncio estranho até a sobremesa.', efeito: { elenco: -6 } }] }] },
];

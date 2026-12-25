/** Moradia, carro, recuperação, patrocínio e conversas. Só dados. */
export interface Bem { nome: string; frase: string; preco: number; /** Por semana, só do que está em uso. */ custo: number }
/** `recupera`: energia a mais por semana. */
export const CASAS: (Bem & { recupera: number; /** Amizade do elenco por semana: a casa vira ponto de encontro. */ elenco?: number })[] = [
  { nome: 'Pensão da Dona Lurdes', frase: 'Quarto dividido e café forte.', preco: 0, custo: 0, recupera: 0 },
  { nome: 'Casa simples', frase: 'Cama própria e quintal.', preco: 12000, custo: 80, recupera: 4 },
  { nome: 'Apartamento', frase: 'Silêncio, piscina e elevador.', preco: 60000, custo: 400, recupera: 8 },
  { nome: 'Cobertura', frase: 'Academia, banheira de gelo e vista.', preco: 400000, custo: 2000, recupera: 13 },
  // O save guarda a posição na lista: casa nova entra sempre no fim. A loja mostra por preço.
  { nome: 'Quitinete', frase: 'Cama, fogão e a chave é só sua.', preco: 5000, custo: 40, recupera: 2 },
  { nome: 'Sobrado', frase: 'Dois andares e vaga na garagem.', preco: 28000, custo: 200, recupera: 6 },
  { nome: 'Casa em condomínio', frase: 'Portaria, churrasqueira e rua sem buzina.', preco: 160000, custo: 900, recupera: 10, elenco: 0.4 },
  { nome: 'Mansão', frase: 'Campinho no quintal e cinema em casa.', preco: 1500000, custo: 6000, recupera: 16, elenco: 0.8 },
];
/** `viagem`: energia que o jogo fora de casa tira. `torcida`: carisma por semana. */
export const CARROS: (Bem & { viagem: number; torcida: number; /** Energia por semana: chega em casa sem dor nas costas. */ conforto: number })[] = [
  { nome: 'Ônibus de linha', frase: 'Duas baldeações até o clube.', preco: 0, custo: 0, viagem: 6, torcida: 0, conforto: 0 },
  { nome: 'Popular usado', frase: 'Pega de primeira, quase sempre.', preco: 8000, custo: 40, viagem: 3, torcida: 0, conforto: 1 },
  { nome: 'Sedã', frase: 'Banco de couro e ar gelado.', preco: 45000, custo: 150, viagem: 1, torcida: 0, conforto: 3 },
  { nome: 'Esportivo', frase: 'A garotada pede foto no portão.', preco: 350000, custo: 900, viagem: 0, torcida: 0.6, conforto: 1 },
  { nome: 'Moto', frase: 'Corta o trânsito e assusta a sua mãe.', preco: 4000, custo: 20, viagem: 4, torcida: 0, conforto: 0 },
  { nome: 'Hatch zero', frase: 'Cheiro de novo e som na caixa.', preco: 22000, custo: 90, viagem: 2, torcida: 0, conforto: 2 },
  { nome: 'Picape', frase: 'Leva o time inteiro na caçamba, parado.', preco: 110000, custo: 450, viagem: 1, torcida: 0.2, conforto: 3 },
  { nome: 'SUV blindado', frase: 'Alto, largo e silencioso.', preco: 180000, custo: 650, viagem: 0, torcida: 0.2, conforto: 5 },
  { nome: 'Elétrico', frase: 'Não faz barulho nem no posto.', preco: 240000, custo: 120, viagem: 0, torcida: 0.3, conforto: 4 },
  { nome: 'Supercarro', frase: 'Portas para cima, pescoços também.', preco: 1200000, custo: 3500, viagem: 0, torcida: 1.2, conforto: 2 },
];
/** `descanso`: energia a mais em cada espaço livre da semana. */
export const VERANEIOS: (Bem & { descanso: number })[] = [
  { nome: 'Chalé na serra', frase: 'Lareira, rede e nenhum sinal de celular.', preco: 45000, custo: 150, descanso: 3 },
  { nome: 'Casa de praia', frase: 'Pé na areia e coco na porta.', preco: 180000, custo: 600, descanso: 5 },
  { nome: 'Ilha particular', frase: 'O vizinho mais perto é um golfinho.', preco: 900000, custo: 2500, descanso: 8 },
];
/** `rende`: por jogo, quando não fica vago. `max`: quantos dá para ter. */
export interface Negocio { id: string; nome: string; frase: string; preco: number; rende: number; max: number; torcida?: number; elenco?: number }
export const NEGOCIOS: Negocio[] = [
  { id: 'quitinete', nome: 'Quitinete para alugar', frase: 'Estudante paga em dia. Quase sempre.', preco: 20000, rende: 190, max: 3 },
  { id: 'food', nome: 'Carrinho de lanche', frase: 'X-tudo com o seu nome no cardápio.', preco: 38000, rende: 380, max: 2 },
  { id: 'apto', nome: 'Apartamento para alugar', frase: 'Dois quartos perto do metrô.', preco: 75000, rende: 700, max: 3 },
  { id: 'ponto', nome: 'Ponto comercial', frase: 'Padaria embaixo, aluguel em cima.', preco: 250000, rende: 2300, max: 2 },
  { id: 'escolinha', nome: 'Escolinha de futebol', frase: 'Cem crianças com a sua camisa.', preco: 400000, rende: 2600, max: 1, torcida: 0.8 },
  { id: 'predio', nome: 'Prédio inteiro', frase: 'Doze inquilinos e um síndico bravo.', preco: 1200000, rende: 11000, max: 2 },
];
export type Aplicacao = 'poupanca' | 'fundo' | 'bolsa';
/** Rendimento por jogo: média e o quanto balança. */
export const APLICACOES: Record<Aplicacao, { nome: string; frase: string; media: number; balanca: number; minimo: number }> = {
  poupanca: { nome: 'Poupança', frase: 'Rende pouco e nunca cai.', media: 0.0015, balanca: 0, minimo: 100 },
  fundo: { nome: 'Fundo', frase: 'Rende mais e quase nunca cai.', media: 0.003, balanca: 0.003, minimo: 20000 },
  bolsa: { nome: 'Bolsa', frase: 'Pode subir muito e pode cair muito.', media: 0.005, balanca: 0.045, minimo: 1000 },
};
/** Moedas do Trader. `balanca`: o quanto mexe até o fim do gráfico. `quebra`: chance de virar pó até lá. */
export type Moeda = 'bola' | 'zebra' | 'foguete';
export const MOEDAS: Record<Moeda, { nome: string; risco: string; frase: string; balanca: number; quebra: number }> = {
  bola: { nome: 'Bolacoin', risco: 'Mexe pouco', frase: 'Sobe e desce devagar. Raramente vira pó.', balanca: 0.3, quebra: 0.02 },
  zebra: { nome: 'Zebracoin', risco: 'Mexe muito', frase: 'Pode dobrar, pode cair pela metade.', balanca: 0.75, quebra: 0.08 },
  foguete: { nome: 'Foguetecoin', risco: 'Loucura', frase: 'Vai à lua ou vira pó.', balanca: 1.25, quebra: 0.22 },
};
export type Funcao = 'nutri' | 'personal' | 'empresario' | 'assessor';
/** Recebem por jogo uma parte do salário. */
export const EQUIPE: Record<Funcao, { nome: string; frase: string; parte: number; efeito: string }> = {
  nutri: { nome: 'Nutricionista', frase: 'Esconde o refrigerante.', parte: 0.08, efeito: '+4 de energia depois de cada jogo' },
  personal: { nome: 'Preparador particular', frase: 'Chega antes do sol.', parte: 0.12, efeito: 'Treinos enchem a barra 25% mais' },
  empresario: { nome: 'Empresário', frase: 'Dois celulares e três sorrisos.', parte: 0.1, efeito: 'Patrocínios pagam 30% mais' },
  assessor: { nome: 'Assessor de imprensa', frase: 'Apaga incêndio antes da fumaça.', parte: 0.06, efeito: 'A torcida gosta mais de você e demora a esfriar' },
};
export const NOMES_PAR = { namorada: ['Bia', 'Rafa', 'Júlia', 'Lari', 'Nanda', 'Camila', 'Duda', 'Ayla'], namorado: ['Caio', 'Davi', 'Léo', 'Theo', 'Igor', 'Murilo', 'Ravi', 'Gui'] } as const;
export const REMEDIOS = {
  isotonico: { nome: 'Isotônico', frase: 'Repõe o que o treino levou', preco: 300, energia: 10 },
  fisio: { nome: 'Fisioterapia', frase: 'Uma tarde na maca', preco: 1200, energia: 25 },
} as const;
export type Remedio = keyof typeof REMEDIOS;

export const MARCAS = ['Guaraná Tribo', 'Tintas Arara', 'Pão do Zé', 'Rádio Geral'];

/** `opcoes[0]` é a certa; a ordem na tela é sorteada. */
export interface Pergunta { fala: string; opcoes: [string, string, string]; certo: string; errado: string }
export const PERGUNTAS: Record<'tecnico' | 'churrasco', Pergunta[]> = {
  tecnico: [
    { fala: 'Ganhando de 1 a 0, faltam cinco minutos. O que você faz?', opcoes: ['Seguro a bola no campo deles', 'Arrisco de longe', 'Chamo o time todo para o ataque'], certo: 'Isso. Jogo ganho se protege com a bola.', errado: 'Assim você devolve a bola para eles.' },
    { fala: 'O zagueiro deles é lento. Por onde a gente ataca?', opcoes: ['Lançamento nas costas dele', 'Toque de lado no meio', 'Cruzamento alto nele'], certo: 'Exato. Faz ele correr para trás.', errado: 'Ele adora jogo parado. Era para fazer correr.' },
    { fala: 'Perdemos a bola perto da área deles. E agora?', opcoes: ['Aperto na mesma hora', 'Reclamo com o juiz', 'Espero no meio-campo'], certo: 'Bola recuperada ali é meio gol.', errado: 'Enquanto isso eles já saíram jogando.' },
    { fala: 'O goleiro está adiantado e você tem a bola.', opcoes: ['Bato por cima dele', 'Chuto rasteiro no meio', 'Recuo para o zagueiro'], certo: 'Olho vivo. É isso que eu quero.', errado: 'O gol estava aberto por cima.' },
    { fala: 'Seu companheiro está impedido. O que você faz?', opcoes: ['Seguro e procuro outro', 'Passo assim mesmo', 'Paro e levanto o braço'], certo: 'Paciência também é talento.', errado: 'A bandeira sobe e a bola é deles.' },
    { fala: 'Dois marcadores em cima de você. Qual a saída?', opcoes: ['Solto rápido, alguém está livre', 'Tento passar pelos dois', 'Caio e peço falta'], certo: 'Se dois marcam você, sobra um dos nossos.', errado: 'Tinha gente sozinha esperando a bola.' },
    { fala: 'Tomamos um gol aos três minutos. E aí?', opcoes: ['Calma e seguimos o plano', 'Todo mundo para a frente', 'Jogo por conta própria'], certo: 'Tem jogo inteiro. Cabeça fria.', errado: 'Desespero cedo vira goleada.' },
    { fala: 'A barreira deles pula em toda falta. Como você bate?', opcoes: ['Rasteiro, por baixo dela', 'Alto, no meio dela', 'Devagar, com a mão do goleiro'], certo: 'Estudou o rival. Gostei.', errado: 'Se ela pula, o buraco fica embaixo.' },
    { fala: 'Você sentiu a coxa no aquecimento.', opcoes: ['Aviso o senhor agora', 'Jogo e não falo nada', 'Conto só no intervalo'], certo: 'Obrigado. Prefiro você inteiro no próximo.', errado: 'Assim eu perco você por um mês.' },
    { fala: 'Eles ficaram com um a menos. Como a gente joga?', opcoes: ['Abrindo o campo e tocando rápido', 'Só pelo meio', 'Todo mundo na defesa'], certo: 'Campo grande cansa quem tem dez.', errado: 'Assim o jogador a mais não aparece.' },
    { fala: 'O lateral deles sobe o tempo todo. O que você vê?', opcoes: ['O espaço que ele deixa atrás', 'Um motivo para eu recuar', 'Nada demais'], certo: 'É por ali que sai o contra-ataque.', errado: 'Tem uma avenida nas costas dele.' },
    { fala: 'Você vai ser poupado no começo do jogo. Tudo bem?', opcoes: ['Entro ligado quando precisar', 'Então nem me aqueço', 'Vou reclamar na imprensa'], certo: 'É assim que se ganha vaga.', errado: 'Com essa cabeça, fica difícil escalar.' },
  ],
  churrasco: [
    { fala: 'O goleiro falhou no último jogo e está quieto no canto.', opcoes: ['Sento com ele e puxo assunto', 'Faço piada do lance', 'Finjo que não vi'], certo: 'Ele abriu um sorriso, e o grupo reparou.', errado: 'O clima pesou na mesa.' },
    { fala: 'Pediram para você puxar o pagode.', opcoes: ['Canto junto, mesmo desafinado', 'Coloco o fone de ouvido', 'Peço para trocarem a música'], certo: 'Desafinou tudo, e todo mundo cantou.', errado: 'O pandeiro parou na hora.' },
    { fala: 'O garoto da base chegou e não conhece ninguém.', opcoes: ['Apresento para todo mundo', 'Mando buscar gelo', 'Espero ele vir falar'], certo: 'O garoto não esquece mais isso.', errado: 'Ele foi embora cedo.' },
    { fala: 'A carne acabou e ainda tem gente chegando.', opcoes: ['Racho mais uma rodada', 'Culpo o churrasqueiro', 'Vou embora de fininho'], certo: 'Aplausos para quem salvou a festa.', errado: 'Pegou mal. Muito mal.' },
    { fala: 'Perguntaram quem é o melhor do time.', opcoes: ['Aqui ninguém ganha sozinho', 'Sou eu, claro', 'Quem ganha mais'], certo: 'Brindaram ao grupo.', errado: 'Silêncio na mesa.' },
    { fala: 'Dois colegas discutem por causa de um passe.', opcoes: ['Entro no meio e acalmo', 'Escolho um lado', 'Gravo um vídeo'], certo: 'Em cinco minutos já estavam rindo.', errado: 'A discussão dobrou de tamanho.' },
    { fala: 'O capitão quer combinar como dividir o prêmio da vitória.', opcoes: ['Igual para todos, até o roupeiro', 'Mais para quem faz gol', 'Só para os titulares'], certo: 'Fechado por unanimidade.', errado: 'Os reservas se olharam.' },
    { fala: 'Um colega contou um problema de casa.', opcoes: ['Fica entre nós, conta comigo', 'Conto para o técnico', 'Mudo de assunto'], certo: 'Confiança não se compra.', errado: 'Ele se fechou de novo.' },
    { fala: 'Um companheiro vai ser pai nesta semana.', opcoes: ['Combino a comemoração do gol', 'Pergunto se ele vai jogar cansado', 'Nem comento'], certo: 'Já tem coreografia ensaiada.', errado: 'Ele esperava um abraço.' },
    { fala: 'Alguém quer postar um vídeo da festa.', opcoes: ['Só se todo mundo topar', 'Posta logo', 'Faço uma transmissão ao vivo'], certo: 'Respeito ao grupo sempre conta.', errado: 'Teve gente que não gostou.' },
  ],
};

/** Quiz da torcida: um de cada lista por semana, do mais fácil ao mais novo. As de `hoje` contam fatos de 2026. */
export const QUIZ: Record<'facil' | 'clubes' | 'hoje', Pergunta[]> = {
  facil: [
    { fala: 'Quantas Copas do Mundo o Brasil já ganhou?', opcoes: ['Cinco', 'Quatro', 'Seis'], certo: 'Penta!', errado: 'São cinco.' },
    { fala: 'Por qual clube Pelé fez história no Brasil?', opcoes: ['Santos', 'Palmeiras', 'Vasco'], certo: 'O Rei e a camisa branca.', errado: 'Foi no Santos.' },
    { fala: 'Zico é o maior ídolo de qual clube?', opcoes: ['Flamengo', 'Fluminense', 'Botafogo'], certo: 'O Galinho agradece.', errado: 'Do Flamengo.' },
    { fala: 'Quem fez os dois gols do Brasil na final de 2002?', opcoes: ['Ronaldo', 'Rivaldo', 'Ronaldinho'], certo: 'E com aquele cabelo!', errado: 'Foi o Ronaldo, os dois.' },
    { fala: 'Que país ganhou a Copa de 2022?', opcoes: ['Argentina', 'França', 'Croácia'], certo: 'Nos pênaltis, e que final!', errado: 'Foi a Argentina.' },
    { fala: 'Quantos jogadores cada time coloca em campo?', opcoes: ['Onze', 'Dez', 'Doze'], certo: 'Contando o goleiro.', errado: 'São onze.' },
    { fala: 'Que cartão expulsa o jogador na hora?', opcoes: ['Vermelho', 'Amarelo', 'Azul'], certo: 'Direto para o chuveiro.', errado: 'É o vermelho.' },
    { fala: 'Quem é a brasileira eleita seis vezes a melhor do mundo?', opcoes: ['Marta', 'Formiga', 'Cristiane'], certo: 'Rainha é rainha.', errado: 'É a Marta.' },
    { fala: 'Que país ganhou a Copa de 2014, no Brasil?', opcoes: ['Alemanha', 'Argentina', 'Espanha'], certo: 'Dói, mas está certo.', errado: 'Foi a Alemanha.' },
    { fala: 'Quem ergueu a taça como capitão em 2002?', opcoes: ['Cafu', 'Roberto Carlos', 'Lúcio'], certo: 'Lá no alto do pedestal!', errado: 'Foi o Cafu.' },
    { fala: 'Quem era o camisa 11 do tetra, em 1994?', opcoes: ['Romário', 'Dunga', 'Taffarel'], certo: 'O Baixinho!', errado: 'Era o Romário.' },
    { fala: 'Quanto tempo dura um jogo, sem os acréscimos?', opcoes: ['90 minutos', '80 minutos', '100 minutos'], certo: 'Dois tempos de 45.', errado: 'São 90 minutos.' },
  ],
  clubes: [
    { fala: 'Que clube é chamado de Timão?', opcoes: ['Corinthians', 'São Paulo', 'Grêmio'], certo: 'O bando de loucos aprovou.', errado: 'É o Corinthians.' },
    { fala: 'Que clube tem a raposa como mascote?', opcoes: ['Cruzeiro', 'Bahia', 'Sport'], certo: 'Esperta, a raposa.', errado: 'É o Cruzeiro.' },
    { fala: 'Gre-Nal é o clássico de qual cidade?', opcoes: ['Porto Alegre', 'Curitiba', 'Florianópolis'], certo: 'Cidade dividida ao meio.', errado: 'É de Porto Alegre.' },
    { fala: 'Ba-Vi é o clássico de qual cidade?', opcoes: ['Salvador', 'Recife', 'Belém'], certo: 'Festa na Bahia.', errado: 'É de Salvador.' },
    { fala: 'Que clube é o Galo?', opcoes: ['Atlético-MG', 'Coritiba', 'Vasco'], certo: 'Cantou alto.', errado: 'É o Atlético-MG.' },
    { fala: 'Em que cidade fica o Mineirão?', opcoes: ['Belo Horizonte', 'Brasília', 'Goiânia'], certo: 'Uai, claro que sabe!', errado: 'Fica em Belo Horizonte.' },
    { fala: 'Que clube é o Tricolor das Laranjeiras?', opcoes: ['Fluminense', 'São Paulo', 'Bahia'], certo: 'Pó de arroz no ar.', errado: 'É o Fluminense.' },
    { fala: 'Que clube manda seus jogos na Vila Belmiro?', opcoes: ['Santos', 'Portuguesa', 'Guarani'], certo: 'O alçapão!', errado: 'É o Santos.' },
    { fala: 'Vale gol direto de arremesso lateral?', opcoes: ['Não vale', 'Vale sempre', 'Só no segundo tempo'], certo: 'Conhece a regra!', errado: 'Não vale: alguém precisa tocar na bola.' },
    { fala: 'De quantos metros se bate o pênalti?', opcoes: ['11 metros', '9 metros', '15 metros'], certo: 'Quem bate sabe.', errado: 'São 11 metros.' },
    { fala: 'Que clube é chamado de Leão da Ilha?', opcoes: ['Sport', 'Náutico', 'Santa Cruz'], certo: 'Rugiu bonito.', errado: 'É o Sport, do Recife.' },
    { fala: 'Que clube tem o apelido de Verdão?', opcoes: ['Palmeiras', 'Fluminense', 'América-MG'], certo: 'Verde da cabeça aos pés.', errado: 'É o Palmeiras.' },
  ],
  hoje: [
    { fala: 'Quem ganhou a Copa do Mundo de 2026?', opcoes: ['Espanha', 'Argentina', 'França'], certo: 'Um a zero na final!', errado: 'Foi a Espanha, por 1 a 0.' },
    { fala: 'Quem a Espanha venceu na final da Copa de 2026?', opcoes: ['Argentina', 'Brasil', 'Inglaterra'], certo: 'Jogo apertado até o fim.', errado: 'Foi a Argentina.' },
    { fala: 'Quem foi o artilheiro da Copa de 2026?', opcoes: ['Mbappé', 'Messi', 'Haaland'], certo: 'Dez gols em uma Copa só!', errado: 'Foi o Mbappé, com dez gols.' },
    { fala: 'Que clube foi campeão brasileiro em 2026?', opcoes: ['Flamengo', 'Palmeiras', 'Cruzeiro'], certo: 'Dois anos seguidos.', errado: 'Foi o Flamengo.' },
    { fala: 'Que clube ganhou a Libertadores de 2026?', opcoes: ['Palmeiras', 'Flamengo', 'Boca Juniors'], certo: 'A América ficou verde.', errado: 'Foi o Palmeiras.' },
    { fala: 'Quem levou a Copa do Brasil de 2026?', opcoes: ['Palmeiras', 'Grêmio', 'Corinthians'], certo: 'Em cima do Grêmio.', errado: 'Foi o Palmeiras.' },
    { fala: 'Quem ganhou a Bola de Ouro masculina de 2026?', opcoes: ['Harry Kane', 'Mbappé', 'Lamine Yamal'], certo: 'O inglês, pela primeira vez.', errado: 'Foi o Harry Kane.' },
    { fala: 'Quem ganhou a Bola de Ouro feminina de 2026?', opcoes: ['Alexia Putellas', 'Marta', 'Aitana Bonmatí'], certo: 'A espanhola, de novo.', errado: 'Foi a Alexia Putellas.' },
    { fala: 'Quem foi eleito o melhor jogador da Copa de 2026?', opcoes: ['Rodri', 'Messi', 'Mbappé'], certo: 'Dono do meio-campo.', errado: 'Foi o Rodri, da Espanha.' },
    { fala: 'Em qual clube o Neymar joga?', opcoes: ['Santos', 'Flamengo', 'Barcelona'], certo: 'De volta para casa.', errado: 'Ele está no Santos.' },
    { fala: 'Que clube foi campeão da Série B de 2026?', opcoes: ['Novorizontino', 'Juventude', 'Sport'], certo: 'O Tigre subiu com taça.', errado: 'Foi o Novorizontino.' },
    { fala: 'Que clube europeu ganhou o Intercontinental de 2026?', opcoes: ['Paris Saint-Germain', 'Real Madrid', 'Bayern'], certo: 'Viu a final, hein?', errado: 'Foi o Paris Saint-Germain.' },
  ],
};

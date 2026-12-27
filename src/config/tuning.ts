/**
 * Todos os números de balanceamento. Mexa aqui, ou ao vivo com ?debug=1.
 * Pares [a, b] são os valores nos atributos/níveis 20 e 95.
 */
export type Par = [number, number];

export const PADRAO = {
  tempo: {
    /** Velocidade do mundo na hora de decidir. */
    camaraLenta: 0.25,
    transicao: 0.15,
    /** Entre soltar o dedo e o pé tocar na bola. */
    atrasoChute: 0.14,
  },
  gesto: {
    velMin: 0.8,
    velMax: 4.0,
    /** Arraste menor que isto (em alturas de tela) cancela sem gastar o lance. */
    cancelar: 0.06,
    /** Desvio lateral ÷ comprimento: abaixo é tremor, acima é efeito máximo. */
    desvioMorto: 0.03,
    desvioMax: 0.2,
    raioToquePx: 58,
    cavadinhaCompMax: 0.28,
    cavadinhaVelMax: 1.2,
    cavadinhaGoleiroZ: 2.2,
  },
  anel: {
    duracao: 1.1,
    perfeito: 0.08,
    bom: 0.22,
    /** Tempo real até o marcador tomar a bola. */
    limite: 3.6,
  },
  chute: {
    velFraca: 15,
    velForte: [25, 35] as Par,
    rotacaoMax: [26, 60] as Par,
    /** Acima deste atributo a força e a curva fogem da reta: metros por segundo e rotação a mais no 100. */
    eliteDesde: 78,
    eliteForca: 13,
    eliteCurva: 16,
    erroBase: [1.1, 0.18] as Par,
    /** Fração da força a partir da qual a precisão cai. */
    forcaLimpa: 0.8,
    erroForcaMax: 1.7,
    erroPerfeito: 0.6,
    erroBom: 1.0,
    erroRuim: 1.8,
    erroPressaoMax: 1.4,
    pressaoPerto: 1.0,
    pressaoLonge: 4.0,
    /** Corta as caudas do erro: nenhum chute sai absurdo. */
    erroCorte: 2.0,
    elevacaoMaxGraus: 30,
    elevacaoCavadinhaGraus: 52,
    /** Quanto do efeito sai com o lado de fora do pé. */
    trivela: 0.6,
  },
  falta: {
    /** Força mínima de quem mira devagar, e altura do alvo (m) a partir da qual o chute procura passar por cima da barreira, com esta folga. */
    forcaMin: 0.6,
    miraAlta: 0.5,
    folga: 0.12,
    /** Arrastadinha com a bola no ar: aceleração para o lado (m/s², com a bola a 25 m/s), pelo Efeito, e até que distância do gol ela vale. */
    puxao: [1.5, 9.5] as Par,
    ateZ: 4,
    /** Curva da arrastadinha curta; a longa, de `dedo` da largura da tela, vale 1. Menos que `minimoPx` não conta. */
    toque: 0.6,
    dedo: 0.24,
    minimoPx: 14,
    /** Instante do voo em que quem é rápido arrasta: usado no desenho do tutorial. */
    cedo: 0.2,
    /** Segundos entre uma leitura e outra do goleiro quando a bola faz curva no ar; sem ela, 0,1. */
    leitura: 0.12,
    /** Velocidade do voo até a curva ser escolhida. */
    lento: 0.6,
    /** Bola que cai depois da barreira (rotação para a frente, pela Força): quem bate forte passa por cima sem precisar tirar o pé. */
    mergulho: [0, 28] as Par,
    /** Erro a mais da batida, em metros a 20 m do gol, por melhor que seja o pé: falta é meio loteria. */
    loteria: 0.5,
    /** Se o erro jogaria na barreira uma bola que ia passar, sobra só esta parte dele. */
    perdoa: 0.4,
    /** Atraso do goleiro quando a bola vai pelo lado aberto, sem a barreira na frente. */
    visaoAberta: 0.02,
    /** Quanto do voo a mira mostra, pelo Efeito. */
    mira: [0.5, 0.68] as Par,
  },
  passe: {
    /** Erro angular do passe rasteiro, em graus. */
    erroRasteiro: [4.2, 0.9] as Par,
    /** Erro do lançamento no ponto de queda, em metros. */
    erroLancamento: [2.4, 0.5] as Par,
    elevacao: 40,
    velCompanheiro: 6.4,
    velZaga: [4.6, 6.0] as Par,
    reacaoZaga: [0.55, 0.26] as Par,
    /** Na bola alta o zagueiro demora mais para achar o ponto de queda. */
    zagaNoAlto: 0.62,
    alcanceCompanheiro: 1.0,
    alcanceZaga: 0.8,
    limite: 6,
    /** Corrida pedida pelo capitão: arrancada e atraso do zagueiro surpreendido. */
    /** Folga na linha de impedimento, em metros: na dúvida, segue o jogo. */
    folgaImpedimento: 0.2,
    velArrancada: 7.6,
    surpresa: 0.3,
  },
  sobra: {
    /** Metros que você alcança sem correr, velocidade e tempo para reagir ao rebote. */
    alcance: 2,
    velocidade: 8.5,
    reacao: 0.15,
    /** Desvio máximo da linha do chute: bola espalmada para o outro lado não é sua. */
    lateral: 3.4,
    /** Companheiro que finaliza: por melhor que seja o time, bate com esta força no máximo e com esta pontaria a menos. */
    colegaForca: 72, colegaPontaria: [10, 22] as Par,
    /** Chance de um companheiro estar na área quando você não chega. */
    colega: 0.45,
  },
  drible: {
    /** Chance de o lance ter um e dois marcadores; o resto tem três. No ataque e no meio-campo. */
    fila: [0.42, 0.4] as Par, filaMeio: [0.65, 0.35] as Par,
    /** Metros fora do gol quando você bate no meio da fila, sem driblar todos. */
    goleiroSurpreso: 2.7,
    /** Metros a mais no começo da jogada, com dois e com três marcadores: quem passa por todos chega melhor, não na cara do gol. */
    filaRecuo: [7.3, 12.9] as Par,
    /** Quanto a janela de reação encolhe a cada marcador da fila. */
    filaAperta: 0.06,
    /** Tempo para reagir ao bote, em segundos reais. */
    janela: [0.8, 1.2] as Par,
    /** Chance de o marcador cair na finta de quem não espera o bote: pelo atributo, e quanto o marcador bom desconta. */
    compra: [0.45, 0.9] as Par,
    marcadorEsperto: 0.2,
    /** Quem já está arrastando quando o tempo acaba ganha isto para terminar o gesto. */
    tolerancia: 0.2,
    /** Marcador bom encurta a janela até esta fração. */
    marcadorForte: 0.72,
    finta: 0.6,
  },
  /** A partida narrada. */
  jogo: {
    lances: 4.5,
    minimo: 2,
    maximo: 7,
    /** Menos lances, cada um vale mais: quanto pesa no Momento. */
    pesoLance: 1.35,
    /** Quanto o empenho muda o número de lances: poupando, um a cada 30 minutos; dando tudo, um a cada 10. */
    ritmo: { poupar: 0.41, normal: 1, tudo: 1.36 },
    gasto: { poupar: 0.18, normal: 0.3, tudo: 0.46 },
    /** Energia de cada lance seu. */
    gastoLance: 1.2,
    /** Chance por minuto de a narração começar uma jogada. */
    narra: 0.12,
    /** Atacar cansa mais e abre a defesa. */
    esforco: { recuado: 0.88, meio: 1, avancado: 1.12 },
    exposicao: { recuado: 0.78, meio: 1, avancado: 1.22 },
    /** Fração dos gols que saem sem você. */
    golsTime: 0.95,
    golsRival: 1.2,
    /** Torneio do meio do ano: dureza por tipo e a cada fase que passa, e quanto ela tira do time e dá ao rival. */
    dureza: { america: 2, clubes: 1.4, copa: 1.2 }, durezaFase: 0.07, durezaNossa: 0.35, durezaDeles: 0.3, durezaMarca: 6,
    /** Jogo de taça ou reta final brigando por algo: a mesma dureza, menor. */
    decisao: { reta: 0.25, quartas: 0.2, semi: 0.6, final: 1.1 },
    /** Marcação dobrada em você, de 0 a 1: quanto você sobra diante do rival, o peso do jogo e os gols que já fez nele. */
    cerco: { folga: 3, porOverall: 0.03, sobra: 0.5, decisivo: 0.25, importante: 0.1, porGol: 0.13, gols: 0.4,
      /** O que ela faz: menos lances, menos chutes, segundo homem na frente, goleiro mais atento. */
      lances: 0.18, chute: 0.35, passe: 0.45, segundo: 0.65, perto: 0.14, goleiro: 4 },
    /** Jogo ganho por 2 ou por 3: o time segura a bola e ela chega menos. */
    segura: [0.85, 0.6],
    /** Quanto o time sente o erro do craque. Gol feito perdido é o pior; bola difícil quase não conta. */
    abalo: { golFeito: 1, defendido: 0.4, drible: 0.6, passe: 0.5, lancamento: 0.15, falta: 0.12, impedido: 0.15, dura: 0.9, deles: 1.3, nosso: 0.45, contra: 0.8 },
    /** Força do Momento sobre gols dos dois lados e sobre os seus lances. */
    momentoNosso: 0.007,
    momentoDeles: 0.012,
    /** Fundo do poço: abaixo deste Momento o rival não cresce mais. */
    momentoPiso: -40,
    /** Quem abre dois ou mais de vantagem tira o pé, e cada gol a partir do quarto também sai mais difícil. */
    tiraOPe: 0.7,
    muitosGols: 0.82,
    /** Primeiras rodadas da carreira: o rival ainda não conhece você. */
    estreia: 0.72,
    estreiaJogos: 5,
    momentoLances: 0.0035,
    /** Chance de gol no contra-ataque depois de uma bola perdida. */
    contra: 0.13,
    /** Chance de gol do time depois que você ganha o meio-campo. */
    embalo: 0.12,
    /** Momento inicial em casa por ponto de torcida acima ou abaixo de 50. */
    torcida: 0.3,
  },
  fisica: {
    gravidade: 9.81,
    arrasto: 0.013,
    magnus: 0.0055,
    quique: 0.62,
    atritoQuique: 0.78,
    atritoGrama: 2.6,
    restTrave: 0.68,
    redeRigidez: 620,
    redeAmortecimento: 26,
  },
  /** Amistoso online. `lances` por tempo para cada lado; a tática soma o que você cria e o que cede. */
  amistoso: {
    atributo: 78, time: 72, rival: 74,
    lances: 2, maximo: 4, vantagem: 0.12, limpo: 0.4, aperto: 8,
    cria: { defesa: -0.5, meio: 0, ataque: 0.7 }, cede: { defesa: -0.5, meio: 0, ataque: 0.7 },
    /** Diferença de força aceita entre os dois times. */
    perto: 4,
    narra: 0.16,
    /** Segundos para jogar um lance e para escolher a tática. */
    jogar: 25, escolher: 30,
  },
  /** Pênaltis online. `goleiro`: nível de quem você defende; `atributo`: de quem bate, igual para os dois. Segundos para decidir. */
  duelo: { atributo: 80, goleiro: 70, impulso: 1.3, cantoX: 2.5, baixo: 0.5, alto: 1.8, mirar: 15, defender: 10 },
  goleiro: {
    reacao: [0.285, 0.2] as Par,
    erroLeitura: [0.62, 0.36] as Par,
    /** Quanto da curva ele enxerga na primeira leitura. */
    leEfeito: [0.45, 0.95] as Par,
    velMao: [5.9, 6.4] as Par,
    acelMao: [34, 46] as Par,
    alcance: [2.8, 2.95] as Par,
    velPasso: [2.1, 2.5] as Par,
    raioMao: 0.185,
    /** Até onde vai, para cada lado, quem ficou parado no meio (online). */
    plantado: 1.3,
    encaixaAte: [17, 23] as Par,
    frango: [0.05, 0.004] as Par,
    recuo: 1.1,
    /** Atraso extra na falta: a barreira tapa a visão. */
    visaoBarreira: 0.17,
  },
  defensor: {
    raio: 0.23,
    altura: 1.84,
    pulo: 0.42,
    velMarcador: 3.4,
    ventoMax: 1.2,
  },
  camera: {
    /** Visão de quem defende: atrás de quem bate, com o gol perto. */
    goleiro: { y: 3.6, z: 17.5, olhaY: 0, meiaLargura: 4.1 },
    /** Largura do gol ÷ largura da tela. */
    golLargura: 0.54,
    /** Alturas na tela: 0 embaixo, 1 no topo. */
    bolaAltura: 0.2,
    golAltura: 0.63,
    altura: 4.7,
    /** Visão aberta do passe. */
    passeRecuo: 12,
    passeAltura: 11,
    passeAbertura: 60,
  },
  impacto: {
    congelarGol: 0.08,
    tremor: 0.12,
    velReplay: 0.45,
  },
};

export type Tuning = typeof PADRAO;

/** Cópia viva: o painel de ajuste altera este objeto. */
export const T: Tuning = structuredClone(PADRAO);

/** Do craque para cima cada ponto vale mais que o anterior: 0 em `eliteDesde`, 1 no 100. */
export const elite = (atributo: number) => Math.max(0, Math.min(1, (atributo - T.chute.eliteDesde) / (100 - T.chute.eliteDesde))) ** 2;
/** Chute mais forte deste jogador, em metros por segundo. */
export const velocidadeForte = (forca: number) => porAtributo(T.chute.velForte, forca) + T.chute.eliteForca * elite(forca);
/** Interpola um par pelo atributo (20 a 95), sem sair muito da faixa. */
export function porAtributo(par: Par, atributo: number): number {
  const k = Math.min(1.05, Math.max(-0.25, (atributo - 20) / 75));
  return par[0] + (par[1] - par[0]) * k;
}

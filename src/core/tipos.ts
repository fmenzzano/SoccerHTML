export interface Atributos {
  finalizacao: number;
  forca: number;
  efeito: number;
  mentalidade: number;
  passe?: number;
  drible?: number;
  velocidade?: number;
  /** Drible sem o cansaço: diz quais dribles você sabe. */
  repertorio?: number;
  /** Pé bom: o efeito de fora do pé (trivela) sai mais fraco. */
  pe?: 'direito' | 'esquerdo';
}

export type TipoCenario = 'parada' | 'rolando' | 'falta' | 'rebote' | 'penalti' | 'passe' | 'lancamento' | 'drible';
export type Contato = 'perfeito' | 'bom' | 'ruim';

export interface Defensor {
  tipo: 'barreira' | 'marcador' | 'zaga';
  x: number; z: number;
  altura: number;
  /** Momento do pulo após o chute, em segundos. */
  pulo: number;
}

export interface Companheiro { x: number; z: number; vx: number; vz: number; numero: number; /** O capitão mandou correr. */ corre?: boolean }

export interface Situacao {
  tipo: TipoCenario;
  seed: number;
  bola: { x: number; z: number; vx: number; vz: number };
  goleiro: { nivel: number; x: number; z: number };
  defensores: Defensor[];
  /** Aceleração lateral, m/s². */
  vento: number;
  temAnel: boolean;
  /** Passe e lançamento: quem pode receber. */
  companheiros?: Companheiro[];
  /** Capitão pode mandar um companheiro correr antes do passe. */
  capitao?: boolean;
  /** Lance de meio-campo: acaba no passe ou no drible, e o time segue o ataque. */
  meio?: boolean;
  /** Quem recebe devolve na frente, e o chute é seu. */
  tabela?: boolean;
  /** Escanteio: na cobrança não existe impedimento, e a câmera olha da bandeirinha. */
  escanteio?: boolean;
  /** Nível de quem recebe e finaliza. Sem ele, a sobra é só sua ou de ninguém. */
  nivelTime?: number;
  /** Pênalti: canto que o goleiro escolheu. */
  palpite?: { x: number; y: number; /** Online: quem escolheu o canto salta com tudo. */ impulso?: number; /** Online: ficou no meio de propósito. */ plantado?: boolean };
  /** Drible: para onde o marcador dá o bote, e quando (tempo real). */
  bote?: { lado: 1 | -1; quando: number };
  /** Fila de marcadores: de quem é a vez em `defensores`, e quantos são. */
  fila?: { vez: number; total: number };
}

export interface Comando {
  /** Alvo no plano do gol, em metros. */
  alvoX: number; alvoY: number;
  forca: number;
  efeito: number;
  contato: Contato;
  /** Diferença do momento ideal, em segundos. Negativo: cedo. */
  atrasoContato: number;
  cavadinha: boolean;
  /** Tempo de jogo passado desde que a câmera lenta começou. */
  tempoJogo: number;
  /** Falta: curva da arrastadinha durante o voo, em ordem de tempo. */
  /** Rotação para a frente, só na falta: a bola cai depois da barreira. */ mergulho?: number; puxoes?: { t: number; u: number }[];
}

export type Desfecho = 'gol' | 'encaixe' | 'espalmada' | 'trave' | 'fora' | 'bloqueio' | 'desarme' | 'interceptado' | 'impedido' | 'recebido';

export type TipoEvento = 'trave' | 'rede' | 'encaixe' | 'espalmada' | 'frango' | 'corpo' | 'bloqueio' | 'quique' | 'gol' | 'fora';
export interface Evento { t: number; tipo: TipoEvento; x: number; y: number; z: number; forca: number }

export type Destaque = 'angulo' | 'cobertura' | 'falta' | 'curva' | 'bomba' | 'trave' | 'rebote' | 'frango';

export interface Resultado {
  desfecho: Desfecho;
  gol: boolean;
  destaques: Destaque[];
  causa: string;
  /** Onde a bola cruzou a linha de fundo, se cruzou. */
  chegada: { x: number; y: number } | null;
  velocidadeKmh: number;
  comando: Comando;
  /** Sobra para um segundo chute. */
  rebote: { x: number; z: number; goleiroX: number; goleiroZ: number } | null;
  duracao: number;
  /** Passe certo: o lance do companheiro, já com o chute dele decidido. */
  continua?: { sit: Situacao; atr: Atributos; comando: Comando } | null;
  /** Tabela certa: o chute que vem depois. */
  devolve?: Situacao | null;
}

/** O que conta para a partida em um lance, na ordem em que aconteceu. */
export type NomeDrible = 'corte' | 'pedalada' | 'caneta' | 'carretilha' | 'elastico' | 'carretilha2' | 'roleta' | 'chapeu';
export type Etapa =
  | { tipo: 'chute'; gol: boolean; destaques: Destaque[]; quase: boolean }
  | { tipo: 'passe'; ok: boolean; impedido?: boolean }
  | { tipo: 'drible'; ok: boolean; qual?: NomeDrible }
  | { tipo: 'companheiro'; gol: boolean }
  /** O goleiro soltou e um companheiro chegou antes de você. */
  | { tipo: 'sobra'; gol: boolean };

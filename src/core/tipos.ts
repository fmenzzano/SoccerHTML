export interface Atributos {
  finalizacao: number;
  forca: number;
  efeito: number;
  mentalidade: number;
}

export type TipoCenario = 'parada' | 'rolando' | 'falta' | 'rebote';
export type Contato = 'perfeito' | 'bom' | 'ruim';

export interface Defensor {
  tipo: 'barreira' | 'marcador';
  x: number; z: number;
  altura: number;
  /** Momento do pulo após o chute, em segundos. */
  pulo: number;
}

export interface Situacao {
  tipo: TipoCenario;
  seed: number;
  bola: { x: number; z: number; vx: number; vz: number };
  goleiro: { nivel: number; x: number; z: number };
  defensores: Defensor[];
  /** Aceleração lateral, m/s². */
  vento: number;
  temAnel: boolean;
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
}

export type Desfecho = 'gol' | 'encaixe' | 'espalmada' | 'trave' | 'fora' | 'bloqueio' | 'desarme';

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
}

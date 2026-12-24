/** Esqueleto do atleta novo, em metros: frente é -z, direita do atleta é +x, chão em y = 0. */
export const OSSOS = ['quadril', 'espinha', 'peito', 'pescoco', 'cabeca', 'claviculaE', 'bracoE', 'anteE', 'maoE', 'claviculaD', 'bracoD', 'anteD', 'maoD', 'coxaE', 'canelaE', 'peE', 'coxaD', 'canelaD', 'peD'] as const;
export type Osso = (typeof OSSOS)[number];
export const PAI: readonly number[] = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17];
type P3 = readonly [number, number, number];
const lado = (s: number): P3[] => [[s * 0.045, 1.425, 0.012], [s * 0.188, 1.415, 0.014], [s * 0.353, 1.205, 0.022], [s * 0.5, 1.012, -0.012]];
const perna = (s: number): P3[] => [[s * 0.092, 0.925, 0], [s * 0.108, 0.5, -0.008], [s * 0.114, 0.088, 0.018]];
export const CENTRO_CABECA = [0, 1.672, -0.008] as const;
/** Cabeça em relação ao molde, para o corpo ter proporção de adulto. */
export const ESCALA_CABECA = 0.84;
/** Onde cada osso começa na pose de descanso (braços abertos para baixo). */
export const DESCANSO: readonly P3[] = [[0, 0.95, 0], [0, 1.07, 0.004], [0, 1.23, 0.012], [0, 1.475, 0.014], [0, 1.565, 0], ...lado(-1), ...lado(1), ...perna(-1), ...perna(1)];
/** Osso do outro lado, para espelhar o movimento. */
export const ESPELHO: readonly number[] = [0, 1, 2, 3, 4, 9, 10, 11, 12, 5, 6, 7, 8, 16, 17, 18, 13, 14, 15];

export const PARTES = ['pele', 'cabeca', 'mao', 'camisa', 'camisaDentro', 'gola', 'calcao', 'meia', 'chuteira', 'sola'] as const;
export type ParteCorpo = (typeof PARTES)[number];
export interface Clipe { nome: string; fps: number; quadros: number; /** Metros por ciclo (corrida). */ passada: number; /** Quadro do contato com a bola. */ contato: number }
/** Cabeçalho do arquivo gerado por `scripts/atleta.ts`. */
export interface Cabecalho { niveis: { partes: { nome: ParteCorpo; v0: number; v: number; i0: number; i: number }[]; v: number; i: number }[]; clipes: Clipe[] }

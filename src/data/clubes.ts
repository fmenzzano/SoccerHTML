/**
 * Clubes do Campeonato Brasileiro de 2027. Só nome, cidade e cores: os escudos são desenhos nossos. Os jogadores estão em `elencos.ts`.
 * Trocar todos os nomes é mexer só neste arquivo; as regras usam a sigla.
 */
import { estrangeiro } from './mundo';

export type Arte = 'listras' | 'cintos' | 'faixa' | 'peito' | 'metade' | 'liso';
export interface ClubeBase { id: string; nome: string; sigla: string; cidade: string; c1: string; c2: string; arte: Arte; forca: number }
type L = [string, string, string, string, string, Arte, number];
const S: Record<'A' | 'B' | 'C', L[]> = {
  A: [
    ['Flamengo', 'FLA', 'Rio de Janeiro', '#c8102e', '#14110f', 'cintos', 86],
    ['Palmeiras', 'PAL', 'São Paulo', '#0a6b3d', '#ffffff', 'liso', 85],
    ['Cruzeiro', 'CRU', 'Belo Horizonte', '#1546a8', '#ffffff', 'liso', 82],
    ['Fluminense', 'FLU', 'Rio de Janeiro', '#7d1735', '#0b6b45', 'listras', 79],
    ['Bahia', 'BAH', 'Salvador', '#1a56c4', '#e02a2a', 'peito', 78],
    ['Grêmio', 'GRE', 'Porto Alegre', '#2a8fd4', '#14181f', 'listras', 77],
    ['Atlético-MG', 'CAM', 'Belo Horizonte', '#17171b', '#f4f4f4', 'listras', 77],
    ['São Paulo', 'SAO', 'São Paulo', '#f4f4f4', '#d11f2d', 'peito', 77],
    ['Corinthians', 'COR', 'São Paulo', '#f2f2f2', '#17171b', 'liso', 77],
    ['Athletico-PR', 'CAP', 'Curitiba', '#c4162a', '#17171b', 'faixa', 76],
    ['Santos', 'SAN', 'Santos', '#fafafa', '#26262c', 'listras', 75],
    ['Vasco', 'VAS', 'Rio de Janeiro', '#17171b', '#f4f4f4', 'faixa', 75],
    ['Bragantino', 'RBB', 'Bragança Paulista', '#f4f4f4', '#c2143a', 'cintos', 74],
    ['Mirassol', 'MIR', 'Mirassol', '#f5cf1b', '#0c6b3c', 'liso', 72],
    ['Fortaleza', 'FOR', 'Fortaleza', '#1f4fb5', '#d8232f', 'cintos', 72],
    ['Vitória', 'VIT', 'Salvador', '#d3182b', '#17171b', 'cintos', 69],
    ['Coritiba', 'CFC', 'Curitiba', '#f4f4f4', '#0d6b43', 'peito', 69],
    ['Juventude', 'JUV', 'Caxias do Sul', '#11804a', '#f4f4f4', 'listras', 67],
    ['Novorizontino', 'NOV', 'Novo Horizonte', '#f2b91d', '#17171b', 'listras', 66],
    ['Vila Nova', 'VIL', 'Goiânia', '#d41f2c', '#ffffff', 'liso', 65],
  ],
  B: [
    ['Internacional', 'INT', 'Porto Alegre', '#cf1426', '#ffffff', 'liso', 68],
    ['Botafogo', 'BOT', 'Rio de Janeiro', '#1b1b20', '#f4f4f4', 'listras', 68],
    ['Sport', 'SPT', 'Recife', '#c9142a', '#17171b', 'cintos', 62],
    ['Ceará', 'CEA', 'Fortaleza', '#17171b', '#f4f4f4', 'listras', 62],
    ['Goiás', 'GOI', 'Goiânia', '#0c7a45', '#ffffff', 'liso', 60],
    ['Remo', 'REM', 'Belém', '#14285c', '#ffffff', 'liso', 59],
    ['Chapecoense', 'CHA', 'Chapecó', '#138a4b', '#ffffff', 'peito', 59],
    ['Atlético-GO', 'ACG', 'Goiânia', '#c8182c', '#17171b', 'listras', 59],
    ['Criciúma', 'CRI', 'Criciúma', '#f4c81e', '#17171b', 'faixa', 58],
    ['Cuiabá', 'CUI', 'Cuiabá', '#0f7a48', '#f3c622', 'metade', 56],
    ['Náutico', 'NAU', 'Recife', '#d11c2e', '#ffffff', 'listras', 55],
    ['CRB', 'CRB', 'Maceió', '#d4202e', '#ffffff', 'peito', 54],
    ['Santa Cruz', 'STA', 'Recife', '#17171b', '#d6202e', 'cintos', 54],
    ['Operário-PR', 'OPE', 'Ponta Grossa', '#1b1b20', '#ffffff', 'metade', 53],
    ['Athletic', 'ATH', 'São João del-Rei', '#f4f4f4', '#1b1b20', 'faixa', 52],
    ['São Bernardo', 'SBE', 'São Bernardo do Campo', '#f2c21d', '#17171b', 'peito', 51],
    ['Botafogo-SP', 'BSP', 'Ribeirão Preto', '#d2202e', '#f4f4f4', 'faixa', 50],
    ['Maringá', 'MGA', 'Maringá', '#1b1b20', '#e8364a', 'metade', 49],
    ['Ferroviária', 'FER', 'Araraquara', '#74182f', '#ffffff', 'liso', 47],
    ['Inter de Limeira', 'ILI', 'Limeira', '#f4f4f4', '#17171b', 'metade', 46],
  ],
  C: [
    ['Ponte Preta', 'PON', 'Campinas', '#f4f4f4', '#17171b', 'faixa', 50],
    ['Avaí', 'AVA', 'Florianópolis', '#1c6fc4', '#ffffff', 'listras', 50],
    ['América-MG', 'AME', 'Belo Horizonte', '#11754a', '#17171b', 'listras', 50],
    ['Paysandu', 'PAY', 'Belém', '#5db4ea', '#ffffff', 'listras', 49],
    ['Guarani', 'GUA', 'Campinas', '#0b7a47', '#ffffff', 'peito', 48],
    ['Londrina', 'LON', 'Londrina', '#4aa6e0', '#ffffff', 'metade', 47],
    ['Volta Redonda', 'VRE', 'Volta Redonda', '#f6cd1f', '#17171b', 'metade', 46],
    ['Figueirense', 'FIG', 'Florianópolis', '#17171b', '#f4f4f4', 'metade', 46],
    ['Botafogo-PB', 'BPB', 'João Pessoa', '#1b1b20', '#d6202e', 'faixa', 45],
    ['Ituano', 'ITU', 'Itu', '#c81e30', '#17171b', 'metade', 45],
    ['Caxias', 'CAX', 'Caxias do Sul', '#7a1a33', '#5aaee6', 'metade', 44],
    ['Brusque', 'BRU', 'Brusque', '#f3c61e', '#1d6b3a', 'faixa', 44],
    ['ABC', 'ABC', 'Natal', '#fafafa', '#1b1b20', 'peito', 43],
    ['Amazonas', 'AMA', 'Manaus', '#f0b41a', '#1b1b20', 'liso', 43],
    ['Ypiranga-RS', 'YPI', 'Erechim', '#1a8a4c', '#f3c61e', 'faixa', 43],
    ['Floresta', 'FLO', 'Fortaleza', '#0f8a4a', '#ffffff', 'faixa', 41],
    ['Maranhão', 'MAR', 'São Luís', '#d3242f', '#1b1b20', 'peito', 41],
    ['Anápolis', 'ANA', 'Anápolis', '#d8272f', '#1d4aa8', 'faixa', 41],
    ['Barra', 'BAR', 'Balneário Camboriú', '#1d50b0', '#f3c61e', 'faixa', 40],
    ['ASA', 'ASA', 'Arapiraca', '#1b1b20', '#ffffff', 'cintos', 40],
    ['Uberlândia', 'UBE', 'Uberlândia', '#0f7d49', '#ffffff', 'metade', 40],
    ['Gama', 'GAM', 'Gama', '#137a45', '#ffffff', 'listras', 40],
    ['Nacional-AM', 'NAC', 'Manaus', '#1c4fae', '#ffffff', 'metade', 38],
    ['Goiatuba', 'GOT', 'Goiatuba', '#1f5fc0', '#ffffff', 'faixa', 37],
  ],
};
export const CLUBES: ClubeBase[] = (['A', 'B', 'C'] as const).flatMap((d) => S[d].map(([nome, sigla, cidade, c1, c2, arte, forca]) => ({ id: sigla, nome, sigla, cidade, c1, c2, arte, forca })));
export const DIVISAO_INICIAL: Record<string, 'A' | 'B' | 'C'> = Object.fromEntries((['A', 'B', 'C'] as const).flatMap((d) => S[d].map((l) => [l[1], d])));
const POR_ID = new Map(CLUBES.map((c) => [c.id, c]));
export const clubeBase = (id: string): ClubeBase => POR_ID.get(id) ?? estrangeiro(id)!;

const NO_FEMININO = new Set(['Chapecoense', 'Ferroviária', 'Ponte Preta', 'Inter de Limeira', 'Universidad de Chile', 'Inter de Milão', 'Juventus', 'Roma', 'Lazio', 'Fiorentina', 'Atalanta', 'Udinese', 'Sampdoria', 'Cremonese', 'Carrarese', 'Juve Stabia', 'Virtus Entella', 'Real Sociedad', 'Académica', 'União de Leiria',
  'Argentina', 'Colômbia', 'Venezuela', 'Bolívia', 'Espanha', 'França', 'Inglaterra', 'Alemanha', 'Holanda', 'Itália', 'Bélgica', 'Noruega', 'Croácia', 'Suíça', 'Turquia', 'Dinamarca', 'Áustria', 'Suécia', 'Sérvia', 'Polônia', 'Ucrânia', 'Escócia', 'Tchéquia', 'Bósnia',
  'Nigéria', 'Costa do Marfim', 'Argélia', 'RD Congo', 'Tunísia', 'África do Sul', 'Coreia do Sul', 'Austrália', 'Arábia Saudita', 'Jordânia', 'Costa Rica', 'Jamaica', 'Nova Zelândia']);
/** Países que se dizem sem artigo. */
const SEM_ARTIGO = new Set(['Portugal', 'Cabo Verde', 'Curaçao', 'Honduras', 'Estados Unidos']);
export const artigo = (nome: string): 'o' | 'a' => (NO_FEMININO.has(nome) ? 'a' : 'o');
/** "o Flamengo", "a Argentina", "Portugal". */
export const comArtigo = (nome: string): string => (SEM_ARTIGO.has(nome) ? nome : `${artigo(nome)} ${nome}`);
export const deQuem = (nome: string): string => (SEM_ARTIGO.has(nome) ? `de ${nome}` : `d${artigo(nome)} ${nome}`);

/** Clubes inventados das primeiras versões e o clube real que herda a carreira. */
export const HERDEIRO: Record<string, string> = {
  BAN: 'PAL', GUA: 'FLA', SER: 'CRU', PAM: 'GRE', FAR: 'BAH', ARA: 'CFC', JAN: 'FOR', CAP: 'VIT', PLA: 'VIL', CAF: 'SAN',
  RMA: 'REM', CER: 'GOI', ILH: 'CRI', MOG: 'BSP', MAN: 'CRB', VAL: 'ATH', LOC: 'FER', VIA: 'OPE', TAB: 'ILI', UNO: 'SBE',
  PAN: 'GOT', BOT: 'AMA', SDU: 'CAX', DUN: 'MAR', RPA: 'GUA', CAI: 'LON', ALG: 'BPB', GAR: 'UBE', LAG: 'ASA', FRO: 'YPI',
};

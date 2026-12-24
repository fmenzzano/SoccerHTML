/** Clubes inventados em cidades reais. Desenho do escudo: listras, faixa, metade ou liso. */
export interface ClubeBase { id: string; nome: string; sigla: string; cidade: string; c1: string; c2: string; arte: 'listras' | 'faixa' | 'metade' | 'liso'; forca: number }
type L = [string, string, string, string, string, ClubeBase['arte'], number];
const S: Record<'A' | 'B' | 'C', L[]> = {
  A: [
    ['Bandeirante Imperial', 'BAN', 'São Paulo', '#b3202a', '#ffffff', 'faixa', 84],
    ['Guanabara Real', 'GUA', 'Rio de Janeiro', '#0f2f7a', '#7cc7ef', 'metade', 83],
    ['Serra Alta', 'SER', 'Belo Horizonte', '#101014', '#f2f2f2', 'listras', 80],
    ['Pampa Gaúcho', 'PAM', 'Porto Alegre', '#1263b0', '#101014', 'listras', 78],
    ['Farol da Barra', 'FAR', 'Salvador', '#1d4fc4', '#e02a2a', 'faixa', 74],
    ['Araucária', 'ARA', 'Curitiba', '#0a6b3d', '#ffffff', 'liso', 73],
    ['Jangadeiro', 'JAN', 'Fortaleza', '#e8482a', '#ffc91f', 'metade', 71],
    ['Capibaribe', 'CAP', 'Recife', '#c81f3f', '#101014', 'listras', 69],
    ['Planalto Central', 'PLA', 'Brasília', '#f2c21a', '#0a5a36', 'faixa', 67],
    ['Porto do Café', 'CAF', 'Santos', '#5a3420', '#f3e3c2', 'liso', 65],
  ],
  B: [
    ['Rio-Mar', 'RMA', 'Belém', '#0b5d57', '#f4ead2', 'metade', 63],
    ['Cerrado Vivo', 'CER', 'Goiânia', '#0c7a45', '#ffc91f', 'metade', 61],
    ['Ilha Azul', 'ILH', 'Florianópolis', '#1f7fd1', '#ffffff', 'listras', 59],
    ['Mogiana', 'MOG', 'Campinas', '#0e4d2f', '#ffffff', 'metade', 57],
    ['Mandacaru', 'MAN', 'Natal', '#d43a2a', '#ffffff', 'liso', 55],
    ['Vale do Aço', 'VAL', 'Ipatinga', '#4a5560', '#ffb020', 'faixa', 53],
    ['Locomotiva', 'LOC', 'Araraquara', '#7a1f38', '#f4ead2', 'listras', 50],
    ['Viaduto', 'VIA', 'Rio de Janeiro', '#ffc91f', '#123c8c', 'metade', 48],
    ['Tabatinga', 'TAB', 'Taubaté', '#2563c9', '#f4f4f4', 'faixa', 47],
    ['União Operária', 'UNO', 'Sorocaba', '#d9261c', '#101014', 'metade', 46],
  ],
  C: [
    ['Pantaneiro', 'PAN', 'Cuiabá', '#0d8a6a', '#ffd23f', 'faixa', 49],
    ['Boto Rosa', 'BOT', 'Manaus', '#e0508a', '#1b2a4a', 'metade', 47],
    ['Serrano da Uva', 'SDU', 'Caxias do Sul', '#5b2a86', '#ffffff', 'listras', 45],
    ['Dunas', 'DUN', 'São Luís', '#f0a020', '#ffffff', 'liso', 44],
    ['Rio Pardo', 'RPA', 'Ribeirão Preto', '#8a2be2', '#ffc91f', 'faixa', 43],
    ['Caiçara', 'CAI', 'Paranaguá', '#0f9bb0', '#ffffff', 'metade', 41],
    ['Algodão', 'ALG', 'Campina Grande', '#f5f5f0', '#a01f2b', 'faixa', 40],
    ['Garimpo', 'GAR', 'Ouro Preto', '#c9971c', '#101014', 'listras', 39],
    ['Laguna', 'LAG', 'Maceió', '#1a9e6f', '#ffffff', 'listras', 37],
    ['Fronteira Oeste', 'FRO', 'Uruguaiana', '#20304f', '#e8482a', 'faixa', 36],
  ],
};
export const CLUBES: ClubeBase[] = (['A', 'B', 'C'] as const).flatMap((d) => S[d].map(([nome, sigla, cidade, c1, c2, arte, forca]) => ({ id: sigla, nome, sigla, cidade, c1, c2, arte, forca })));
export const DIVISAO_INICIAL: Record<string, 'A' | 'B' | 'C'> = Object.fromEntries((['A', 'B', 'C'] as const).flatMap((d) => S[d].map((l) => [l[1], d])));
export const clubeBase = (id: string): ClubeBase => CLUBES.find((c) => c.id === id)!;

export const APELIDOS = ['Juninho', 'Tião', 'Caíque', 'Wellington', 'Dudu', 'Renan', 'Marquinhos', 'Baiano', 'Éder', 'Kauã', 'Luan', 'Thales', 'Gérson', 'Nenê', 'Paulinho', 'Everton', 'Biro', 'Rominho', 'Jefferson', 'Alê', 'Cacá', 'Maicon', 'Davi', 'Zé Carlos', 'Índio', 'Betinho', 'Neto', 'Ramon', 'Vítor', 'Lucão'];

/** Clubes de fora do Brasil. Como nos brasileiros: nome, cidade e cores; os escudos são desenhos nossos. */
import type { Arte, ClubeBase } from './clubes';
import { SELECOES } from './selecoes';
import { CLUBES_EUROPA, OUTROS_CHAMPIONS } from './europa';

export interface Estrangeiro extends ClubeBase { pais: string }
type L = [string, string, string, string, string, string, Arte, number];
const criar = (l: L[]): Estrangeiro[] => l.map(([nome, sigla, cidade, pais, c1, c2, arte, forca]) => ({ id: `x${sigla}`, nome, sigla, cidade, pais, c1, c2, arte, forca }));

/** Os outros 24 da Libertadores: os já garantidos nos grupos de 2027 e dois que estavam na fase preliminar. */
export const AMERICA = criar([
  ['River Plate', 'RIV', 'Buenos Aires', 'Argentina', '#f6f6f6', '#d3172e', 'faixa', 80],
  ['Boca Juniors', 'BOC', 'Buenos Aires', 'Argentina', '#123a8c', '#f4c21b', 'peito', 80],
  ['Rosario Central', 'ROC', 'Rosario', 'Argentina', '#1b3f94', '#f6cf1e', 'listras', 73],
  ['Argentinos Juniors', 'ARJ', 'Buenos Aires', 'Argentina', '#d11f2d', '#ffffff', 'faixa', 72],
  ['Platense', 'PLT', 'Vicente López', 'Argentina', '#f4f4f4', '#6a3a1e', 'peito', 70],
  ['Belgrano', 'BEL', 'Córdoba', 'Argentina', '#6bb6e8', '#17171b', 'liso', 70],
  ['Peñarol', 'PEN', 'Montevidéu', 'Uruguai', '#f5c81c', '#17171b', 'listras', 73],
  ['Liverpool', 'LVU', 'Montevidéu', 'Uruguai', '#17171b', '#1f5fc0', 'listras', 64],
  ['Olimpia', 'OLI', 'Assunção', 'Paraguai', '#f6f6f6', '#17171b', 'peito', 71],
  ['Nacional', 'NAP', 'Assunção', 'Paraguai', '#f4f4f4', '#d3172e', 'metade', 62],
  ['Libertad', 'LIB', 'Assunção', 'Paraguai', '#17171b', '#f4f4f4', 'cintos', 68],
  ['Colo-Colo', 'COL', 'Santiago', 'Chile', '#f6f6f6', '#17171b', 'cintos', 70],
  ['Universidad de Chile', 'UCH', 'Santiago', 'Chile', '#143a94', '#d3202e', 'liso', 70],
  ['Junior', 'JNR', 'Barranquilla', 'Colômbia', '#d11f2d', '#f4f4f4', 'listras', 68],
  ['Santa Fe', 'SFE', 'Bogotá', 'Colômbia', '#c8142a', '#ffffff', 'peito', 67],
  ['Atlético Nacional', 'ATN', 'Medellín', 'Colômbia', '#0f8a4a', '#ffffff', 'listras', 72],
  ['Independiente del Valle', 'IDV', 'Sangolquí', 'Equador', '#17171b', '#2a6fd4', 'listras', 72],
  ['Macará', 'MAC', 'Ambato', 'Equador', '#5aaee6', '#ffffff', 'metade', 60],
  ['Alianza Lima', 'ALI', 'Lima', 'Peru', '#14285c', '#ffffff', 'listras', 65],
  ['Universitario', 'UNI', 'Lima', 'Peru', '#efe3bf', '#a3182c', 'liso', 66],
  ['Bolívar', 'BLV', 'La Paz', 'Bolívia', '#62b7e8', '#ffffff', 'peito', 66],
  ['Always Ready', 'AWR', 'El Alto', 'Bolívia', '#f4f4f4', '#d3202e', 'faixa', 60],
  ['Carabobo', 'CBB', 'Valencia', 'Venezuela', '#7a1a33', '#f4f4f4', 'metade', 57],
  ['Metropolitanos', 'MTP', 'Caracas', 'Venezuela', '#6a3fa0', '#f2b91d', 'faixa', 54],
]);
/** Campeões de outros continentes, na semifinal do Mundial. */
export const RESTO = criar([
  ['Toluca', 'TOL', 'Toluca', 'México', '#c4162a', '#ffffff', 'peito', 74],
  ['Mamelodi Sundowns', 'SUN', 'Pretória', 'África do Sul', '#f5d020', '#1a56c4', 'peito', 73],
  ['Al-Ahli', 'AHL', 'Jidá', 'Arábia Saudita', '#0f7a48', '#ffffff', 'liso', 77],
  ['Auckland FC', 'AUC', 'Auckland', 'Nova Zelândia', '#1f6fd0', '#17171b', 'metade', 60],
]);
/** Não disputam nada contra você: entram no ranking por causa de quem joga lá. */
export const ASTROS = criar([
  ['Inter Miami', 'MIA', 'Miami', 'Estados Unidos', '#f4a6c0', '#17171b', 'liso', 76],
  ['Al-Nassr', 'NSR', 'Riade', 'Arábia Saudita', '#f5cf1b', '#1c4fae', 'liso', 77],
  ['Al-Hilal', 'HIL', 'Riade', 'Arábia Saudita', '#1c3fa8', '#ffffff', 'liso', 79],
  ['Al-Ittihad', 'ITT', 'Jidá', 'Arábia Saudita', '#f2c21d', '#17171b', 'listras', 76],
  ['Los Angeles FC', 'LAF', 'Los Angeles', 'Estados Unidos', '#17171b', '#c9a227', 'liso', 73],
  ['Ajax', 'AJA', 'Amsterdã', 'Holanda', '#f6f6f6', '#d3172e', 'peito', 77],
  ['Celtic', 'CEL', 'Glasgow', 'Escócia', '#f6f6f6', '#0f8a4a', 'cintos', 74],
  ['Beşiktaş', 'BSK', 'Istambul', 'Turquia', '#f4f4f4', '#17171b', 'listras', 77],
]);
export const ESTRANGEIROS: readonly Estrangeiro[] = [...AMERICA, ...RESTO, ...ASTROS, ...Object.values(CLUBES_EUROPA).flat(), ...OUTROS_CHAMPIONS];
/** Códigos que os saves de antes da Etapa 5 podem ter na final do Mundial. */
const ANTIGOS: Record<string, string> = { xPSG: 'FRA.PSG', xRMA: 'ESP.RMA', xFCB: 'ESP.BAR', xMCI: 'ING.MCI', xARS: 'ING.ARS', xBAY: 'ALE.BAY', xIMI: 'ITA.INT' };
const POR_ID = new Map<string, Estrangeiro>([...ESTRANGEIROS, ...SELECOES].map((c) => [c.id, c]));
export const estrangeiro = (id: string) => POR_ID.get(ANTIGOS[id] ?? id);

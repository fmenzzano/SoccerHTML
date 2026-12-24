/**
 * Medidas oficiais, em metros. Origem no centro do gol, na linha de fundo.
 * x cresce para a direita de quem ataca, y para cima, z para dentro do campo.
 */
export const CAMPO = {
  golLargura: 7.32,
  golAltura: 2.44,
  meiaLargura: 3.66,
  raioTrave: 0.06,
  redeFundoBase: 2.0,
  redeFundoTopo: 0.9,
  largura: 68,
  comprimento: 105,
  areaLargura: 40.32,
  areaProf: 16.5,
  pequenaLargura: 18.32,
  pequenaProf: 5.5,
  penalti: 11,
  distBarreira: 9.15,
} as const;

export const RAIO_BOLA = 0.11;
export const MASSA_BOLA = 0.43;
export const DT = 1 / 120;

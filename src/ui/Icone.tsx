const D: Record<string, string> = {
  som: 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12',
  mudo: 'M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5',
  luva: 'M7 21v-7L4.500 10.500a1.500 1.500 0 0 1 2.500-1.500L8.500 11V5a1.300 1.300 0 0 1 2.600 0V3.800a1.300 1.300 0 0 1 2.600 0V5a1.300 1.300 0 0 1 2.600 0v2a1.300 1.300 0 0 1 2.600 0v7l-2 3.500V21zM7 18h9.500',
  casa: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',
  ajuste: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',
  x: 'M6 6l12 12M18 6L6 18',
  bola: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8.5l3.6 2.6-1.4 4.2H9.8l-1.4-4.2zM12 3v5.5M20.5 9.5l-4.9 1.6M17.5 19l-3.3-3.7M6.5 19l3.3-3.7M3.5 9.5l4.9 1.6',
  coracao: 'M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 11.5 19 15 12 20z',
  taca: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 20h8',
  seta: 'M3 12h17M14 6l6 6-6 6',
  parada: 'M3 20h18M12 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 3v3M5 5l2 2M19 5l-2 2',
  rolando: 'M2 20h20M15 8a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9h6M4 13h3M3 5h9',
  subir: 'M4 20V14M10 20V10M16 20V5M12 8l4-4 4 4',
  tabela: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14',
  chuteira: 'M3 7l5 3 4-3 1 4c2 2 7 1 8 5v2H3zM6 18v2M11 18v2M17 18v2',
  nuvem: 'M7 18h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z',
  apito: 'M3 9h10l7-3v5l-3 1a5.5 5.5 0 1 1-10.5-1H3zM11.5 13.5v.01M9 3v3M13 3l-1 3',
  estrela: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z',
  mais: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  fogo: 'M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1.5 1 2 1.5 2C11 9 10.5 6 12 3z',
  cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  agenda: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4M8.5 15l2.5 2.5 4.5-4.5',
  carro: 'M3 16v-4l3-1 2-4h7l3 4 3 1v4zM7 16v2.500M17 16v2.500M6 11h12',
  raio: 'M13 3L5 13.5h6L10 21l8-11h-6z',
  pessoas: 'M9 5a3.200 3.200 0 1 0 0 6.400A3.200 3.200 0 0 0 9 5zM3 20c0-4 2.500-5.500 6-5.500s6 1.500 6 5.500M16 5.200a3 3 0 0 1 0 6M18 14.800c2 .7 3 2.300 3 5.200',
  garrafa: 'M10 3h4v3l2 3v12H8V9l2-3zM8 13h8',
  cruz: 'M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z',
  loja: 'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2',
  pessoa: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 3.5-7 8-7s8 2 8 7',
  falta: 'M3 21V9M8 21V9M13 21V9M3 6.5v0M8 6.5v0M13 6.5v0M17 21c5-6 5-12-1-17M16 4l5 0M16 4l1 5',
};
export function Icone({ nome }: { nome: string }) {
  return <svg className="icone" viewBox="0 0 24 24" aria-hidden="true"><path d={D[nome]} fill={nome.endsWith('Cheia') ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function Continuar({ texto, aoTocar }: { texto: string; aoTocar: () => void }) {
  return <button className="principal" onClick={aoTocar}>{texto}</button>;
}

/** O que merece uma bolinha: algo novo que você pode fazer agora. Some quando você vê, ou quando resolve. */
import { CHUTEIRAS } from '../data/chuteiras';
import { CARROS, CASAS } from '../data/vida';
import { ATRIBUTOS, custoPonto, janelaAberta, meuClube, contratam, type Carreira } from './carreira';
import { DRIBLES, melhorDrible } from './drible';
import { faltaAbrir } from './abertura';
import { interesse } from './jornada';
import { artilharia, melhores } from './premios';

export type AbaAviso = 'treinos' | 'jornada' | 'tabela' | 'loja';
export interface Aviso { id: string; aba: AbaAviso; secao?: string; titulo: string; texto: string; /** O que já foi visto; vazio fica até você resolver. */ marca: string }

/** O mais caro que cabe no bolso e é melhor do que tudo o que você já tem. */
function subiu(precos: readonly number[], meus: readonly number[], dinheiro: number): number {
  const teto = Math.max(0, ...meus.map((n) => precos[n] ?? 0));
  return Math.max(0, ...precos.filter((p) => p > teto && p <= dinheiro));
}

export function avisos(c: Carreira): Aviso[] {
  const l: Aviso[] = [], por = (id: string, aba: AbaAviso, secao: string | undefined, titulo: string, texto: string, marca = '') => l.push({ id, aba, ...(secao ? { secao } : {}), titulo, texto, marca });
  if (c.propostas.length) por('proposta', 'jornada', undefined, c.propostas.length === 1 ? 'Chegou proposta' : `${c.propostas.length} propostas`, 'Ver quem quer você');
  if (c.ano > 1 && c.metas) por('metas', 'jornada', 'passos', 'Metas da diretoria', 'Ver o que esperam de você neste ano', `${c.ano}.${c.clube}`);
  if (c.patrocinio && !c.patrocinio.ativo) por('patrocinio', 'jornada', 'contrato', 'Patrocínio na mesa', 'Responda antes de entrar em campo');
  if (ATRIBUTOS.some((a) => c.pontos >= custoPonto(c.ficha[a]) && c.ficha[a] < 95)) por('pontos', 'treinos', undefined, 'Ponto livre', 'Escolha o que melhorar');
  const novo = melhorDrible(c.ficha.drible);
  if (novo !== 'corte') por('drible', 'treinos', undefined, `Drible novo: ${DRIBLES[novo].nome}`, 'Ver como se faz', novo);
  // No começo da carreira não há o que pedir: espera alguns jogos com números para mostrar.
  if (c.rodada >= c.proxAumento && c.temporada.jogos >= 3) por('aumento', 'jornada', 'contrato', 'Hora de falar de salário', 'Já dá para pedir aumento', `${c.ano}.${c.proxAumento}`);
  if (!c.playoff && !c.mundial && !c.candidatura && c.rodada >= c.proxCandidatura && c.temporada.jogos >= 3) {
    const eu = meuClube(c), querem = contratam(c).filter((k) => k.forca >= eu.forca + 4 && janelaAberta(c, k.id) && interesse(c, k).tipo === 'titular').sort((a, b) => b.forca - a.forca);
    if (querem[0]) por('clubes', 'jornada', 'clubes', 'Clube maior aceita você', `${querem.length === 1 ? 'Um clube' : `${querem.length} clubes`} mais ${querem.length === 1 ? 'forte' : 'fortes'} de olho`, `${c.ano}.${querem[0].id}`);
  }
  if (c.rodada >= 5) {
    if (artilharia(c, meuClube(c).div)[0]?.eu) por('artilheiro', 'tabela', 'gols', 'Você é o artilheiro!', 'Ver a artilharia', String(c.ano));
    if (melhores(c, meuClube(c).div)[0]?.eu) por('melhor', 'tabela', 'notas', 'Melhor média do campeonato', 'Ver as notas', String(c.ano));
  }
  const lojas: [string, number, string][] = [
    ['casa', subiu(CASAS.map((q) => q.preco), c.casas, c.dinheiro), 'Dá para morar melhor'], ['carro', subiu(CARROS.map((q) => q.preco), c.carros, c.dinheiro), 'Dá para trocar de carro'],
    ['chuteiras', subiu(CHUTEIRAS.map((q) => q.preco), c.chuteiras.map((id) => CHUTEIRAS.findIndex((q) => q.id === id)), c.dinheiro), 'Dá para comprar chuteira melhor'],
  ];
  for (const [k, preco, titulo] of lojas) if (preco && !faltaAbrir(c, k)) por(`loja-${k}`, 'loja', k, titulo, 'Ver na loja', String(preco));
  return l.filter((a) => !a.marca || c.vistos?.[a.id] !== a.marca);
}
/** O que vale parar para ver antes do próximo jogo. O resto só acende a bolinha. */
export const avisoDaVez = (c: Carreira): Aviso | undefined => avisos(c).find((a) => (a.aba !== 'loja' && a.aba !== 'tabela') || a.secao === 'chuteiras');
/** Marca como visto o que estava nesta tela. */
export function ver(c: Carreira, aba: string, secao?: string): Carreira {
  const l = avisos(c).filter((a) => a.marca && a.aba === aba && a.secao === secao);
  return l.length ? { ...c, vistos: { ...c.vistos, ...Object.fromEntries(l.map((a) => [a.id, a.marca])) } } : c;
}

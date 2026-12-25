import type { Carreira } from './carreira';
import type { Numeros } from './partida';
import { paisDe } from '../data/europa';
import { CARROS, CASAS } from '../data/vida';

export type Metal = 'bronze' | 'prata' | 'ouro' | 'lenda';
export type Familia = 'gols' | 'passe' | 'partida' | 'clube' | 'selecao' | 'vida';
export type Marca = 'gols' | 'assist' | 'jogos' | 'vitorias' | 'faltas' | 'penaltis' | 'triplos' | 'passes' | 'dribles' | 'notas10' | 'craques' | 'semErro' | 'acessos' | 'treinos' | 'churrascos' | 'eventos' | 'patrocinios' | 'maisGols' | 'artilharias' | 'melhores' | 'seqGols' | 'classicos' | 'certas' | 'mata' | 'copas' | 'libertas' | 'mundiais' | 'copasFora' | 'orelhudas' | 'dilemas' | 'saidas' | 'casamentos' | 'alugueis' | 'convocacoes' | 'jogosSelecao' | 'golsSelecao' | 'copasAmerica' | 'copasMundo' | 'mundiaisClubes' | 'listaMundo' | 'melhorMundo' | 'metasCheias' | 'operacoes' | 'dobras' | 'pos';
export type Marcas = Partial<Record<Marca, number>>;
export interface Conquista { id: string; familia: Familia; nome: string; como: string; metal: Metal; meta: number; valor: (c: Carreira) => number }

export const somar = (c: Carreira, m: Marca, n = 1): void => { if (n) c.marcas[m] = (c.marcas[m] ?? 0) + n; };

const L: Conquista[] = [];
/** Uma escada: mesma contagem, metas crescentes. */
function escada(familia: Familia, id: string, valor: Conquista['valor'], como: (n: string) => string, degraus: [number, string, Metal][]): void {
  for (const [meta, nome, metal] of degraus) L.push({ id: `${id}${meta}`, familia, nome, como: como(meta.toLocaleString('pt-BR')), metal, meta, valor });
}
const m = (k: Marca) => (c: Carreira) => c.marcas[k] ?? 0;
const tacas = (d?: string) => (c: Carreira) => c.historico.filter((h) => h.titulo && paisDe(h.clube) === 'BR' && (!d || h.div === d)).length;
/** Campeão da primeira divisão de cada país europeu, contado uma vez por país. */
const reinos = (c: Carreira) => new Set(c.historico.filter((h) => h.titulo && h.div === 'A' && paisDe(h.clube) !== 'BR').map((h) => paisDe(h.clube))).size;
/** Quantos degraus de preço o melhor bem já passou. */
const degrau = (meus: number[], metas: number[]) => metas.filter((p) => Math.max(0, ...meus) >= p).length;
const paises = (c: Carreira) => c.passaporte.length;

escada('gols', 'gols', m('gols'), (n) => (n === '1' ? 'Marque o primeiro gol' : `Marque ${n} gols na carreira`), [[1, 'Primeiro de muitos', 'bronze'], [10, 'Tomou gosto', 'bronze'], [25, 'Faro de gol', 'bronze'], [50, 'Meia centena', 'prata'], [100, 'Centenário', 'prata'], [250, 'Pesadelo de goleiro', 'ouro'], [500, 'Quinhentos', 'ouro'], [1000, 'Milésimo', 'lenda']]);
escada('gols', 'triplo', m('triplos'), (n) => (n === '1' ? 'Faça três gols em um jogo' : `Faça três gols em ${n} jogos`), [[1, 'Pediu música', 'bronze'], [10, 'Dono do rádio', 'prata'], [40, 'Disco inteiro', 'ouro']]);
escada('gols', 'num', m('maisGols'), (n) => `Marque ${n} gols em uma partida`, [[4, 'Quatro no mesmo dia', 'prata'], [6, 'Meia dúzia', 'ouro']]);
escada('gols', 'falta', m('faltas'), (n) => (n === '1' ? 'Marque um gol de falta' : `Marque ${n} gols de falta`), [[1, 'Por cima da barreira', 'bronze'], [10, 'Bate e corre', 'prata'], [40, 'Mestre da bola parada', 'ouro']]);
escada('gols', 'penalti', m('penaltis'), (n) => (n === '1' ? 'Converta um pênalti' : `Converta ${n} pênaltis`), [[1, 'Sangue frio', 'bronze'], [10, 'Marca da cal', 'prata'], [30, 'Não treme', 'ouro']]);
escada('gols', 'seq', m('seqGols'), (n) => `Marque em ${n} jogos seguidos`, [[3, 'Embalou', 'bronze'], [6, 'Em chamas', 'prata'], [10, 'Ninguém segura', 'ouro']]);
escada('passe', 'assist', m('assist'), (n) => (n === '1' ? 'Dê a primeira assistência' : `Dê ${n} assistências`), [[1, 'Na bandeja', 'bronze'], [10, 'Bom garçom', 'bronze'], [50, 'Serviço completo', 'prata'], [100, 'Cem pratos servidos', 'prata'], [250, 'Maestro', 'ouro'], [500, 'Regente', 'lenda']]);
escada('passe', 'passes', m('passes'), (n) => `Acerte ${n} passes em lances seus`, [[25, 'Pé calibrado', 'bronze'], [200, 'Régua e compasso', 'prata'], [800, 'Passe de cinema', 'ouro']]);
escada('passe', 'dribles', m('dribles'), (n) => `Acerte ${n} dribles`, [[10, 'Ginga', 'bronze'], [100, 'Entorta zagueiro', 'prata'], [400, 'Fila indiana', 'ouro']]);
escada('partida', 'jogos', m('jogos'), (n) => `Jogue ${n} partidas`, [[10, 'Já é da casa', 'bronze'], [100, 'Cem jogos', 'prata'], [300, 'Rodado', 'ouro']]);
escada('partida', 'vit', m('vitorias'), (n) => `Vença ${n} partidas`, [[5, 'Pé quente', 'bronze'], [50, 'Acostumado a vencer', 'prata'], [200, 'Vencedor', 'ouro']]);
escada('partida', 'nota', m('notas10'), (n) => (n === '1' ? 'Tire nota 10' : `Tire nota 10 em ${n} jogos`), [[1, 'Nota 10', 'prata'], [10, 'Aluno exemplar', 'ouro'], [50, 'Perfeição', 'lenda']]);
escada('partida', 'craque', m('craques'), (n) => (n === '1' ? 'Seja o craque da partida' : `Seja o craque em ${n} partidas`), [[1, 'Craque do jogo', 'bronze'], [10, 'Presença na TV', 'prata'], [50, 'Prateleira cheia', 'ouro'], [150, 'Rotina de craque', 'lenda']]);
escada('partida', 'limpo', m('semErro'), (n) => (n === '1' ? 'Termine um jogo com 4 lances e nenhum erro' : `Termine ${n} jogos com 4 lances e nenhum erro`), [[1, 'Sem sujar o calção', 'bronze'], [15, 'Relojoeiro', 'prata'], [60, 'Impecável', 'ouro']]);
escada('partida', 'classico', m('classicos'), (n) => (n === '1' ? 'Vença um clássico da cidade' : `Vença ${n} clássicos da cidade`), [[1, 'A cidade é nossa', 'bronze'], [5, 'Freguês', 'prata']]);
escada('clube', 'dez', (c) => Number(c.dez), () => 'Vista a camisa 10', [[1, 'O número é seu', 'prata']]);
escada('clube', 'faixa', (c) => Number(c.capitao), () => 'Vire capitão', [[1, 'Braçadeira', 'prata']]);
escada('clube', 'casa', (c) => c.jogosClube, (n) => `Jogue ${n} vezes pelo mesmo clube`, [[38, 'Cria da casa', 'prata'], [95, 'Ídolo', 'ouro']]);
escada('clube', 'acesso', m('acessos'), () => 'Suba de divisão com o clube', [[1, 'Acesso!', 'prata']]);
escada('clube', 'c', tacas('C'), () => 'Seja campeão da Série C', [[1, 'Campeão da C', 'prata']]);
escada('clube', 'b', tacas('B'), () => 'Seja campeão da Série B', [[1, 'Campeão da B', 'prata']]);
escada('clube', 'a', tacas('A'), (n) => (n === '1' ? 'Seja campeão da Série A' : `Seja campeão da Série A ${n} vezes`), [[1, 'Campeão brasileiro', 'ouro'], [5, 'Penta', 'lenda']]);
escada('clube', 'mata', m('mata'), (n) => `Passe ${n} fases da copa do seu país`, [[3, 'Mata-mata é com ele', 'bronze'], [15, 'Copeiro', 'prata']]);
escada('clube', 'copa', m('copas'), (n) => (n === '1' ? 'Ganhe a Copa do Brasil' : `Ganhe ${n} Copas do Brasil`), [[1, 'Dono da Copa', 'ouro'], [3, 'Rei de Copas', 'lenda']]);
escada('clube', 'liberta', m('libertas'), (n) => (n === '1' ? 'Ganhe a Libertadores' : `Ganhe ${n} Libertadores`), [[1, 'Dono da América', 'ouro'], [3, 'Tri da América', 'lenda']]);
escada('clube', 'paises', paises, (n) => `Jogue em ${n} países`, [[2, 'Passaporte carimbado', 'prata'], [4, 'Cidadão do mundo', 'ouro']]);
escada('clube', 'copafora', m('copasFora'), () => 'Ganhe a copa de um país europeu', [[1, 'Taça na mala', 'prata']]);
escada('clube', 'reino', reinos, (n) => (n === '1' ? 'Seja campeão da primeira divisão na Europa' : `Seja campeão em ${n} países da Europa`), [[1, 'Rei do Velho Continente', 'ouro'], [3, 'Conquistador', 'lenda']]);
escada('clube', 'champions', m('orelhudas'), (n) => (n === '1' ? 'Ganhe a Champions League' : `Ganhe ${n} vezes a Champions League`), [[1, 'Noite de gala', 'ouro'], [3, 'Dinastia', 'lenda']]);
escada('clube', 'oceanos', (c) => Math.min(c.marcas.libertas ?? 0, c.marcas.orelhudas ?? 0), () => 'Ganhe a Libertadores e a Champions', [[1, 'Dono dos dois lados', 'lenda']]);
escada('clube', 'artilheiro', m('artilharias'), (n) => (n === '1' ? 'Seja artilheiro de um campeonato' : `Seja artilheiro ${n} vezes`), [[1, 'Chuteira de ouro', 'ouro'], [5, 'Matador de coleção', 'lenda']]);
escada('clube', 'melhor', m('melhores'), (n) => (n === '1' ? 'Tenha a melhor média de um campeonato' : `Seja o melhor do campeonato ${n} vezes`), [[1, 'Bola de ouro da casa', 'ouro'], [5, 'Fora de série', 'lenda']]);
escada('clube', 'lista', m('listaMundo'), (n) => (n === '1' ? 'Fique entre os 10 melhores do mundo' : `Fique ${n} vezes entre os 10 melhores do mundo`), [[1, 'Nome na lista', 'ouro'], [5, 'Sempre lembrado', 'lenda']]);
escada('clube', 'melhormundo', m('melhorMundo'), (n) => (n === '1' ? 'Seja o melhor jogador do mundo' : `Seja o melhor do mundo ${n} vezes`), [[1, 'O melhor do mundo', 'lenda'], [3, 'Era de um só', 'lenda']]);
escada('clube', 'metas', m('metasCheias'), (n) => (n === '1' ? 'Cumpra todas as metas da diretoria em um ano' : `Cumpra todas as metas em ${n} anos`), [[1, 'Palavra cumprida', 'prata'], [5, 'Homem de confiança', 'ouro']]);
escada('clube', 'mundial', m('mundiais'), () => 'Ganhe o Mundial', [[1, 'Topo do mundo', 'lenda']]);
escada('selecao', 'convocado', m('convocacoes'), (n) => (n === '1' ? 'Seja convocado para a seleção' : `Seja convocado ${n} vezes`), [[1, 'Chamado do Brasil', 'prata'], [4, 'Cadeira cativa', 'ouro']]);
escada('selecao', 'amarela', m('jogosSelecao'), (n) => (n === '1' ? 'Jogue pela seleção' : `Jogue ${n} vezes pela seleção`), [[1, 'Hino na garganta', 'prata'], [20, 'Dono da amarelinha', 'ouro']]);
escada('selecao', 'golbr', m('golsSelecao'), (n) => (n === '1' ? 'Marque um gol pela seleção' : `Marque ${n} gols pela seleção`), [[1, 'Gol do Brasil', 'prata'], [10, 'Camisa pesada', 'ouro'], [30, 'Maior da história', 'lenda']]);
escada('selecao', 'copaamerica', m('copasAmerica'), () => 'Ganhe a Copa América', [[1, 'Rei do continente', 'ouro']]);
escada('selecao', 'copamundo', m('copasMundo'), (n) => (n === '1' ? 'Ganhe a Copa do Mundo' : `Ganhe ${n} Copas do Mundo`), [[1, 'Campeão do mundo', 'lenda'], [2, 'Bicampeão do mundo', 'lenda']]);
escada('clube', 'superclube', m('mundiaisClubes'), () => 'Ganhe a Copa do Mundo de Clubes', [[1, 'Melhor clube do planeta', 'lenda']]);
escada('vida', 'morar', (c) => degrau(c.casas.map((n) => CASAS[n]!.preco), [12000, 60000, 400000]), (n) => ['', 'Compre uma casa simples ou melhor', 'Compre um apartamento ou melhor', 'Compre uma cobertura ou melhor'][Number(n)]!, [[1, 'Chave na mão', 'bronze'], [2, 'Subiu na vida', 'prata'], [3, 'No topo', 'ouro']]);
escada('vida', 'dirigir', (c) => degrau(c.carros.map((n) => CARROS[n]!.preco), [4000, 45000, 350000]), (n) => ['', 'Compre o primeiro carro ou moto', 'Compre um sedã ou melhor', 'Compre um esportivo ou melhor'][Number(n)]!, [[1, 'Adeus, baldeação', 'bronze'], [2, 'Ar gelado', 'prata'], [3, 'Foto no portão', 'ouro']]);
escada('vida', 'luxo', (c) => c.luxos.length, (n) => (n === '1' ? 'Compre um item de luxo' : n === '6' ? 'Compre todos os itens de luxo' : `Compre ${n} itens de luxo`), [[1, 'Mimo merecido', 'bronze'], [3, 'Ostentação', 'prata'], [6, 'Vida de astro', 'ouro']]);
escada('vida', 'caixa', (c) => c.dinheiro, (n) => `Junte R$ ${n} na conta`, [[10000, 'Primeiro pé-de-meia', 'bronze'], [100000, 'Vida resolvida', 'prata'], [1000000, 'Milionário', 'ouro']]);
escada('vida', 'aluguel', m('alugueis'), (n) => `Receba R$ ${n} dos seus negócios`, [[1000, 'Primeiro inquilino', 'bronze'], [100000, 'Dinheiro que trabalha', 'prata'], [2000000, 'Magnata', 'ouro']]);
escada('vida', 'dobra', m('dobras'), (n) => (n === '1' ? 'Dobre o dinheiro em uma operação no Trader' : `Dobre o dinheiro ${n} vezes no Trader`), [[1, 'Vendeu na hora certa', 'prata'], [10, 'Lobo do vestiário', 'ouro']]);
escada('vida', 'po', m('pos'), () => 'Perca tudo em uma operação no Trader', [[1, 'Virou pó', 'bronze']]);
escada('vida', 'praia', (c) => c.patrimonio.veraneios.length, (n) => (n === '1' ? 'Compre um lugar para as folgas' : 'Tenha os três lugares de folga'), [[1, 'Pé na areia', 'prata'], [3, 'Folga em qualquer estação', 'ouro']]);
escada('vida', 'casou', m('casamentos'), () => 'Case-se', [[1, 'Felizes para sempre', 'ouro']]);
escada('vida', 'patro', m('patrocinios'), (n) => (n === '1' ? 'Cumpra a meta de um patrocinador' : `Cumpra a meta de ${n} patrocinadores`), [[1, 'Garoto-propaganda', 'bronze'], [10, 'Rosto da marca', 'prata']]);
escada('vida', 'treino', m('treinos'), (n) => `Faça ${n} treinos extras`, [[10, 'Primeiro a chegar', 'bronze'], [60, 'Último a sair', 'prata']]);
escada('vida', 'dilema', m('dilemas'), (n) => `Resolva ${n} dilemas`, [[5, 'Cabeça no lugar', 'bronze'], [25, 'Conselheiro', 'prata']]);
escada('vida', 'carne', m('churrascos'), (n) => `Pague ${n} churrascos para o elenco`, [[5, 'Dono da brasa', 'bronze'], [25, 'Churrasqueiro oficial', 'prata']]);
escada('vida', 'povo', m('eventos'), (n) => `Vá a ${n} eventos com a torcida`, [[5, 'Gente da gente', 'bronze'], [25, 'Do povo', 'prata']]);
escada('vida', 'certas', m('certas'), (n) => `Acerte ${n} respostas na semana`, [[5, 'Bom de papo', 'bronze'], [40, 'Enciclopédia da bola', 'prata']]);
escada('vida', 'moral', (c) => c.moral, (n) => `Leve a confiança do técnico a ${n}%`, [[90, 'Braço direito', 'prata']]);
escada('vida', 'elenco', (c) => c.elenco, (n) => `Leve o elenco a ${n}%`, [[90, 'Fechados com ele', 'prata']]);
escada('vida', 'torcida', (c) => c.torcida, (n) => `Leve a torcida a ${n}%`, [[90, 'Bandeirão na arquibancada', 'prata']]);

export const CONQUISTAS: readonly Conquista[] = L;
export const conquista = (id: string) => CONQUISTAS.find((q) => q.id === id);

/** O que os seus lances somam. Vale no fim do jogo e, durante ele, para avisar na hora. */
export function contarLances(c: Carreira, e: Numeros): void {
  somar(c, 'gols', e.gols); somar(c, 'assist', e.assist); somar(c, 'passes', e.passesCertos); somar(c, 'dribles', e.driblesCertos);
  somar(c, 'faltas', e.faltas); somar(c, 'penaltis', e.penaltis);
  if (e.gols >= 3) somar(c, 'triplos');
  c.jogosMarcando = e.gols > 0 ? c.jogosMarcando + 1 : 0;
  c.marcas.maisGols = Math.max(c.marcas.maisGols ?? 0, e.gols);
  c.marcas.seqGols = Math.max(c.marcas.seqGols ?? 0, c.jogosMarcando);
}
/** Conquistas que o jogo em andamento já garantiu. Só entram na sala de troféus no apito final. */
export function garantidas(c0: Carreira): string[] {
  if (!c0.partida) return [];
  const c = { ...c0, marcas: { ...c0.marcas } };
  contarLances(c, c0.partida.eu);
  return CONQUISTAS.filter((q) => !c0.conquistas.includes(q.id) && q.valor(c0) < q.meta && q.valor(c) >= q.meta).map((q) => q.id);
}

/** Guarda as que acabaram de ser cumpridas. Conquista ganha não se perde. */
export function conferir(c: Carreira): Carreira {
  const novas = CONQUISTAS.filter((q) => !c.conquistas.includes(q.id) && q.valor(c) >= q.meta).map((q) => q.id);
  return novas.length ? { ...c, conquistas: [...c.conquistas, ...novas] } : c;
}
/** Cada conquista de ouro ou de lenda vale uma estrela ao lado do nome. */
export const estrelas = (c: Carreira) => c.conquistas.filter((id) => ['ouro', 'lenda'].includes(conquista(id)?.metal ?? '')).length;

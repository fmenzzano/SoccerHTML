import { energiaDoAmor, namoroValido, patrimonioNovo, patrimonioValido, renderPatrimonio, type Namoro, type Patrimonio } from './patrimonio';
import { dilemaValido, talvezDilema, type Desfalque, type DilemaAberto } from './dilemas';
import { T } from '../config/tuning';
import { chuteira } from '../data/chuteiras';
import { CLUBES, HERDEIRO, clubeBase } from '../data/clubes';
import { creditar, elencoInicial, escolherCraque, mercado, novoResto, quemMarca, rodarResto, zerar, envelhecer, type Mudanca } from './elenco';
import { andarEfeitos, efeitosValidos, somaEfeitos, type Efeito } from './desempenho';
import { APARENCIA, type Acessorio, type Aparencia, type Luxo } from '../data/aparencia';
import { acessoriosValidos, aparenciaValida, luxosValidos } from './aparencia';
import { CLUBES_EUROPA, EUROPA_2027, EUROPEUS, LISTA_PAISES, PAISES, paisDe, type Pais, type PaisEuropeu } from '../data/europa';
import { BICHO_CH, DATAS_CH, FASES_CH, LIGA_CH, campeaoCh, hojeNaChampions, novaChampions, passarChampions, vagasEuropa, vivoNaCh, type Champions } from './champions';
import { caiEm, campeaoCerto, classificar, divisoesDe, golsDoTime, jogarAte, lancarPlacar, novoMundo, novoPais, playoffEm, rodadasDe, rodada, simularJogo, sobeEm, virarTemporada, type Clube, type Divisao } from './liga';
import { cerco, craque, pesoDoCraque, nota, novaPartida, partesDaNota, passou, placarPenaltis, type ItemNota, type Numeros, type Partida, type Peso, type Posicao } from './partida';
import { abrirTorneio, listaDe, noTorneio, pelaSelecao, presoNoTorneio } from './selecao';
import { BICHO_T, GRUPOS_T, PAUSA, campeaoT, hojeT, passarT, terminarT, timeDe, vivoT, type TipoTorneio, type Torneio } from './torneio';
import { Rng, derivar } from './rng';
import type { Atributos } from './tipos';
import { conferir, somar, type Marcas, contarLances } from './conquistas';
import { BICHO, FASES, datasCopa, campeao, chaveDe, clubeDe, novaCopa, novoPlayoff, passarFase, passarPlayoff, quemSobe, simularPlayoffs, soma, type Confronto, type Copa, type Playoff } from './copa';
import { BICHO_LIB, BICHO_MUNDIAL, BRASIL_2027, DATAS_LIB, FASES_LIB, GRUPOS, campeaoLib, hojeNaLiberta, novaLiberta, novoMundial, passarLiberta, vagasBrasil, vivoNaLib, type Liberta, type Mundial } from './liberta';
import { venderMoeda } from './trader';
import { TETO, aprenderEmCampo, progressoNovo, saltoDoAno, type Evoluiu, type Progresso } from './treino';
import { naLiga, premiosDoAno, type Lider, type Premio } from './premios';
import { abrirJanela, janelaValida, type Janela } from './janela';
import { corrida, MUNDO, type Candidato } from './melhor';
import { META, andamento, metasValidas, novasMetas, premioMetas, type MetaFeita, type Metas } from './metas';
import { exige, interesse, vistoPeloMercado } from './jornada';
import { VIDA, andarPatrocinio, esfriar, banco, energiaNoJogo, reagirTorcida, semanaNova, subir, tetoEnergia, virarSemana, type Banco, type Patrocinio, type Semana } from './vida';

export const ATRIBUTOS = ['finalizacao', 'forca', 'efeito', 'passe', 'drible', 'velocidade', 'mentalidade'] as const;
export type Atributo = (typeof ATRIBUTOS)[number];
export type Ficha = Record<Atributo, number>;
export type Estilo = 'matador' | 'garcom' | 'driblador';
export const ESTILOS: Record<Estilo, Partial<Ficha>> = {
  matador: { finalizacao: 10, forca: 8 },
  garcom: { passe: 11, efeito: 7 },
  driblador: { drible: 10, velocidade: 8 },
};
export const IDADE_FIM = 36;

export interface Proposta { clube: string; salario: number; validade: number; /** Chega para brigar por posição. */ reserva?: boolean; /** Foi o jogador quem pediu. */ pedida?: boolean; /** Pago na assinatura. */ luvas?: number }
export interface Temporada { /** Metas cumpridas e pedidas. */ metas?: [number, number]; /** Lugar entre os 10 melhores do mundo. */ mundo?: number; ano: number; clube: string; div: Divisao; pos: number; jogos: number; gols: number; assist: number; media: number; titulo: boolean; /** Ganhou a Copa do Brasil. */ copa?: boolean; liberta?: boolean; mundial?: boolean; champions?: boolean; artilheiro?: boolean; melhor?: boolean; /** Torneio de meio de ano que você ganhou. */ torneio?: TipoTorneio }
export type Noticia = { tipo: 'chegada' | 'craque' | 'bem' | 'mal' | 'normal' | 'aumentoSim' | 'aumentoNao' | 'saida' | 'transferencia' | 'temporada' | 'treino' | 'dez' | 'capitao' | 'perdeuFaixa' | 'ficou' | 'renovou' | 'pediu' | 'pediuNao' | 'pediuSim' | 'copaPassou' | 'copaCaiu' | 'copaCampeao' | 'playoff' | 'playoffIda' | 'libGrupo' | 'libPassou' | 'libCaiu' | 'libCampeao' | 'mundialVai' | 'mundialPassou' | 'mundialCaiu' | 'mundialCampeao' | 'chLiga' | 'chPassou' | 'chCaiu' | 'chCampeao' | 'exterior' | 'ausente' | 'convocado' | 'naoConvocado' | 'torVai' | 'torSem' | 'torGrupo' | 'torPassou' | 'torCaiu' | 'torCampeao'; a?: string; n?: number; torneio?: TipoTorneio };

export interface Carreira {
  versao: 1;
  seed: number;
  nome: string;
  pe: 'direito' | 'esquerdo';
  estilo: Estilo;
  pele: number;
  ficha: Ficha;
  pontos: number;
  /** Experiência até o próximo ponto livre, 0 a XP_PONTO. */
  xp: number;
  /** Barra de cada atributo até o próximo +1. */
  progresso: Progresso;
  idade: number;
  clube: string;
  /** Clubes do país onde você joga; as outras ligas ficam em `fora`. */
  clubes: Clube[];
  fora: Partial<Record<Pais, Clube[]>>;
  /** Países onde já jogou. */
  passaporte: Pais[];
  ano: number;
  rodada: number;
  energia: number;
  dinheiro: number;
  salario: number;
  /** 0 a 100. */
  fama: number;
  /** Confiança do técnico, 0 a 100. */
  moral: number;
  /** Relação com o elenco, 0 a 100. Recomeça em cada clube. */
  elenco: number;
  jogosClube: number;
  dez: boolean;
  capitao: boolean;
  posicao: Posicao;
  chuteiras: string[];
  calcada: string;
  /** O que já foi feito entre um jogo e outro. */
  semana: Semana;
  /** Carinho da torcida, 0 a 100. Recomeça em cada clube. */
  torcida: number;
  /** Jogos seguidos sem gol nem assistência. */
  jejum: number;
  jogosMarcando: number;
  /** Onde mora e o que dirige; as listas guardam o que já comprou. */
  casa: number; casas: number[];
  carro: number; carros: number[];
  aparencia: Aparencia;
  /** Itens de luxo comprados e os que aparecem na foto. */
  luxos: Luxo[]; usa: Luxo[];
  acessorios: Acessorio[];
  patrocinio: Patrocinio | null;
  /** Veraneio, negócios, aplicações e equipe. */
  patrimonio: Patrimonio;
  namoro: Namoro | null;
  marcas: Marcas;
  /** Situação esperando a sua escolha, e as últimas que você viu. */
  dilema?: DilemaAberto | null;
  dilemas?: { ultimo: number; vistos: string[] };
  /** Fora dos próximos jogos. */
  desfalque?: Desfalque | null;
  conquistas: string[];
  /** Clube onde pediu para jogar; a resposta vem depois do próximo jogo. */
  candidatura: string | null;
  proxCandidatura: number;
  /** Chegou como reserva e ainda não ganhou a posição. */
  reserva: boolean;
  proxAumento: number;
  propostas: Proposta[];
  /** Aberta entre uma temporada e outra. */
  janela: Janela | null;
  /** Avisos que você já viu. */
  vistos?: Record<string, string>;
  /** Clubes que não estão em nenhuma das ligas: rivais da América, da Champions e as casas dos astros. */
  resto: Clube[];
  /** As maiores mudanças da última janela. */
  mudancas?: Mudanca[];
  /** O que você contratou para render mais, e a partir de qual jogo dá para repetir. */
  efeitos?: Efeito[];
  esperas?: Record<string, number>;
  /** Em que jogo contratou cada preparação de corpo inteiro. */
  preparos?: number[];
  /** O que a diretoria pediu neste ano. */
  metas?: Metas;
  copa: Copa;
  liberta: Liberta;
  champions: Champions;
  /** Só existe para quem ganhou a Libertadores ou a Champions no ano. */
  mundial: Mundial | null;
  /** Copa América, Copa do Mundo ou Mundial de Clubes: o último que houve, com ou sem você. */
  torneio?: Torneio | null;
  /** Só existe enquanto você disputa o acesso no mata-mata. */
  playoff: Playoff | null;
  /** `fora`: gols na Copa e nos playoffs, que não contam na artilharia. */
  temporada: { jogos: number; gols: number; assist: number; notas: number; fora?: number; /** Só o campeonato, para a média que vale prêmio. */ liga?: { jogos: number; notas: number }; copa?: boolean; liberta?: boolean; mundial?: boolean; champions?: boolean; torneio?: TipoTorneio };
  historico: Temporada[];
  noticia: Noticia;
  partida: Partida | null;
  /** Resumo do último jogo, até o jogador seguir. */
  posJogo: PosJogo | null;
  fimTemporada: FimTemporada | null;
  aposentado: boolean;
}
export type TipoGanho = 'salario' | 'gols' | 'assist' | 'bicho' | 'patrocinio' | 'meta' | 'contas' | 'aluguel' | 'titulo' | 'artilheiro' | 'melhor' | 'metas' | 'mundo';
export interface Ganho { tipo: TipoGanho; valor: number; /** Quantos e quanto vale cada um. */ n?: number; cada?: number }
/** Prêmio por gol e por assistência, junto do salário. */
export const valeGol = (c: Carreira) => Math.round((c.salario * 0.5) / 10) * 10;
export const valeAssist = (c: Carreira) => Math.round((c.salario * 0.3) / 10) * 10;
export type Marco = 'titular' | 'dez' | 'capitao' | 'perdeuFaixa';
export type Comp = 'liga' | 'copa' | 'playoff' | 'liberta' | 'mundial' | 'champions' | 'torneio';
/** Taça ganha neste jogo. Gols e assistências são da campanha; na copa de clubes, só do jogo. */
export interface Conquistou { comp: Comp; pais: Pais; div: Divisao; torneio?: TipoTorneio; gols: number; assist: number; campanha: boolean }
export interface PosJogo { /** Se este jogo valeu a taça. */ campeao?: Conquistou; /** Quem você defendeu, quando não foi o clube. */ time?: string; /** Quanto a fama mudou. */ fama?: number; torneio?: TipoTorneio; /** Itens de performance que fizeram efeito pela última vez. */ acabou?: string[]; /** Você não jogou. */ ausente?: 'lesao' | 'suspenso'; /** Quem terminou o namoro. */ foi?: string; /** Quanto as aplicações mudaram. */ rende?: number; rival: string; nos: number; eles: number; nota: number; partes: { item: ItemNota; valor: number }[]; craque: 'eu' | 'colega' | 'rival'; eu: Numeros; pontos: number; xp: number; moral: number; elenco: number; torcida: number; salario: number; bonus: number; contas: number; atrasou: boolean; patrocinio: { marca: number; ok: boolean; premio: number } | null; conquistas: string[]; reserva: boolean; marco?: Marco; comp?: Comp; fase?: number; /** Só em mata-mata decidido. */ passou?: boolean; pen?: [number, number]; ida?: [number, number]; premio?: number; /** De onde veio e para onde foi o dinheiro. */ extrato?: Ganho[]; saldo?: number; evoluiu?: Evoluiu[]; outros: { a: string; b: string; ga: number; gb: number }[] }
export interface FimTemporada { metas?: MetaFeita[]; premioMetas?: number; /** Seu lugar e o pódio do melhor do mundo. */ mundo?: { pos: number; podio: Candidato[]; premio: number }; /** Pontos ganhos em cada atributo. */ salto?: number; pos: number; div: Divisao; titulo: boolean; subiu: boolean; caiu: boolean; premio: number; declinio: boolean; copa?: boolean; playoff?: boolean; liberta?: boolean; mundial?: boolean; champions?: boolean; torneio?: TipoTorneio; /** Vaga na próxima Libertadores ou Champions. */ vaga?: boolean; premios?: Premio[]; artilheiro?: Lider; melhor?: Lider }

/** Experiência que vale um ponto de atributo. */
export const XP_PONTO = 80;
export const ELENCO_NOVO = 60;
export const PARA_DEZ = { jogos: 6, elenco: 68, moral: 62 };
export const PARA_FAIXA = { jogos: 20, elenco: 82, moral: 72 };

function ganharXp(c: Carreira, xp: number): number {
  c.xp += Math.round(xp);
  const n = Math.floor(c.xp / XP_PONTO);
  c.xp -= n * XP_PONTO; c.pontos += n;
  return n;
}

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const media = (f: Ficha) => Math.round(ATRIBUTOS.reduce((s, k) => s + f[k], 0) / ATRIBUTOS.length);
export const meuClube = (c: Carreira) => c.clubes.find((x) => x.id === c.clube)!;
export const salarioBase = (forca: number) => Math.round((420 * Math.exp((forca - 45) * 0.075)) / 10) * 10;
/** O mesmo nível de clube paga mais em alguns países. */
export const salarioDe = (k: Clube) => Math.round((salarioBase(k.forca) * PAISES[paisDe(k.id)].salario) / 10) * 10;
export const meuPais = (c: Carreira): Pais => paisDe(c.clube);
export const rodadasDaLiga = (c: Carreira) => rodadasDe(meuPais(c));
/** Clubes de todas as ligas, para achar quem não joga no seu país. */
export const todos = (c: Carreira): Clube[] => [...c.clubes, ...Object.values(c.fora).flat(), ...c.resto];
/** Só os clubes onde dá para jogar. */
export const contratam = (c: Carreira): Clube[] => [...c.clubes, ...Object.values(c.fora).flat()];
export const acharClube = (c: Carreira, id: string): Clube | undefined => c.clubes.find((x) => x.id === id) ?? c.fora[paisDe(id)]?.find((x) => x.id === id);
/** Rodadas em que dá para trocar de clube: no começo e no meio do campeonato. Na reta final, ninguém pula para o líder nem foge de quem vai cair. */
export const JANELAS = [[1, 3], [9, 11]] as const;

export function fichaInicial(e: Estilo): Ficha {
  const f = { finalizacao: 43, forca: 43, efeito: 43, passe: 43, drible: 43, velocidade: 43, mentalidade: 43 };
  for (const [k, v] of Object.entries(ESTILOS[e])) f[k as Atributo] += v;
  return f;
}

const semPedido = { candidatura: null, proxCandidatura: 0, reserva: false };
const vidaNova = () => ({ patrimonio: patrimonioNovo(), namoro: null, semana: semanaNova(), torcida: VIDA.torcidaNova, jejum: 0, jogosMarcando: 0, casa: 0, casas: [0], carro: 0, carros: [0], aparencia: { ...APARENCIA }, acessorios: [] as Acessorio[], luxos: [] as Luxo[], usa: [] as Luxo[], patrocinio: null, marcas: {}, conquistas: [] as string[] });

const paisesSem = (p: Pais): Carreira['fora'] => Object.fromEntries(LISTA_PAISES.filter((q) => q !== p).map((q) => [q, novoPais(q)]));
const primeiraChampions = (cs: Clube[], seed: number, ano: number) => novaChampions(EUROPA_2027, cs, new Rng(derivar(seed, 9700 + ano)));

/** `acertos` de 0 a 4 no teste: quanto melhor, melhor o clube, sempre entre os fracos da segunda divisão. */
export function novaCarreira(o: { nome: string; pe: Carreira['pe']; estilo: Estilo; pele?: number; seed: number; acertos: number; clube?: string; pais?: Pais }): Carreira {
  const pais = o.pais ?? 'BR', clubes = novoPais(pais), fora = paisesSem(pais);
  const fracos = clubes.filter((c) => c.div === 'B').sort((a, b) => a.forca - b.forca).slice(0, 4);
  const clube = fracos.find((c) => c.id === o.clube) ?? fracos[lim(o.acertos - 1, 0, 3)]!;
  const c: Carreira = {
    versao: 1, resto: novoResto(), efeitos: [], seed: o.seed, nome: o.nome, pe: o.pe, estilo: o.estilo, pele: o.pele ?? 2, ficha: fichaInicial(o.estilo), pontos: Math.ceil(o.acertos / 2), xp: 0, progresso: progressoNovo(), idade: 16,
    clube: clube.id, clubes, fora, passaporte: [pais], ano: 1, rodada: 0, energia: 100 - VIDA.espacos * VIDA.descanso, dinheiro: 500, salario: salarioDe(clube), fama: 3, moral: 45 + o.acertos * 4, elenco: ELENCO_NOVO, jogosClube: 0, dez: false, capitao: false, posicao: 'meio',
    chuteiras: ['surrada'], calcada: 'surrada', ...vidaNova(), ...semPedido, proxAumento: 6, propostas: [], janela: null,
    copa: novaCopa(clubes, new Rng(derivar(o.seed, 9001))), liberta: novaLiberta(BRASIL_2027, new Rng(derivar(o.seed, 9501))), champions: primeiraChampions([...clubes, ...Object.values(fora).flat()], o.seed, 1), mundial: null, playoff: null,
    temporada: { jogos: 0, gols: 0, assist: 0, notas: 0 }, historico: [], noticia: { tipo: 'chegada', a: clube.id },
    partida: null, posJogo: null, fimTemporada: null, aposentado: false,
  };
  return { ...c, metas: novasMetas(c) };
}

/** Clubes que aceitam um novato de 16 anos sem teste: os três mais fracos da segunda divisão. */
export function clubesIniciais(pais: Pais = 'BR'): Clube[] {
  return novoPais(pais).filter((c) => c.div === 'B').sort((a, b) => a.forca - b.forca).slice(0, 3);
}

/** Pedaço pequeno faltando não pode custar a carreira: volta ao padrão. */
function consertar(c: Carreira | null): Carreira | null {
  if (!c || typeof c !== 'object') return null;
  // `null` no lugar de número vem de um cálculo que deu NaN; ausente é save de antes do elenco.
  if (c.elenco === null || (c.elenco === undefined && typeof c.torcida === 'number')) c = { ...c, elenco: ELENCO_NOVO };
  const temBota = !Array.isArray(c.chuteiras) || (c.chuteiras.every((k) => typeof k === 'string') && c.chuteiras.includes(c.calcada)), temAnos = !Array.isArray(c.historico) || c.historico.every((h) => h && typeof h === 'object');
  if (temBota && temAnos) return c;
  const botas = [...new Set(['surrada', ...c.chuteiras.filter((k) => typeof k === 'string')])];
  return { ...c, chuteiras: temBota ? c.chuteiras : botas, calcada: temBota || botas.includes(c.calcada) ? c.calcada : 'surrada', historico: temAnos ? c.historico : c.historico.filter((h) => h && typeof h === 'object') };
}

/** Aceita só carreira que o jogo consegue abrir. */
export function carreiraValida(x: unknown): Carreira | null {
  const c = consertar(x as Carreira | null);
  const n = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  if (!c || typeof c !== 'object' || c.versao !== 1 || typeof c.nome !== 'string' || c.nome.length > 24) return null;
  if (!c.ficha || !ATRIBUTOS.every((k) => n(c.ficha[k])) || ![c.seed, c.rodada, c.ano, c.idade, c.energia, c.dinheiro, c.salario, c.fama, c.moral, c.pontos].every(n)) return null;
  if (Array.isArray(c.clubes) && c.clubes.length === 30 && c.clubes.some((q) => q?.id === c.clube) && HERDEIRO[c.clube]) return paraClubesReais(c);
  if (typeof c.clube !== 'string' || !PAISES[paisDe(c.clube)]) return null;
  const ligaInteira = (p: Pais, l: unknown) => { const base = p === 'BR' ? CLUBES : CLUBES_EUROPA[p]; return Array.isArray(l) && l.length === base.length && base.every((b) => l.some((q) => q?.id === b.id && n(q.forca))); };
  if (!ligaInteira(paisDe(c.clube), c.clubes) || (c.fora && !LISTA_PAISES.every((p) => p === paisDe(c.clube) || ligaInteira(p, c.fora[p])))) return null;
  if (!c.clubes.some((b) => b.id === c.clube) || !Array.isArray(c.propostas) || !Array.isArray(c.historico) || !Array.isArray(c.chuteiras) || !c.temporada || !c.noticia) return null;
  if (c.partida && (!Array.isArray(c.partida.chances) || !Array.isArray(c.partida.linhas) || !c.partida.eu)) return null;
  if (n(c.torcida)) return c.semana && c.marcas && [c.semana.feitas, c.semana.remedios, c.conquistas, c.casas, c.carros].every(Array.isArray) && c.casas.includes(c.casa) && c.carros.includes(c.carro) ? comCopa({ ...semPedido, ...c }) : null;
  // Carreira de antes da vida fora de campo: os números viram contagem de conquistas.
  if (n(c.elenco)) {
    const t = totais(c), nova = { ...c, ...vidaNova(), ...semPedido, torcida: lim(VIDA.torcidaNova + c.fama * 0.3, 0, 80), marcas: { gols: t.gols, assist: t.assist, jogos: t.jogos }, partida: null, posJogo: null };
    delete (nova as { treinou?: boolean }).treinou;
    return comCopa(conferir(nova));
  }
  // Carreira de antes do elenco: entra com a relação de quem já joga ali. Partida pela metade recomeça.
  return carreiraValida({ ...c, xp: 0, elenco: ELENCO_NOVO, jogosClube: c.temporada.jogos, dez: false, capitao: false, posicao: 'meio', partida: null, posJogo: null });
}

/** Save de antes da Copa entra nela no ponto em que o ano está; jogo em andamento continua sendo do campeonato. */
function comCopa(antigo: Carreira): Carreira | null {
  // Fechou o jogo com uma operação aberta: ela correu até o fim do gráfico.
  antigo = venderMoeda(dilemaValido({ ...antigo, patrimonio: patrimonioValido(antigo.patrimonio) }));
  // Antes dos treinos por atributo: barras vazias e a semana ganha a lista de treinos.
  const c0: Carreira = antigo.progresso && Array.isArray(antigo.semana.treinos) ? antigo : { ...antigo, progresso: progressoNovo(), xp: Math.min(antigo.xp, XP_PONTO - 1), semana: { ...antigo.semana, feitas: antigo.semana.feitas.filter((a) => (a as string) !== 'treino'), treinos: [] } };
  if (!ATRIBUTOS.every((k) => typeof c0.progresso[k] === 'number' && Number.isFinite(c0.progresso[k]))) return null;
  const c1 = c0;
  // Antes da Europa: as outras ligas nascem agora e alcançam a rodada só quando você olhar para elas.
  const c2: Carreira = c1.fora ? c1 : { ...c1, fora: paisesSem('BR'), passaporte: ['BR'] };
  const luxos = luxosValidos(c2.luxos), aparencia = aparenciaValida(c2.aparencia), c: Carreira = { ...comElencos(c2), efeitos: efeitosValidos(c2.efeitos), aparencia, acessorios: acessoriosValidos(c2.acessorios, aparencia), luxos, usa: luxosValidos(c2.usa).filter((k) => luxos.includes(k)), janela: janelaValida(c2.janela) };
  c.namoro = namoroValido(c);
  // Save de quando a energia guardada passava do teto.
  c.energia = Math.min(c.energia, tetoEnergia(c));
  if (!Array.isArray(c.passaporte)) return null;
  if (c.champions && ![c.champions.clubes, c.champions.agenda, c.champions.chaves, c.champions.resultados].every(Array.isArray)) return null;
  if (c.torneio && ![c.torneio.times, c.torneio.grupos, c.torneio.chaves, c.torneio.resultados].every(Array.isArray)) c.torneio = null;
  if (c.copa && !(Array.isArray(c.copa.chaves) && Array.isArray(c.copa.resultados) && (!c.playoff || Array.isArray(c.playoff.chaves)))) return null;
  if (c.liberta && !(Array.isArray(c.liberta.grupos) && Array.isArray(c.liberta.chaves) && Array.isArray(c.liberta.resultados) && (!c.mundial || Array.isArray(c.mundial.rivais)))) return null;
  if (c.copa && c.liberta && c.champions) return { ...c, metas: metasValidas(c), ...(c.preparos ? { preparos: Array.isArray(c.preparos) ? c.preparos.filter(Number.isFinite) : [] } : {}) };
  // No primeiro ano, os brasileiros de 2027; depois, os oito mais fortes da Série A.
  const brasil = c.ano === 1 ? BRASIL_2027 : c.clubes.filter((x) => x.div === 'A').sort((a, b) => b.forca - a.forca).slice(0, 8).map((x) => x.id);
  return andarCopa({ ...c, playoff: c.playoff ?? null, mundial: c.mundial ?? null, copa: c.copa ?? novaCopa(c.clubes, new Rng(derivar(c.seed, 9000 + c.ano))), liberta: c.liberta ?? novaLiberta(brasil, new Rng(derivar(c.seed, 9500 + c.ano))), champions: c.champions ?? primeiraChampions(todos(c), c.seed, c.ano) }, !!c.partida);
}
/** Save de antes dos jogadores reais: cada clube recebe o elenco dele, e os gols do antigo goleador ficam com o craque. */
function comElencos(c: Carreira): Carreira {
  const vale = (x: Clube) => Array.isArray(x.elenco) && x.elenco.length > 0 && x.elenco.every((j) => Array.isArray(j) && j.length === 4 && j.every(Number.isFinite));
  const dar = (l: Clube[]) => (l.every(vale) ? l : l.map((x) => { if (vale(x)) return x; const n: Clube = { ...x, elenco: elencoInicial(x.id, x.forca) }; escolherCraque(n); const j = n.elenco.find((e) => e[0] === n.craque)!; j[2] = n.gols = Number.isFinite(x.gols) ? x.gols : 0; return n; }));
  const novos = novoResto(), resto = Array.isArray(c.resto) ? novos.map((n) => c.resto.find((x) => x?.id === n.id && vale(x) && Number.isFinite(x.j)) ?? n) : novos;
  return { ...c, clubes: dar(c.clubes), fora: Object.fromEntries(Object.entries(c.fora).map(([p, l]) => [p, dar(l)])), resto };
}
/** Joga sem você as fases que já passaram da data, e a de hoje se o seu clube não está nela. `ate` leva todas até o fim. */
function andarCopa(c0: Carreira, hojeSemMim = false, ate = c0.rodada): Carreira {
  let q = c0.copa, l = c0.liberta, e = c0.champions;
  const DATAS = datasCopa(meuPais(c0)), cs = todos(c0), jaFoi = (d: number, estou: boolean) => d < ate || (d === ate && (hojeSemMim || !estou));
  while (q.fase < FASES.length && jaFoi(DATAS[q.fase]!, !!chaveDe(q, c0.clube))) q = passarFase(q, c0.clubes, new Rng(derivar(c0.seed, 9100 + c0.ano * 10 + q.fase)));
  while (l.fase < FASES_LIB.length && jaFoi(DATAS_LIB[l.fase]!, !!hojeNaLiberta(l, c0.clube))) l = passarLiberta(l, cs, new Rng(derivar(c0.seed, 9600 + c0.ano * 10 + l.fase)));
  while (e.fase < FASES_CH.length && jaFoi(DATAS_CH[e.fase]!, !!hojeNaChampions(e, c0.clube))) e = passarChampions(e, cs, new Rng(derivar(c0.seed, 12000 + c0.ano * 10 + e.fase)));
  return q === c0.copa && l === c0.liberta && e === c0.champions ? c0 : { ...c0, copa: q, liberta: l, champions: e };
}

/** Carreira dos clubes inventados: jogador, números e dinheiro ficam; o clube vira um real da mesma divisão e o campeonato recomeça. */
function paraClubesReais(c: Carreira): Carreira | null {
  if (!c.temporada || !Array.isArray(c.historico) || !Array.isArray(c.chuteiras)) return null;
  const velho = c.clubes.find((x) => x.id === c.clube)!, clubes = novoMundo();
  const direto = clubes.find((x) => x.id === HERDEIRO[c.clube])!;
  const novo = direto.div === velho.div ? direto : clubes.filter((x) => x.div === velho.div).sort((a, b) => Math.abs(a.forca - velho.forca) - Math.abs(b.forca - velho.forca))[0]!;
  return carreiraValida({ ...c, clubes, clube: novo.id, copa: undefined as never, liberta: undefined as never, champions: undefined as never, fora: undefined as never, mundial: null, playoff: null, rodada: 0, proxAumento: 4, propostas: [], ...semPedido, noticia: { tipo: 'transferencia', a: novo.id },
    historico: c.historico.map((h) => ({ ...h, clube: HERDEIRO[h.clube] ?? novo.id })), partida: null, posJogo: null, fimTemporada: null });
}

/** Chuteira mais o que você contratou na loja. */
export function bonusDe(c: Carreira): Ficha {
  const b = chuteira(c.calcada).bonus as Partial<Ficha>, e = somaEfeitos(c.efeitos);
  return Object.fromEntries(ATRIBUTOS.map((k) => [k, lim(c.ficha[k] + (b[k] ?? 0) + e[k], 15, 99) - c.ficha[k]])) as Ficha;
}
/** O "+2" ao lado do overall: quanto os itens somam na média dos sete atributos. */
export const maisOverall = (c: Carreira): number => { const b = bonusDe(c); return Math.round(ATRIBUTOS.reduce((s, k) => s + b[k], 0) / ATRIBUTOS.length); };
/** Atributos no lance: ficha, chuteira, itens de performance e cansaço. */
export function emCampo(c: Carreira, energia = c.energia): Atributos & Ficha {
  const b = bonusDe(c);
  const cansaco = energia >= 55 ? 1 : 1 - ((55 - energia) / 55) * 0.16;
  const f = {} as Ficha;
  for (const k of ATRIBUTOS) f[k] = lim(Math.round((c.ficha[k] + b[k]) * (k === 'mentalidade' ? 1 : cansaco)), 15, 99);
  return { ...f, pe: c.pe, repertorio: c.ficha.drible + b.drible };
}

export const custoPonto = (v: number) => (v < 56 ? 1 : v < 66 ? 2 : v < 76 ? 3 : v < 86 ? 5 : 8);
export function evoluir(c: Carreira, k: Atributo): Carreira {
  const custo = custoPonto(c.ficha[k]);
  if (c.pontos < custo || c.ficha[k] >= 95) return c;
  return { ...c, pontos: c.pontos - custo, ficha: { ...c.ficha, [k]: c.ficha[k] + 1 } };
}

const vizinhos = (a: string, b: string) => { const cidade = (id: string) => clubeBase(id).cidade; return a !== b && cidade(a) === cidade(b); };
const hojeTemCopa = (c: Carreira) => (datasCopa(meuPais(c))[c.copa.fase] === c.rodada ? chaveDe(c.copa, c.clube) ?? null : null);
/** Quem você defende no próximo jogo: o clube ou a seleção. */
export const meuTime = (c: Carreira): Clube => (noTorneio(c) ? timeDe(c.torneio!, c.torneio!.eu!) : meuClube(c));
/** Por que você começaria no banco no próximo jogo. */
export const bancoHoje = (c: Carreira): Banco => (pelaSelecao(c) ? (energiaHoje(c) < VIDA.bancoEnergia ? 'cansaco' : c.torneio!.reserva ? 'reserva' : null) : banco(c, proximoJogo(c).mandante));
export function proximoJogo(c: Carreira): { rival: Clube; mandante: boolean; peso: Peso; classico: boolean; comp: Comp; fase: number } {
  const eu = meuClube(c), par = c.playoff ? null : hojeTemCopa(c), k = c.playoff?.chaves.find((x) => x.melhor === eu.id || x.pior === eu.id);
  // O Mundial só nasce depois do playoff, então ele manda mesmo com o playoff do ano ainda guardado.
  if (c.mundial) return { rival: clubeDe(todos(c), c.mundial.rivais[c.mundial.jogo]!), mandante: false, peso: 'decisivo', classico: false, comp: 'mundial', fase: c.mundial.jogo };
  if (noTorneio(c)) {
    const t = c.torneio!, x = hojeT(t, t.eu)!;
    return { rival: timeDe(t, x.find((y) => y !== t.eu)!), mandante: false, peso: 'decisivo', classico: false, comp: 'torneio', fase: t.fase };
  }
  const lib = c.playoff || DATAS_LIB[c.liberta.fase] !== c.rodada ? undefined : hojeNaLiberta(c.liberta, eu.id);
  if (lib) {
    const outro = lib.find((x) => x !== eu.id)!, fase = c.liberta.fase;
    return { rival: clubeDe(todos(c), outro), mandante: lib[0] === eu.id, peso: fase >= GRUPOS ? 'decisivo' : 'importante', classico: vizinhos(eu.id, outro), comp: 'liberta', fase };
  }
  const ch = DATAS_CH[c.champions.fase] !== c.rodada ? undefined : hojeNaChampions(c.champions, eu.id);
  if (ch) {
    const outro = ch.find((x) => x !== eu.id)!, fase = c.champions.fase;
    return { rival: clubeDe(todos(c), outro), mandante: ch[0] === eu.id, peso: fase >= LIGA_CH ? 'decisivo' : 'importante', classico: vizinhos(eu.id, outro), comp: 'champions', fase };
  }
  if (k || par) {
    const casa = k ? (c.playoff!.jogo === 0 ? k.pior : k.melhor) : par![0], outro = k ? (k.melhor === eu.id ? k.pior : k.melhor) : par!.find((x) => x !== eu.id)!;
    return { rival: c.clubes.find((x) => x.id === outro)!, mandante: casa === eu.id, peso: k || c.copa.fase >= 3 ? 'decisivo' : 'importante', classico: vizinhos(eu.id, outro), comp: k ? 'playoff' : 'copa', fase: k ? c.playoff!.jogo : c.copa.fase };
  }
  const ids = c.clubes.filter((x) => x.div === eu.div).map((x) => x.id);
  const [a, b] = rodada(ids, c.rodada, c.ano).find((j) => j.includes(eu.id))!;
  const rival = c.clubes.find((x) => x.id === (a === eu.id ? b : a))!;
  const t = classificar(c.clubes, eu.div), pos = t.indexOf(eu) + 1, posR = t.indexOf(rival) + 1;
  const faltam = rodadasDaLiga(c) - c.rodada, p = meuPais(c);
  // Título, acesso ou queda: um lugar de folga para cada lado da linha.
  const briga = (x: number) => x <= 3 || playoffEm(eu.div, x - 1, p) || sobeEm(eu.div, x - 1, p) || caiEm(eu.div, x + 1, t.length, p);
  const peso: Peso = c.rodada < 6 ? 'comum' : faltam <= 3 && briga(pos) ? 'decisivo' : briga(pos) && Math.abs(pos - posR) <= 3 ? 'importante' : 'comum';
  return { rival, mandante: a === eu.id, peso, classico: vizinhos(eu.id, rival.id), comp: 'liga', fase: c.rodada };
}

/** Finais continentais e Mundial. */
export const campoNeutro = ({ comp, fase }: { comp: Comp; fase: number }) => comp === 'mundial' || comp === 'torneio' || (comp === 'liberta' && fase === FASES_LIB.length - 1) || (comp === 'champions' && fase === FASES_CH.length - 1);
/** A energia que vale: a do próximo jogo, já com descanso e viagem. É a única que as telas mostram. */
export const energiaHoje = (c: Carreira) => energiaNoJogo(c, proximoJogo(c).mandante);
/** Quanto a decisão aperta: final é o jogo mais duro que existe, e torneio de seleção tem a régua dele. */
export function durezaDoJogo(c: Carreira): number {
  const { comp, fase, peso } = proximoJogo(c), D = T.jogo.decisao;
  if (comp === 'torneio') return T.jogo.dureza[c.torneio!.tipo] + fase * T.jogo.durezaFase;
  const fases = { copa: FASES.length, liberta: FASES_LIB.length, champions: FASES_CH.length, mundial: 2, liga: 0, playoff: 0 }[comp], faltam = fases ? fases - fase : 9;
  return faltam === 1 ? D.final : faltam === 2 ? D.semi : faltam === 3 ? D.quartas : comp === 'playoff' || (comp === 'liga' && peso === 'decisivo') ? D.reta : 0;
}
/** Você sobra tanto que o próximo rival vai pôr dois na sua marcação? */
export const marcadoPorDois = (c: Carreira): boolean => { const { rival, peso } = proximoJogo(c); return cerco({ nivel: media(c.ficha) + maisOverall(c), forcaDeles: rival.forca, peso, eu: { gols: 0 } }) >= 0.45; };
export function comecarPartida(c: Carreira): Carreira {
  const { rival, mandante, peso, comp, fase } = proximoJogo(c);
  const eu = meuTime(c), sel = pelaSelecao(c);
  // Técnico confiante e jogador em forma levantam um pouco o time.
  const sm = maisOverall(c) + media(c.ficha), dureza = durezaDoJogo(c);
  const forcaNossa = eu.forca + (sel ? 0 : (c.moral - 50) * 0.03 + (c.elenco - 60) * 0.04);
  return { ...c, posJogo: null, janela: null, partida: novaPartida({ ...(c.ano === 1 && c.rodada < T.jogo.estreiaJogos ? { estreia: true } : {}), seed: derivar(c.seed, c.ano * 100 + (comp === 'liga' ? c.rodada : { copa: 30, playoff: 40, liberta: 50, mundial: 60, champions: 70, torneio: 80 }[comp] + fase)), mata: comp === 'copa' || comp === 'mundial' || (comp === 'liberta' && fase >= GRUPOS) || (comp === 'champions' && fase >= LIGA_CH) || (comp === 'torneio' && fase >= GRUPOS_T), mandante, ...(campoNeutro({ comp, fase }) ? { neutro: true } : {}), forcaNossa, forcaDeles: rival.forca, peso, ...(dureza ? { dureza } : {}), nivel: sm, ...(energiaDoAmor(c) ? { calma: 0.25 } : {}), energia: energiaNoJogo(c, mandante), torcida: c.torcida, entra: c.desfalque ? 99 : bancoHoje(c) ? VIDA.entraAos : 0, ...(c.desfalque ? { ausente: c.desfalque.motivo } : {}), marcacao: c.fama * 0.15, ...(sel ? { elenco: ELENCO_NOVO, dez: c.torneio!.tipo !== 'clubes' && listaDe(c, c.torneio!.tipo) === 'titular' && c.dez, capitao: false } : { elenco: c.elenco, dez: c.dez, capitao: c.capitao }), posicao: c.posicao }) };
}

const copiarClubes = (l: Clube[]): Clube[] => l.map((x) => ({ ...x, elenco: x.elenco.map((j) => [...j]) }));
/** Cópia para mexer à vontade. Os elencos vão à mão: são milhares de jogadores, e a cópia genérica engasga o celular. */
function copiar(c0: Carreira): Carreira {
  const { clubes, fora, resto, ...o } = c0;
  return { ...structuredClone({ ...o, partida: null }), clubes: copiarClubes(clubes), fora: Object.fromEntries(Object.entries(fora).map(([p, l]) => [p, copiarClubes(l)])), resto: copiarClubes(resto) };
}
/** Goleador de um lance que não é seu. */
export const autor = (k: Clube, p: Partida, min: number) => quemMarca(k, derivar(p.seed, 5000 + min));
/** Quem a narração chamou de goleador é quem leva o gol na artilharia. */
function creditarNarrados(p: Partida, eu: Clube, rival: Clube, rng: Rng): void {
  let nos = p.nos - p.eu.gols, eles = p.eles;
  for (const l of p.linhas) if (l.gol && l.tipo !== 'meuGol' && l.quem !== 'neutro') { const deles = l.quem === 'eles'; if (deles ? eles > 0 : nos > 0) { creditar(deles ? rival : eu, autor(deles ? rival : eu, p, l.min)); if (deles) eles--; else nos--; } }
  golsDoTime(eu, nos, rng); golsDoTime(rival, eles, rng);
}
export function encerrarPartida(c0: Carreira): Carreira {
  const p = c0.partida!, pais = meuPais(c0), RODADAS = rodadasDe(pais);
  const c = copiar(c0);
  const { rival, mandante, classico, comp, fase } = proximoJogo(c), liga = comp === 'liga', venceu = passou(p);
  const eu = meuClube(c), rng = new Rng(derivar(p.seed, 9)), n = nota(p), fora = p.ausente;
  const outros: PosJogo['outros'] = [];
  let mata: Pick<PosJogo, 'passou' | 'pen' | 'ida' | 'premio'> = {};
  const pen0 = p.disputa ? { pen: placarPenaltis(p.disputa) } : {};
  if (comp === 'liberta') {
    const [a, b] = hojeNaLiberta(c.liberta, eu.id)!, lado = <X>(x: X, y: X): [X, X] => (mandante ? [x, y] : [y, x]), [ga, gb] = lado(p.nos, p.eles), grupo = fase < GRUPOS;
    c.liberta = passarLiberta(c.liberta, todos(c), rng, { a, b, ga, gb, pen: pen0.pen ? lado(pen0.pen[0], pen0.pen[1]) : null, passa: grupo ? '' : venceu ? eu.id : rival.id });
    outros.push(...c.liberta.resultados.at(-1)!.filter((x) => x.a !== a));
    mata = { ...(fase >= GRUPOS - 1 ? { passou: vivoNaLib(c.liberta, eu.id) } : {}), premio: venceu ? BICHO_LIB[fase]! : 0, ...pen0 };
  } else if (comp === 'champions') {
    const [a, b] = hojeNaChampions(c.champions, eu.id)!, lado = <X>(x: X, y: X): [X, X] => (mandante ? [x, y] : [y, x]), [ga, gb] = lado(p.nos, p.eles), naLiga = fase < LIGA_CH;
    c.champions = passarChampions(c.champions, todos(c), rng, { a, b, ga, gb, pen: pen0.pen ? lado(pen0.pen[0], pen0.pen[1]) : null, passa: naLiga ? '' : venceu ? eu.id : rival.id });
    outros.push(...c.champions.resultados.at(-1)!.filter((x) => x.a !== a));
    mata = { ...(fase >= LIGA_CH - 1 ? { passou: vivoNaCh(c.champions, eu.id) } : {}), premio: venceu ? BICHO_CH[fase]! : 0, ...pen0 };
  } else if (comp === 'torneio') {
    const t = c.torneio!, meu = timeDe(t, t.eu!), [a, b] = hojeT(t, t.eu)!, casa = a === meu.id, lado = <X>(x: X, y: X): [X, X] => (casa ? [x, y] : [y, x]), [ga, gb] = lado(p.nos, p.eles), grupo = fase < GRUPOS_T;
    creditarNarrados(p, meu, rival, rng);
    if (!fora) t.meus = { jogos: t.meus.jogos + 1, gols: t.meus.gols + p.eu.gols, assist: t.meus.assist + p.eu.assist };
    // Entrou bem: ganha a vaga de titular.
    if (t.reserva && !fora && n >= 7.5) t.reserva = false;
    const d = passarT(t, rng, { a, b, ga, gb, pen: pen0.pen ? lado(pen0.pen[0], pen0.pen[1]) : null, passa: grupo ? '' : venceu ? meu.id : rival.id }), vivo = vivoT(d, meu.id);
    outros.push(...d.resultados.at(-1)!.filter((x) => x.a !== a));
    c.torneio = vivo ? d : terminarT(d, rng);
    mata = { ...(fase >= GRUPOS_T - 1 ? { passou: vivo } : {}), premio: venceu ? BICHO_T[t.tipo][fase]! : 0, ...pen0 };
  } else if (comp === 'mundial') {
    c.mundial = { ...c.mundial!, jogo: fase + 1 };
    mata = { passou: venceu, premio: venceu ? BICHO_MUNDIAL[fase]! : 0, ...pen0 };
  } else if (comp === 'copa') {
    const [a, b] = hojeTemCopa(c)!, pen = p.disputa ? placarPenaltis(p.disputa) : null, lado = <X>(x: X, y: X): [X, X] => (mandante ? [x, y] : [y, x]), [ga, gb] = lado(p.nos, p.eles);
    const meu: Confronto = { a, b, ga, gb, pen: pen && lado(pen[0], pen[1]), passa: venceu ? eu.id : rival.id };
    c.copa = passarFase(c.copa, c.clubes, rng, meu);
    outros.push(...c.copa.resultados.at(-1)!.filter((x) => x.a !== a));
    mata = { passou: venceu, premio: venceu ? BICHO[fase]! : 0, ...(pen ? { pen } : {}) };
  } else if (c.playoff) {
    const chave = c.playoff.chaves.find((x) => x.melhor === eu.id || x.pior === eu.id)!, sou = chave.melhor === eu.id, [m, r] = soma(chave);
    c.playoff = passarPlayoff(c.playoff, c.clubes, rng, { chave, jogo: sou ? [p.nos, p.eles] : [p.eles, p.nos] });
    if (fase === 1) mata = { ida: sou ? [m, r] : [r, m], passou: c.playoff.chaves.map(quemSobe).includes(eu.id) };
  } else {
    if (mandante) lancarPlacar(eu, rival, p.nos, p.eles); else lancarPlacar(rival, eu, p.eles, p.nos);
    creditarNarrados(p, eu, rival, rng);
  }
  if (liga) for (const d of divisoesDe(pais)) {
    const ids = c.clubes.filter((x) => x.div === d).map((x) => x.id);
    for (const [a, b] of rodada(ids, c.rodada, c.ano)) {
      if (a === eu.id || b === eu.id) continue;
      const [ga, gb] = simularJogo(c.clubes.find((x) => x.id === a)!, c.clubes.find((x) => x.id === b)!, rng);
      if (d === eu.div) outros.push({ a, b, ga, gb });
    }
  }
  // O resto do mundo joga junto, para o ranking e as artilharias de fora andarem.
  if (liga) {
    for (const q of LISTA_PAISES) if (q !== pais) jogarAte(c.fora[q]!, Math.min(c.rodada + 1, rodadasDe(q)), c.ano, new Rng(derivar(c.seed, 14000 + c.ano * 700 + c.rodada * 10 + LISTA_PAISES.indexOf(q))));
    rodarResto(c.resto, c.rodada + 1, derivar(c.seed, 15000 + c.ano));
  }
  // Quem sai do banco recebe meio salário.
  const salario = p.entra ? Math.round(c.salario / 2) : c.salario;
  const cadaGol = valeGol(c), cadaAssist = valeAssist(c), bonus = p.eu.gols * cadaGol + p.eu.assist * cadaAssist, porJogo = c.patrocinio?.ativo && !fora ? c.patrocinio.porJogo : 0;
  const evoluiu = fora ? [] : aprenderEmCampo(c, p.eu, 90 - p.entra, n);
  const xp = fora ? 0 : Math.max(8, Math.round((n - 4) * 11)), pontos = ganharXp(c, xp), astro = craque(p), antes = { moral: c.moral, elenco: c.elenco, torcida: c.torcida, fama: c.fama }, sel = comp === 'torneio' && c0.torneio!.tipo !== 'clubes';
  c.dinheiro += salario + bonus + (mata.premio ?? 0);
  if (!fora) c.fama = lim(c.fama + (n - 6.4) * 0.7 * (eu.div === 'A' ? 1.3 : eu.div === 'B' ? 1 : 0.8) + p.eu.gols * 0.3, 0, 100);
  const saldo = Math.sign(p.nos - p.eles) || (p.disputa ? (venceu ? 1 : -1) : 0);
  // Jogo da seleção mexe com a fama, não com a relação no clube.
  if (!fora && !sel) c.moral = lim(subir(c.moral, (n - 6.6) * 1.2 + saldo * 1.5 + (astro === 'eu' ? 1.5 : 0)), 5, 100);
  // O elenco gosta de quem serve e ganha; perto de 100 cada ponto custa mais.
  const e = p.eu, laco = e.passesCertos * 1.2 + e.assist * 2.4 - (e.passes - e.passesCertos) * 1.1 + saldo * 2 - (e.passesCertos + e.assist === 0 ? 1.5 : 0);
  if (!fora && !sel) c.elenco = lim(c.elenco + (laco > 0 ? laco * 0.48 * lim((112 - c.elenco) / 50, 0.15, 1) : laco), 0, 100);
  // Gol feito perdido fica na conversa do vestiário e da arquibancada.
  if (!fora && !sel && p.eu.feitos) { const q = p.eu.feitos * (0.6 + pesoDoCraque(p)) * (saldo > 0 ? 0.4 : 1); c.elenco = lim(c.elenco - q, 0, 100); c.torcida = lim(c.torcida - q * 1.5, 0, 100); }
  if (!sel && !fora) esfriar(c);
  if (!fora && !sel) c.jogosClube++;
  c.posicao = p.posicao;
  const jogo = { gols: p.eu.gols, assist: p.eu.assist, saldo: p.nos - p.eles || (p.disputa ? saldo : 0) };
  if (!fora && !sel) reagirTorcida(c, { ...jogo, craque: astro === 'eu', classico });
  if (!fora && sel) { c.fama = lim(c.fama + 1.5 + p.eu.gols * 0.8, 0, 100); somar(c, 'jogosSelecao'); somar(c, 'golsSelecao', p.eu.gols); }
  const renda = renderPatrimonio(c, p.seed), { contas, atrasou, foi } = virarSemana(c, p.energia), patrocinio = fora ? null : andarPatrocinio(c, jogo, rng);
  if (liga && !fora) { const { jogos, notas } = naLiga(c0); c.temporada.liga = { jogos: jogos + 1, notas: notas + n }; }
  if (!fora) { c.temporada.jogos++; c.temporada.notas += n; }
  c.temporada.gols += p.eu.gols; c.temporada.assist += p.eu.assist;
  if (!liga) c.temporada.fora = (c.temporada.fora ?? 0) + p.eu.gols;
  if (!fora) contarMarcas(c, p, n, astro === 'eu', classico);
  if (liga) c.rodada++;
  c.noticia = { tipo: fora ? 'ausente' : astro === 'eu' ? 'craque' : n >= 7 ? 'bem' : n < 5.3 ? 'mal' : 'normal', a: rival.id, n: p.eu.gols };
  if (comp === 'copa') {
    c.noticia = { tipo: !venceu ? 'copaCaiu' : fase === FASES.length - 1 ? 'copaCampeao' : 'copaPassou', a: rival.id, n: fase };
    if (venceu) { somar(c, 'mata'); c.fama = lim(c.fama + 1 + fase * 0.5, 0, 100); }
    if (campeao(c.copa) === eu.id) { somar(c, pais === 'BR' ? 'copas' : 'copasFora'); c.temporada.copa = true; c.fama = lim(c.fama + 6, 0, 100); c.torcida = lim(c.torcida + 12, 0, 100); }
  } else if (comp === 'playoff') c.noticia = { tipo: 'playoffIda', a: rival.id };
  else if (comp === 'liberta') {
    const passei = mata.passou, taca = campeaoLib(c.liberta) === eu.id;
    c.noticia = { tipo: passei === undefined ? 'libGrupo' : !passei ? 'libCaiu' : taca ? 'libCampeao' : 'libPassou', a: rival.id, n: fase };
    if (venceu) c.fama = lim(c.fama + 1 + fase * 0.6, 0, 100);
    if (taca) { somar(c, 'libertas'); c.temporada.liberta = true; c.fama = lim(c.fama + 10, 0, 100); c.torcida = lim(c.torcida + 15, 0, 100); }
  } else if (comp === 'champions') {
    const passei = mata.passou, taca = campeaoCh(c.champions) === eu.id;
    c.noticia = { tipo: passei === undefined ? 'chLiga' : !passei ? 'chCaiu' : taca ? 'chCampeao' : 'chPassou', a: rival.id, n: fase };
    if (venceu) c.fama = lim(c.fama + 1 + fase * 0.6, 0, 100);
    if (taca) { somar(c, 'orelhudas'); c.temporada.champions = true; c.fama = lim(c.fama + 12, 0, 100); c.torcida = lim(c.torcida + 15, 0, 100); }
  } else if (comp === 'mundial') {
    c.noticia = { tipo: !venceu ? 'mundialCaiu' : fase ? 'mundialCampeao' : 'mundialPassou', a: rival.id };
    if (venceu && fase) { somar(c, 'mundiais'); c.temporada.mundial = true; c.fama = lim(c.fama + 12, 0, 100); c.torcida = lim(c.torcida + 20, 0, 100); }
  }
  else if (comp === 'torneio') {
    const t = c.torneio!, taca = campeaoT(t) === t.eu;
    c.noticia = { tipo: mata.passou === undefined ? 'torGrupo' : !mata.passou ? 'torCaiu' : taca ? 'torCampeao' : 'torPassou', a: rival.id, n: fase, torneio: t.tipo };
    if (venceu) c.fama = lim(c.fama + 1 + fase * 0.6, 0, 100);
    if (taca) { somar(c, t.tipo === 'america' ? 'copasAmerica' : t.tipo === 'copa' ? 'copasMundo' : 'mundiaisClubes'); c.temporada.torneio = t.tipo; c.fama = lim(c.fama + (t.tipo === 'copa' ? 25 : 12), 0, 100); if (!sel) c.torcida = lim(c.torcida + 20, 0, 100); }
  }
  const acabou = fora ? [] : andarEfeitos(c);
  const marco = sel ? null : bracadeira(c);
  const extrato: Ganho[] = [
    { tipo: 'salario', valor: salario }, { tipo: 'gols', n: p.eu.gols, cada: cadaGol, valor: p.eu.gols * cadaGol }, { tipo: 'assist', n: p.eu.assist, cada: cadaAssist, valor: p.eu.assist * cadaAssist },
    ...([['bicho', mata.premio ?? 0], ['patrocinio', porJogo], ['meta', patrocinio?.premio ?? 0], ['aluguel', renda.aluguel], ['contas', -contas]] as [TipoGanho, number][]).filter(([, v]) => v).map(([tipo, valor]) => ({ tipo, valor })),
  ];
  c.posJogo = { rival: rival.id, nos: p.nos, eles: p.eles, nota: n, partes: partesDaNota(p), craque: astro, eu: p.eu, pontos, xp, moral: Math.round(c.moral) - Math.round(antes.moral), elenco: Math.round(c.elenco) - Math.round(antes.elenco), torcida: Math.round(c.torcida) - Math.round(antes.torcida), salario, bonus, contas, atrasou, patrocinio, conquistas: [], reserva: p.entra > 0 && !fora, ...(fora ? { ausente: fora } : {}), ...(foi ? { foi } : {}), ...(renda.rende ? { rende: renda.rende } : {}), ...(marco ? { marco } : {}), ...(acabou.length ? { acabou } : {}), comp, fase, ...mata, extrato, saldo: c.dinheiro, evoluiu, outros, ...(sel ? { time: c0.torneio!.eu!, fama: Math.round(c.fama) - Math.round(antes.fama) } : {}), ...(comp === 'torneio' ? { torneio: c0.torneio!.tipo } : {}) };
  // O jogo que consagra: a final, ou a rodada em que ninguém mais alcança.
  const taca = comp === 'liga' ? campeaoCerto(c.clubes, eu.div, RODADAS) === eu.id && campeaoCerto(c0.clubes, eu.div, RODADAS) !== eu.id
    : comp === 'copa' ? campeao(c.copa) === eu.id : comp === 'liberta' ? campeaoLib(c.liberta) === eu.id : comp === 'champions' ? campeaoCh(c.champions) === eu.id : comp === 'mundial' ? venceu && fase === 1 : comp === 'torneio' && campeaoT(c.torneio!) === c.torneio!.eu;
  if (taca) {
    const s = comp === 'torneio' ? c.torneio!.meus : comp === 'liga' ? { gols: naLiga(c).gols, assist: p.eu.assist } : p.eu;
    c.posJogo.campeao = { comp, pais, div: eu.div, ...(comp === 'torneio' ? { torneio: c.torneio!.tipo } : {}), gols: s.gols, assist: s.assist, campanha: comp === 'torneio' || comp === 'liga' };
  }
  c.propostas = c.propostas.filter((q) => q.validade > c.rodada && c.rodada < RODADAS);
  const pos = c.rodada < RODADAS ? 0 : classificar(c.clubes, eu.div).indexOf(eu) + 1;
  if (liga && playoffEm(eu.div, pos, pais)) { c.playoff = novoPlayoff(c.clubes); c.noticia = { tipo: 'playoff', n: pos }; }
  const playoffFeito = !c.playoff || c.playoff.jogo > 1;
  // As copas de quem não é você terminam aqui: o Mundial e as vagas dependem dos campeões.
  if (liga && c.rodada >= RODADAS) { const f = andarCopa(c, true, 99); c.copa = f.copa; c.liberta = f.liberta; c.champions = f.champions; }
  // Campeão da América ou da Europa joga o Mundial depois de tudo.
  if (c.rodada >= RODADAS && playoffFeito && !c.mundial && [campeaoLib(c.liberta), campeaoCh(c.champions)].includes(eu.id)) { c.mundial = novoMundial(rng, (pais === 'BR' ? campeaoCh(c.champions) : campeaoLib(c.liberta))!); if (comp === 'liga') c.noticia = { tipo: 'mundialVai' }; }
  const mundialFeito = !c.mundial || c.mundial.jogo > 1 || (comp === 'mundial' && !venceu);
  // Com playoff ou Mundial pela frente ninguém negocia.
  if (playoffFeito && mundialFeito) {
    responderPedido(c, rng);
    if (liga || c.rodada >= RODADAS) sortearPropostas(c, rng);
    if (c.rodada >= RODADAS) fecharTemporada(c, rng);
  }
  if (c.fimTemporada && (c.fimTemporada.premio || c.fimTemporada.premioMetas || c.fimTemporada.mundo?.premio)) { c.posJogo = { ...c.posJogo, extrato: [...extrato, ...c.fimTemporada.premios!.map(({ tipo, valor }): Ganho => ({ tipo: tipo === 'artilheiro' || tipo === 'melhor' ? tipo : 'titulo', valor })), ...([['metas', c.fimTemporada.premioMetas], ['mundo', c.fimTemporada.mundo?.premio]] as const).flatMap(([tipo, valor]): Ganho[] => (valor ? [{ tipo, valor }] : []))], saldo: c.dinheiro }; }
  if (c.desfalque) c.desfalque = c.fimTemporada || c.desfalque.jogos <= 1 ? null : { ...c.desfalque, jogos: c.desfalque.jogos - 1 };
  if (liga && c.rodada === PAUSA) abrirTorneio(c);
  // No torneio a cabeça está no próximo jogo: nada de dilema.
  const r = conferir(andarCopa(noTorneio(c) ? c : talvezDilema(c)));
  r.posJogo = { ...r.posJogo!, conquistas: r.conquistas.slice(c0.conquistas.length) };
  return r;
}

function contarMarcas(c: Carreira, p: Partida, n: number, craqueEu: boolean, classico: boolean): void {
  const e = p.eu, ganhou = p.nos > p.eles;
  somar(c, 'jogos'); contarLances(c, e);
  if (ganhou) somar(c, 'vitorias');
  if (ganhou && classico) somar(c, 'classicos');
  if (n >= 10) somar(c, 'notas10');
  if (craqueEu) somar(c, 'craques');
  if (partesDaNota(p).some((x) => x.item === 'limpo')) somar(c, 'semErro');
}

/** Camisa 10 e faixa de capitão vêm com tempo de casa e confiança, e podem ir embora. */
function bracadeira(c: Carreira): Marco | null {
  const tem = (q: typeof PARA_DEZ) => c.jogosClube >= q.jogos && c.elenco >= q.elenco && c.moral >= q.moral;
  if (c.reserva) {
    if (c.moral < VIDA.titularMoral && c.jogosClube < VIDA.titularJogos) return null;
    c.reserva = false;
    return 'titular';
  }
  if (!c.dez && tem(PARA_DEZ)) { c.dez = true; c.noticia = { tipo: 'dez' }; return 'dez'; }
  if (c.dez && !c.capitao && tem(PARA_FAIXA)) { c.capitao = true; c.noticia = { tipo: 'capitao' }; return 'capitao'; }
  if (c.capitao && c.elenco < 60) { c.capitao = false; c.noticia = { tipo: 'perdeuFaixa' }; return 'perdeuFaixa'; }
  return null;
}

/** No mesmo país ninguém oferece menos do que você ganha; de fora, vale a tabela de lá. */
const ofertaDe = (c: Carreira, k: Clube, rng: Rng) => Math.max(paisDe(k.id) === meuPais(c) ? Math.round((c.salario * 1.1) / 10) * 10 : 0, Math.round((salarioDe(k) * rng.entre(0.95, 1.3)) / 10) * 10);
/** Quem vem buscar você em outro país, ou entre os grandes, paga luvas: alguns salários na assinatura. */
export const LUVAS = { fora: 8, grande: 4, gigante: 84 };
export const luvasDe = (c: Carreira, k: Clube, salario: number) => Math.round((salario * ((paisDe(k.id) !== meuPais(c) && paisDe(k.id) !== 'BR' ? LUVAS.fora : 0) + (k.forca >= LUVAS.gigante ? LUVAS.grande : 0))) / 100) * 100;
const oferta = (c: Carreira, k: Clube, rng: Rng) => { const salario = ofertaDe(c, k, rng), luvas = luvasDe(c, k, salario); return { salario, ...(luvas ? { luvas } : {}) }; };
const janelaDe = (rodada: number) => JANELAS.find(([a, z]) => rodada >= a - 1 && rodada <= z);
/** Dá para assinar com outro clube agora? Vale até antes da rodada seguinte à última da janela. */
export const podeTrocar = (c: Carreira) => !!janelaDe(c.rodada);
/** Dá para se oferecer? A resposta vem um jogo depois, ainda a tempo de assinar. */
export const janelaAberta = (c: Carreira) => { const j = janelaDe(c.rodada); return !!j && c.rodada < j[1]; };
/** A próxima janela que abre neste campeonato, se houver. */
export const proximaJanela = (c: Carreira) => JANELAS.find(([a]) => a - 1 > c.rodada) ?? null;
/** Última rodada em que a janela de agora aceita pedido. */
export const fimDaJanela = (c: Carreira) => janelaDe(c.rodada)?.[1] ?? 0;
const validadeDe = (c: Carreira) => (janelaDe(c.rodada)?.[1] ?? c.rodada) + 1;

/** Pede para jogar em outro clube. O técnico de agora fica sabendo. */
export function candidatar(c: Carreira, id: string): Carreira {
  const k = acharClube(c, id);
  if (!k || !janelaAberta(c) || c.playoff || c.mundial || presoNoTorneio(c) || c.candidatura || c.rodada < c.proxCandidatura || c.propostas.some((p) => p.clube === id) || !['titular', 'reserva'].includes(interesse(c, k).tipo)) return c;
  return { ...c, candidatura: id, proxCandidatura: c.rodada + 1, moral: lim(c.moral - 5, 5, 100), noticia: { tipo: 'pediu', a: id } };
}
function responderPedido(c: Carreira, rng: Rng): void {
  const k = c.candidatura ? acharClube(c, c.candidatura) : undefined;
  c.candidatura = null;
  if (!k || k.id === c.clube) return;
  if (!podeTrocar(c)) { c.noticia = { tipo: 'pediuNao', a: k.id }; return; }
  const { tipo } = interesse(c, k), d = vistoPeloMercado(c) - exige(k.forca);
  const sim = tipo === 'titular' || (tipo === 'reserva' && rng.next() < 0.75 + d * 0.12);
  c.noticia = { tipo: sim ? 'pediuSim' : 'pediuNao', a: k.id };
  if (!sim) return;
  const reserva = tipo === 'reserva', salario = Math.round((salarioDe(k) * (reserva ? 0.8 : 1.05)) / 10) * 10;
  c.propostas = [{ clube: k.id, salario, validade: validadeDe(c), reserva, pedida: true }, ...c.propostas].slice(0, 2);
}
/** Ficar agrada à torcida e ao técnico, menos quando foi você quem pediu para sair. */
export function recusarProposta(c: Carreira, i: number): Carreira {
  const q = c.propostas[i];
  if (!q) return c;
  const d = { ...c, propostas: c.propostas.filter((_, k) => k !== i) };
  if (q.pedida) return d;
  return conferir({ ...d, moral: subir(c.moral, VIDA.fidelidade.moral), torcida: subir(c.torcida, VIDA.fidelidade.torcida), noticia: { tipo: 'ficou', a: q.clube } });
}

/** Janela do fim do ano: enche a lista até `max` clubes, daqui e de fora. */
export function sondar(c: Carreira, rng: Rng, max: number): void {
  for (let i = 0; i < 2; i++) sondarFora(c, rng, max);
  const v = vistoPeloMercado(c), eu = meuClube(c);
  // Aqui também aparece clube do mesmo nível: mudar de ares sem subir é uma escolha.
  const alvo = c.clubes.filter((x) => x.id !== c.clube && !c.propostas.some((p) => p.clube === x.id) && x.div.charCodeAt(0) - eu.div.charCodeAt(0) <= 1 && x.forca >= eu.forca - 5 && exige(x.forca) <= v).sort((a, b) => b.forca - a.forca).slice(0, 10);
  while (alvo.length && c.propostas.length < max) { const q = alvo.splice(rng.inteiro(0, alvo.length - 1), 1)[0]!; c.propostas.push({ clube: q.id, ...oferta(c, q, rng), validade: validadeDe(c) }); }
}

/** Um clube de outro país pode aparecer nas duas janelas. Quanto mais fama, mais longe seu nome chega. */
function sondarFora(c: Carreira, rng: Rng, max = 2): void {
  if (c.propostas.length >= max || rng.next() > 0.15 + c.fama * 0.006) return;
  const v = vistoPeloMercado(c), eu = meuClube(c), daqui = meuPais(c);
  const porPais = LISTA_PAISES.filter((p) => p !== daqui).map((p) => c.fora[p]!
    // Para a Europa vai quem sobe ou fica no mesmo nível; o Brasil aceita de volta quem desce um pouco.
    .filter((x) => x.div === 'A' && exige(x.forca) <= v && x.forca >= eu.forca - (paisDe(x.id) === 'BR' ? 14 : daqui === 'BR' ? 2 : -2) && !c.propostas.some((y) => y.clube === x.id))).filter((l) => l.length);
  if (!porPais.length) return;
  // Primeiro o país, para todos terem vez; depois um dos mais fortes que servem.
  const o = porPais[rng.inteiro(0, porPais.length - 1)]!.sort((a, b) => b.forca - a.forca).slice(0, 6), q = o[rng.inteiro(0, o.length - 1)]!;
  c.propostas.push({ clube: q.id, ...oferta(c, q, rng), validade: validadeDe(c) });
}
function sortearPropostas(c: Carreira, rng: Rng): void {
  const fim = c.rodada >= rodadasDaLiga(c), janela = c.rodada === JANELAS[1][0] - 1 || fim;
  if (!fim && !podeTrocar(c)) return;
  if (janela) sondarFora(c, rng);
  const chance = janela ? 0.9 : c.rodada >= JANELAS[1][0] ? 0.25 : 0.1;
  if (rng.next() > chance || c.propostas.length >= 2) return;
  const v = vistoPeloMercado(c), eu = meuClube(c);
  const alvo = c.clubes.filter((x) => x.id !== c.clube && !c.propostas.some((p) => p.clube === x.id) && x.forca >= eu.forca + 2 && exige(x.forca) <= v);
  if (!alvo.length) return;
  const n = janela ? Math.min(2, alvo.length) : 1;
  for (let i = 0; i < n && c.propostas.length < 2; i++) {
    const q = alvo.splice(rng.inteiro(0, alvo.length - 1), 1)[0]!;
    c.propostas.push({ clube: q.id, ...oferta(c, q, rng), validade: validadeDe(c) });
  }
}

export function aceitarProposta(c0: Carreira, i: number): Carreira {
  const q = c0.propostas[i];
  if (!q || !podeTrocar(c0) || c0.playoff || c0.mundial || presoNoTorneio(c0)) return c0;
  const novo = paisDe(q.clube), velho = meuPais(c0);
  if (novo !== velho) {
    // A liga de lá alcança a sua rodada, e a de cá segue sem você.
    const clubes = copiarClubes(c0.fora[novo]!), fora = { ...c0.fora, [velho]: c0.clubes };
    delete fora[novo];
    jogarAte(clubes, c0.rodada, c0.ano, new Rng(derivar(c0.seed, 13000 + c0.ano * 10 + LISTA_PAISES.indexOf(novo))));
    c0 = { ...c0, clubes, fora, passaporte: [...new Set([...c0.passaporte, novo])], copa: novaCopa(clubes, new Rng(derivar(c0.seed, 9000 + c0.ano))), temporada: { ...c0.temporada, fora: c0.temporada.gols, liga: { jogos: 0, notas: 0 } } };
  }
  const assinado = conferir(andarCopa({ ...c0, dinheiro: c0.dinheiro + (q.luvas ?? 0), clube: q.clube, salario: q.salario, propostas: [], candidatura: null, reserva: !!q.reserva, moral: q.reserva ? 44 : 50, elenco: ELENCO_NOVO, torcida: vizinhos(c0.clube, q.clube) ? VIDA.torcidaTraido : VIDA.torcidaNova, jejum: 0, jogosClube: 0, dez: false, capitao: false, proxAumento: c0.rodada + 6, noticia: { tipo: novo === velho ? 'transferencia' : 'exterior', a: q.clube } }));
  return { ...assinado, metas: novasMetas(assinado) };
}

export function pedirAumento(c: Carreira): Carreira {
  if (c.rodada < c.proxAumento) return c;
  const t = c.temporada, m = t.jogos ? t.notas / t.jogos : 6;
  const rng = new Rng(derivar(c.seed, 7000 + c.ano * 100 + c.rodada));
  const sim = rng.next() < lim((m - 6.1) * 0.6 + (c.moral - 50) / 200 + 0.15, 0.05, 0.95) && c.salario < salarioDe(meuClube(c)) * 3;
  const salario = sim ? Math.round((c.salario * rng.entre(1.2, 1.4)) / 10) * 10 : c.salario;
  return { ...c, salario, moral: lim(c.moral + (sim ? 2 : -7), 5, 100), proxAumento: c.rodada + 6, noticia: { tipo: sim ? 'aumentoSim' : 'aumentoNao', n: salario } };
}

export function comprar(c: Carreira, id: string): Carreira {
  const q = chuteira(id);
  if (c.chuteiras.includes(id)) return { ...c, calcada: id };
  if (c.dinheiro < q.preco) return c;
  return { ...c, dinheiro: c.dinheiro - q.preco, chuteiras: [...c.chuteiras, id], calcada: id };
}

/** Copa de um país que correu sem você, só para saber o campeão. */
function copaInteira(cs: Clube[], rng: Rng): Copa {
  let q = novaCopa(cs, rng);
  while (q.fase < FASES.length) q = passarFase(q, cs, rng);
  return q;
}
function fecharTemporada(c: Carreira, rng: Rng): void {
  const eu = meuClube(c), div = eu.div, pos = classificar(c.clubes, div).indexOf(eu) + 1, t = c.temporada, pais = meuPais(c);
  // As outras ligas terminam o ano antes de alguém distribuir vaga.
  for (const p of LISTA_PAISES) if (p !== pais) jogarAte(c.fora[p]!, rodadasDe(p), c.ano, rng);
  const liga = (p: Pais) => (p === pais ? c.clubes : c.fora[p]!), br = liga('BR');
  const brasil = vagasBrasil(br, [campeaoLib(c.liberta), campeao(pais === 'BR' ? c.copa : copaInteira(br, rng))]);
  const europa = vagasEuropa(Object.fromEntries(EUROPEUS.map((p) => [p, liga(p)])) as Record<PaisEuropeu, Clube[]>, campeaoCh(c.champions));
  // Metas e melhor do mundo olham a temporada como ela terminou.
  const metas = andamento(c), bonusMetas = premioMetas(c, metas), feitas = metas.filter((m) => m.ok).length;
  const todosJ = corrida(c), lugar = todosJ.findIndex((x) => x.eu) + 1, podio = todosJ.slice(0, 3), premioMundo = MUNDO.premio[lugar - 1] ?? 0;
  const veioDoPlayoff = !!c.playoff, acessos = (p: Pais) => (p !== 'BR' ? [] : c.playoff ? c.playoff.chaves.map(quemSobe) : simularPlayoffs(br, rng));
  const naoZerou = { ...c, clubes: copiarClubes(c.clubes) };
  const { sobem, caem } = virarTemporada(c.clubes, rng, acessos(pais), pais);
  for (const p of LISTA_PAISES) if (p !== pais) virarTemporada(c.fora[p]!, rng, acessos(p), p);
  envelhecer(c.resto, rng); zerar(c.resto);
  c.mudancas = mercado(todos(c), rng);
  const titulo = pos === 1, subiu = sobem.includes(eu.id), caiu = caem.includes(eu.id);
  const { premios, artilheiro, melhor } = premiosDoAno(naoZerou, div, subiu), premio = premios.reduce((s, x) => s + x.valor, 0);
  c.historico.push({ ano: c.ano, clube: eu.id, div, pos, jogos: t.jogos, gols: t.gols, assist: t.assist, media: t.jogos ? Math.round((t.notas / t.jogos) * 10) / 10 : 0, titulo, ...(t.copa ? { copa: true } : {}), ...(t.liberta ? { liberta: true } : {}), ...(t.mundial ? { mundial: true } : {}), ...(t.champions ? { champions: true } : {}), ...(t.torneio ? { torneio: t.torneio } : {}), ...(artilheiro.eu ? { artilheiro: true } : {}), ...(melhor.eu ? { melhor: true } : {}), ...(metas.length ? { metas: [feitas, metas.length] as [number, number] } : {}), ...(lugar <= MUNDO.lista ? { mundo: lugar } : {}) });
  c.dinheiro += premio + bonusMetas + premioMundo;
  const salto = saltoDoAno(c, c.historico.at(-1)!);
  if (salto) c.ficha = Object.fromEntries(ATRIBUTOS.map((k) => [k, Math.max(c.ficha[k], Math.min(TETO, c.ficha[k] + salto))])) as Ficha;
  if (metas.length) {
    const perdeu = metas.length - feitas;
    c.moral = lim(c.moral - perdeu * META.moral, 5, 100); c.torcida = lim(c.torcida - perdeu * META.torcida, 0, 100);
    if (!perdeu) somar(c, 'metasCheias');
  }
  if (lugar <= MUNDO.lista) { somar(c, 'listaMundo'); c.fama = lim(c.fama + (MUNDO.fama[lugar - 1] ?? 3), 0, 100); }
  if (lugar === 1) somar(c, 'melhorMundo');
  for (const x of premios) if (x.tipo === 'artilheiro' || x.tipo === 'melhor') { somar(c, x.tipo === 'artilheiro' ? 'artilharias' : 'melhores'); c.fama = lim(c.fama + 4, 0, 100); c.torcida = lim(c.torcida + 4, 0, 100); }
  c.idade++; c.ano++; c.rodada = 0; c.proxAumento = 4; c.proxCandidatura = 0; c.energia = tetoEnergia(c);
  if (titulo) { c.fama = lim(c.fama + 8, 0, 100); c.torcida = lim(c.torcida + 12, 0, 100); }
  if (subiu) { somar(c, 'acessos'); c.torcida = lim(c.torcida + 6, 0, 100); }
  // As pernas pesam a partir dos 31.
  const declinio = c.idade >= 31;
  if (declinio) for (const k of ['velocidade', 'forca', 'drible'] as const) c.ficha[k] = Math.max(30, c.ficha[k] - rng.inteiro(1, c.idade >= 34 ? 4 : 3));
  c.temporada = { jogos: 0, gols: 0, assist: 0, notas: 0 };
  c.playoff = null; c.copa = novaCopa(c.clubes, new Rng(derivar(c.seed, 9000 + c.ano)));
  c.mundial = null; c.liberta = novaLiberta(brasil, new Rng(derivar(c.seed, 9500 + c.ano)));
  c.champions = novaChampions(europa, todos(c), new Rng(derivar(c.seed, 9700 + c.ano)));
  c.propostas.forEach((p) => { p.validade = validadeDe(c); });
  c.metas = novasMetas(c);
  c.fimTemporada = { metas, premioMetas: bonusMetas, mundo: { pos: lugar, podio, premio: premioMundo }, salto, pos, div, titulo, subiu, caiu, premio, declinio, copa: !!t.copa, playoff: veioDoPlayoff, liberta: !!t.liberta, mundial: !!t.mundial, champions: !!t.champions, ...(t.torneio ? { torneio: t.torneio } : {}), vaga: brasil.includes(eu.id) || europa.includes(eu.id), premios, artilheiro, melhor };
  c.noticia = { tipo: 'temporada', n: pos };
  if (c.idade >= IDADE_FIM) { c.aposentado = true; c.propostas = []; } else abrirJanela(c, rng);
}

export function totais(c: Carreira): { jogos: number; gols: number; assist: number; titulos: number } {
  const h = c.historico, t = c.temporada, s = (f: (x: Temporada) => number) => h.reduce((a, x) => a + f(x), 0);
  return { jogos: s((x) => x.jogos) + t.jogos, gols: s((x) => x.gols) + t.gols, assist: s((x) => x.assist) + t.assist, titulos: s((x) => Number(x.titulo) + Number(!!x.copa) + Number(!!x.liberta) + Number(!!x.mundial) + Number(!!x.champions) + Number(!!x.torneio)) + Number(!!t.torneio) + Number(!!t.copa) + Number(!!t.liberta) + Number(!!t.mundial) + Number(!!t.champions) };
}

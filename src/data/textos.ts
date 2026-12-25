import type { Noticia } from '../core/carreira';
import { artigo, comArtigo, deQuem } from './clubes';
import { FASES_T, NOME_T } from '../core/torneio';
import { PAISES, type Pais } from './europa';
import { FASES_CH } from '../core/champions';
import { FASES } from '../core/copa';
import { FASES_LIB } from '../core/liberta';
import type { TipoLinha } from '../core/partida';

/** {eu} jogador, {nos} e {eles} clubes, {colega} e {rival} goleadores de cada lado. */
const LINHAS: Record<TipoLinha, string[]> = {
  inicio: ['Bola rolando! {nos} e {eles} em campo.'],
  ritmo: ['{eu} se poupa: vai participar menos.', '{eu} joga no ritmo do time.', '{eu} pede todas as bolas!'],
  posse: ['{time} gira a bola de um lado para o outro. Ninguém abre espaço.', 'Jogo truncado no meio. Falta atrás de falta.', '{time} esfria a partida e chama o adversário.', 'A arquibancada reclama. {time} só toca para trás.', '{nome} volta até o meio para buscar jogo.'],
  ataque: ['{nome} arranca pela ponta e deixa um para trás...', 'Escanteio para {time}. A área está cheia...', '{nome} recebe de costas, gira e encara a zaga...', 'Roubada de bola! {time} parte com três contra dois...', 'Lançamento longo, {nome} ganha na corrida...', 'Tabela rápida na entrada da área, {nome} se apresenta...', 'Falta perigosa para {time}. {nome} ajeita a bola...'],
  perigo: ['... e bate cruzado! A bola passa raspando a trave!', '... no travessão! O estádio inteiro põe a mão na cabeça!', '... chute forte! O zagueiro tira em cima da linha!', '... sai na cara do gol e manda por cima! Inacreditável!'],
  defesa: ['... mas o goleiro voa e espalma! Que defesa!', '... e finaliza fraco. Fácil para o goleiro.', '... mas o zagueiro se joga na bola e salva.', '... e a defesa afasta de qualquer jeito.', '... mas demora demais e perde a chance. Que desperdício.'],
  golNosso: ['GOL! {colega} aparece na área e marca!', 'GOL! {colega} chuta de fora e acerta o canto!', 'GOL! De cabeça, {colega}, no escanteio!', 'GOL! {colega} aproveita a sobra!'],
  golDeles: ['Gol de {eles}. {rival} não perdoa.', 'Gol de {eles}. A zaga parou e {rival} marcou.', 'Gol de {eles}, em cobrança de falta de {rival}.', 'Gol de {eles}. {rival} de cabeça.'],
  embalo: ['O time sobe em bloco. {colega} bate e o goleiro espalma!', 'A jogada chega na ponta, o cruzamento passa por todo mundo!', '{colega} recebe na área, gira e manda para fora.'],
  golEmbalo: ['GOL! Começou no pé de {eu} e terminou no de {colega}!', 'GOL! {eu} abriu o caminho e {colega} fechou a conta!'],
  passeMeio: ['{eu} acha o passe no meio e o time sai para o ataque!', 'Que visão de {eu}! A marcação ficou para trás.', '{eu} vira o jogo e abre o campo.'],
  dribleMeio: ['{eu} deixa um no chão no meio-campo e arranca!', 'Drible curto de {eu}, e o campo se abre!'],
  pedalada: ['{eu} pedala, o marcador cai na conversa e fica para trás!', 'Pedalada de {eu}! A torcida já se levanta.'],
  caneta: ['CANETA de {eu}! Passou no meio das pernas!', 'Entre as pernas! Que maldade de {eu}!'],
  carretilha: ['CARRETILHA de {eu}! A bola passou por cima dos dois!', '{eu} rola a bola na perna e joga por cima do marcador!'],
  carretilha2: ['{eu} prende a bola nos pés e puxa por cima! Carretilha de Neymar!', 'Que ousadia de {eu}! Carretilha com as duas pernas e o marcador só olhou!'],
  elastico: ['ELÁSTICO de {eu}! A bola foi e voltou, e o marcador só foi!', 'Que elástico de {eu}! Entortou o zagueiro!'],
  roleta: ['{eu} gira em cima da bola e sai jogando. Que roleta!', 'ROLETA de {eu}! O marcador ficou rodando.'],
  chapeu: ['CHAPÉU de {eu}! Por cima da cabeça do marcador!', 'Lençol de {eu}! O estádio inteiro grita olé!'],
  erreiMeio: ['{eu} perde a bola no meio-campo. Perigo!', 'Roubaram a bola de {eu} no meio.'],
  intervalo: ['Intervalo. O técnico pede mais calma no último passe.', 'Fim do primeiro tempo. Água, conversa e volta.'],
  fim: ['Apita o árbitro. Fim de jogo!'],
  banco: ['{eu} começa no banco hoje.', '{eu} veste o colete e senta no banco.'],
  lesao: ['{eu} está machucado e vê o jogo da tribuna.', 'Sem {eu}, entregue ao departamento médico.'],
  suspenso: ['{eu} está afastado e nem foi relacionado.', 'Sem {eu}, que cumpre afastamento.'],
  entrou: ['Substituição! {eu} vai para o jogo.', 'O técnico chama, e {eu} entra em campo.'],
  chance: ['A bola chega em {eu}!', '{eu} pede e recebe!', 'Sobrou para {eu}!', 'Olha {eu} com espaço!'],
  meuGol: ['GOOOL! {eu} balança a rede!', 'GOL DE {eu}! A torcida grita o nome!', 'GOLAÇO de {eu}! Ninguém segura!'],
  minhaAssist: ['GOL! {eu} serviu e o companheiro guardou!', 'GOL! Metade é de {eu}, que passe!'],
  errei: ['{eu} perde a chance.', 'Não foi dessa vez, {eu}.', '{eu} lamenta com as mãos na cabeça.'],
  quase: ['Quase! {eu} fica no detalhe.', 'Por pouco {eu} não marca!'],
  impedido: ['{eu} lança, mas a bandeira sobe: impedimento.', 'Passe atrasado de {eu}. O companheiro já estava impedido.'],
  bomPasse: ['Belo passe de {eu}, mas o companheiro desperdiça.', '{eu} deixou na cara do gol. Faltou capricho lá na frente.'],
  fila: ['{eu} passa por um, passa por outro, e a torcida levanta!', 'Fila indiana de {eu}: quem veio, ficou!', 'Que arrancada de {eu}, deixando gente no chão!'],
  bomDrible: ['{eu} deixa o marcador no chão!'],
  golSobra: ['GOL! {eu} chutou, o goleiro soltou e {colega} guardou!', 'GOL! Na sobra do chute de {eu}, {colega} empurra!'],
  contra: ['{eles} sai em velocidade, mas a zaga chega.', 'Contra-ataque de {eles}! O goleiro salva.', '{rival} carrega sozinho e chuta para fora. Ufa!'],
  golContra: ['Gol de {eles}. Bola perdida, contra-ataque, {rival} não perdoa.', 'Gol de {eles}! Pegou a defesa aberta depois do erro.'],
  penaltis: ['Empate no tempo normal. A vaga vai para os pênaltis!'],
  penNosso: ['{nome} bate firme. Gol!', '{nome} desloca o goleiro e marca.', 'No canto! {nome} converte.'],
  penNossoNao: ['{nome} para no goleiro!', '{nome} manda por cima. Que pena!', '{nome} acerta a trave!'],
  penDeles: ['{nome} converte para {eles}.', '{nome} bate no meio e marca.'],
  penDelesNao: ['Defendeu! {nome} para no nosso goleiro!', '{nome} isola! A torcida explode!'],
  penMinha: ['Agora é você, {eu}. Só o goleiro na frente.'],
  penMeu: ['{eu} converte com categoria!', 'Gol de {eu}! Nervos de aço!'],
  penMeuNao: ['{eu} perde a cobrança.', 'O goleiro pega o pênalti de {eu}.'],
  cerco: ['{eles} colocou dois na marcação de {eu}. Vai sobrar espaço para os companheiros.', 'Marcação dobrada em {eu} desde o começo.'],
  abalo: ['O time sentiu o erro de {eu}. {eles} cresce no jogo.', 'Silêncio no banco. Quando {eu} erra, {eles} acredita.'],
  grito: ['{eu} junta o time e pede raça! A torcida vem junto.'],
};
export type FimCobranca = 'gol' | 'defesa' | 'cima' | 'trave';
/** Como a cobrança perdida acaba no campinho: igual ao que a frase conta. */
export const fimCobranca = (tipo: TipoLinha, n: number): FimCobranca =>
  tipo === 'penNossoNao' ? (['defesa', 'cima', 'trave'] as const)[n % 3]! : tipo === 'penDelesNao' ? (['defesa', 'cima'] as const)[n % 2]! : tipo === 'penMeuNao' ? 'defesa' : 'gol';
export function textoLinha(tipo: TipoLinha, n: number, v: Record<string, string>): string {
  const l = LINHAS[tipo];
  return l[n % l.length]!
    // Clube leva artigo: "Gol do Flamengo", "Escanteio para a Ferroviária". Na escalação, não.
    .replace(/(^|[.!] |\bde |\bpor |\bpara )\{(time|eles|nos)\}(?! e )/g, (_, antes: string, k: string) => {
      const nome = v[k] ?? '', com = comArtigo(nome);
      if (antes === 'de ') return deQuem(nome);
      if (antes === 'por ') return com === nome ? `por ${nome}` : `pel${com}`;
      return `${antes}${antes === 'para ' ? com : com[0]!.toUpperCase() + com.slice(1)}`;
    })
    .replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
}

export function textoNoticia(n: Noticia, nome: string, clube: string, outro: string, pais: Pais = 'BR'): { titulo: string; texto: string } {
  const copa = PAISES[pais].copa, contra = `contra ${comArtigo(outro)}`, tor = n.torneio ? NOME_T[n.torneio] : '', time = n.torneio === 'clubes' ? comArtigo(clube) : 'o Brasil', Time = time[0]!.toUpperCase() + time.slice(1);
  switch (n.tipo) {
    case 'chegada': return { titulo: `${clube} aposta em ${nome}`, texto: 'Aos 16 anos, o novato assina o primeiro contrato. O time briga para não cair.' };
    case 'craque': return { titulo: n.n ? `${nome} acaba com o jogo` : `${nome} é o dono do meio`, texto: `Atuação de gala ${contra}. Já tem olheiro anotando o nome.` };
    case 'bem': return { titulo: `${nome} vai bem ${contra}`, texto: 'O técnico elogiou no vestiário e quer sequência.' };
    case 'ausente': return { titulo: `${clube} joga sem ${nome}`, texto: `O time entrou em campo ${contra} e você acompanhou tudo da arquibancada.` };
    case 'mal': return { titulo: `Tarde apagada de ${nome}`, texto: `Quase nada deu certo ${contra}. A cobrança vem na próxima.` };
    case 'aumentoSim': return { titulo: `${nome} renova com aumento`, texto: `A diretoria cedeu. O novo salário é de ${dinheiro(n.n ?? 0)} por jogo.` };
    case 'aumentoNao': return { titulo: 'Diretoria nega aumento', texto: 'O presidente quer ver mais gols antes de abrir o cofre.' };
    case 'saida': return { titulo: `${nome} pede para sair`, texto: 'O clube aceita ouvir propostas, e a torcida não gostou.' };
    case 'renovou': return { titulo: `${nome} renova!`, texto: `Assinou de novo com ${artigo(clube)} ${clube}, agora por ${dinheiro(n.n ?? 0)} por jogo.` };
    case 'ficou': return { titulo: `${nome} fica!`, texto: `Disse não para ${artigo(outro)} ${outro}. A torcida e o técnico gostaram.` };
    case 'pediu': return { titulo: `${nome} quer novos ares`, texto: `Pedido enviado para ${artigo(outro)} ${outro}. A resposta vem depois do próximo jogo.` };
    case 'pediuNao': return { titulo: 'Porta fechada, por enquanto', texto: `${artigo(outro).toUpperCase()} ${outro} preferiu outro nome. Boa fase ajuda no próximo pedido.` };
    case 'pediuSim': return { titulo: `${artigo(outro).toUpperCase()} ${outro} aceitou!`, texto: 'A proposta está na Jornada, esperando sua resposta.' };
    case 'copaPassou': return { titulo: `${artigo(clube).toUpperCase()} ${clube} avança na Copa!`, texto: `${artigo(outro).toUpperCase()} ${outro} ficou pelo caminho. Próxima parada: ${(FASES[(n.n ?? 0) + 1] ?? '').toLowerCase()}.` };
    case 'copaCaiu': return { titulo: `Fim da linha na ${copa}`, texto: `${artigo(outro).toUpperCase()} ${outro} levou a vaga. Agora é foco no campeonato.` };
    case 'copaCampeao': return { titulo: `${artigo(clube).toUpperCase()} ${clube} é campe${artigo(clube) === 'a' ? 'ã' : 'ão'} da ${copa}!`, texto: `${nome} ergue a taça diante d${artigo(outro)} ${outro}. O país para e olha.` };
    case 'libGrupo': return { titulo: 'Noite de Libertadores', texto: `Mais um jogo do grupo ${contra}. Os dois primeiros passam.` };
    case 'libPassou': return { titulo: `${artigo(clube).toUpperCase()} ${clube} segue viv${artigo(clube)} na Libertadores!`, texto: `Próxima parada: ${(FASES_LIB[(n.n ?? 0) + 1] ?? '').toLowerCase()}.` };
    case 'libCaiu': return { titulo: 'Adeus à Libertadores', texto: `O sonho parou ${contra}. A vaga do ano que vem começa agora.` };
    case 'libCampeao': return { titulo: `${artigo(clube).toUpperCase()} ${clube} é campe${artigo(clube) === 'a' ? 'ã' : 'ão'} da América!`, texto: `${nome} ergue a Libertadores. Em dezembro tem Mundial.` };
    case 'chLiga': return { titulo: 'Noite de Champions', texto: `Mais um jogo da fase de liga ${contra}. Os 16 primeiros passam.` };
    case 'chPassou': return { titulo: `${artigo(clube).toUpperCase()} ${clube} segue viv${artigo(clube)} na Champions!`, texto: `Próxima parada: ${(FASES_CH[(n.n ?? 0) + 1] ?? '').toLowerCase()}.` };
    case 'chCaiu': return { titulo: 'Adeus à Champions', texto: `O sonho europeu parou ${contra}. Agora é garantir a vaga do ano que vem.` };
    case 'chCampeao': return { titulo: `${artigo(clube).toUpperCase()} ${clube} é campe${artigo(clube) === 'a' ? 'ã' : 'ão'} da Europa!`, texto: `${nome} ergue a Champions. No fim do ano tem Mundial.` };
    case 'exterior': return { titulo: `${nome} é d${artigo(clube)} ${clube}!`, texto: `Mala pronta e passaporte na mão: agora a vida é ${pais === 'BR' ? 'de volta ao Brasil' : `no futebol ${PAISES[pais].gentilico}`}.` };
    case 'mundialVai': return { titulo: 'Malas prontas para o Mundial', texto: 'Dois jogos separam o time do topo do mundo.' };
    case 'mundialPassou': return { titulo: 'Final do Mundial!', texto: `Agora é contra o campeão da ${pais === 'BR' ? 'Europa' : 'América'}.` };
    case 'mundialCaiu': return { titulo: 'O mundo fica para depois', texto: `Derrota ${contra} no Mundial. Pouca gente chegou tão longe.` };
    case 'mundialCampeao': return { titulo: `${artigo(clube).toUpperCase()} ${clube} é campe${artigo(clube) === 'a' ? 'ã' : 'ão'} do mundo!`, texto: `${nome} venceu ${artigo(outro)} ${outro} e chegou ao topo.` };
    case 'playoff': return { titulo: 'Vai ter playoff!', texto: `O ${n.n}º lugar vale dois jogos pelo acesso à Série A.` };
    case 'playoffIda': return { titulo: 'Falta um jogo para a Série A', texto: `A volta ${contra} decide quem sobe.` };
    case 'convocado': return { titulo: `${nome} está na lista!`, texto: `O Brasil chama você para a ${tor}. O campeonato para e espera.` };
    case 'naoConvocado': return { titulo: `${nome} fica fora da lista`, texto: `A ${tor} foi disputada sem você. Dá para mudar isso na próxima.` };
    case 'torVai': return { titulo: `${Time} está na ${tor}!`, texto: 'São 32 clubes do planeta inteiro. O campeonato para e espera.' };
    case 'torSem': return { titulo: `A ${tor} já tem dono`, texto: 'Seu clube não estava nela. A vaga vem com título continental ou com um time muito forte.' };
    case 'torGrupo': return { titulo: `Mais um jogo de ${tor}`, texto: `A chave segue aberta depois do jogo ${contra}.` };
    case 'torPassou': return { titulo: `${Time} segue na ${tor}!`, texto: `Próxima parada: ${(FASES_T[n.torneio!][(n.n ?? 0) + 1] ?? '').toLowerCase()}.` };
    case 'torCaiu': return { titulo: `Acabou a ${tor}`, texto: `${Time} parou ${contra}. Volta o campeonato, e volta o trabalho.` };
    case 'torCampeao': return { titulo: `${Time} é campe${n.torneio === 'clubes' && artigo(clube) === 'a' ? 'ã' : 'ão'} da ${tor}!`, texto: `${nome} venceu ${comArtigo(outro)} na final e entrou para a história.` };
    case 'transferencia': return { titulo: `${nome} é d${artigo(clube)} ${clube}!`, texto: 'Camisa nova, cobrança maior. A estreia é na próxima rodada.' };
    case 'treino': return { titulo: 'Treino extra até o sol cair', texto: `${nome} ficou depois da hora.` };
    case 'temporada': return { titulo: 'Começa uma nova temporada', texto: `${artigo(clube).toUpperCase()} ${clube} terminou a última em ${n.n}º lugar. Tudo zerado.` };
    case 'dez': return { titulo: `A camisa 10 é de ${nome}`, texto: 'O técnico entregou o número no vestiário. As faltas e os pênaltis agora são seus.' };
    case 'capitao': return { titulo: `${nome} é o novo capitão`, texto: 'Você já pode mandar um companheiro correr antes do passe e animar o time uma vez por jogo.' };
    case 'perdeuFaixa': return { titulo: `${nome} perde a faixa`, texto: 'O elenco já não fecha com você. Sirva os companheiros para recuperar.' };
    default: return { titulo: `${nome} joga para o gasto`, texto: `Partida discreta ${contra}. Dá para mais.` };
  }
}

export const dinheiro = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
export const NOME_ATRIBUTO = { finalizacao: 'Finalização', forca: 'Força do chute', efeito: 'Curva', passe: 'Passe', drible: 'Drible', velocidade: 'Velocidade', mentalidade: 'Frieza' } as const;
export const SIGLA_ATRIBUTO = { finalizacao: 'FIN', forca: 'FOR', efeito: 'CUR', passe: 'PAS', drible: 'DRI', velocidade: 'VEL', mentalidade: 'FRI' } as const;
export const DICA_ATRIBUTO = {
  finalizacao: 'O chute vai mais perto da mira', forca: 'Bola mais rápida', efeito: 'Mais curva no traço', passe: 'Passe e lançamento mais certos',
  drible: 'Mais tempo para sair do bote', velocidade: 'Marcador mais longe de você', mentalidade: 'Treme menos na hora H',
} as const;
export const NOME_ESTILO = { matador: ['Matador', 'Chute e força'], garcom: ['Garçom', 'Passe e curva'], driblador: ['Driblador', 'Drible e velocidade'] } as const;
export const NOME_ITEM = { gols: 'Gols', assist: 'Assistências', passes: 'Passes certos', dribles: 'Dribles certos', erros: 'Erros', defesas: 'Chutes defendidos', limpo: 'Jogo sem erro', resultado: 'Resultado' } as const;
export const NOME_PESO = { comum: '', importante: 'Jogo importante', decisivo: 'Jogo decisivo' } as const;

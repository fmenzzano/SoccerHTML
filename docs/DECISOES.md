# Decisões

## Fase 0

- **Repositório `SoccerHTML`**, a pedido do autor. O nome do jogo continua provisório e mora em `src/config/app.ts`.
- **TypeScript 6.0**, não 7: o `typescript-eslint` atual ainda não aceita a versão 7.
- **Repositório público:** exigência do GitHub Pages no plano gratuito.

## Fase 1

- **O lance é simulado inteiro quando o dedo solta** e a cena reproduz a gravação. Motivos: replay idêntico, resultado salvo antes da animação, e robôs com as mesmas regras do jogador.
- **Personagens por código.** Não achei pacote CC0 com chute e defesa de goleiro. O [Universal Animation Library do Quaternius](https://quaternius.com/packs/universalanimationlibrary.html) é CC0, mas só tem movimentos gerais. Além disso, a defesa só vale se a mão desenhada for a mão da física.
- **Atributo 60 no laboratório.** Com 45 (início da carreira) o erro é grande demais para treinar o dedo. As metas do GDD são medidas com 45 e 85 na simulação. O painel muda o atributo.
- **Erro com queda geométrica** entre 1,10 m (20) e 0,18 m (95), e caudas cortadas em 2 desvios. O GDD só fixa as pontas; assim cada ponto melhora a mira na mesma proporção e nenhum chute sai absurdo.
- **Bola parada sem anel**, como a falta. O anel existe só com bola rolando e no rebote.
- **O contato conta quando o dedo começa a se mover**, não quando encosta. Dá para apoiar o dedo e esperar o anel.
- **Arraste que termina abaixo da linha do gol** prolonga a direção pelo chão até o gol. Um arraste curto manda a bola rasteira para o lado apontado.
- **Força mínima automática:** se a força do gesto não chega ao gol, sobe só o necessário. Chute fraco sai lento e alto, mas chega.
- **Na falta o goleiro demora 0,36 s a mais para reagir**, porque a barreira tapa a visão. Sem isso quase nenhuma falta entrava.
- **O vento não entra na prévia.** O jogador compensa pela indicação na tela.
- **Rebote dá um segundo chute, uma vez só.**
- **O atleta só some no replay.** A câmera do chute é alta e parada, então o corpo não tapa o voo.
- **Clima por cenário:** parada de dia, rolando no fim de tarde, falta à noite. Chuva e estádio por divisão ficam para a carreira.

## Fase 2
- **Resultado gravado antes da animação, também na partida.** Fechar a página no meio do lance não dá segunda chance.
- **Lançamento se decide no ponto de queda.** Quando valia quem alcançava a bola mais alta, o mesmo lado ganhava sempre; agora ganha quem chega primeiro ao lugar, e a mira importa.
- **No passe certo o companheiro finaliza sozinho**, com o nível do time. O jogador assiste ao resultado do próprio passe.
- **Clubes fictícios continuam.** Madureira e Ferroviária foram exemplo do autor; o pedido original proíbe nomes reais.
- **Supabase por `fetch`, sem biblioteca.** São cinco chamadas, e o pacote pesaria no carregamento.

## Etapa 1: partida justa
- **Gols sorteados minuto a minuto, não no apito inicial.** O risco de cada lado depende do Momento, então o que o jogador faz muda o placar.
- **Erro tira nota, mas não limita o teto.** Pedido do autor: quem decide o jogo pode tirar 10 mesmo com um passe errado.
- **A chance é calculada antes de abrir a cena**, e o campinho usa essas mesmas posições.
- **Rebote filtrado por distância e por lado.** O goleiro continua espalmando igual; muda quem fica com a bola.
- **Tutorial com goleiro muito fraco.** Seguir a linha desenhada precisa dar certo, senão a lição parece errada.
- **Ideias novas ficam só na aba Lances** até o autor aprovar, para não mudar o equilíbrio da carreira sem ele ter jogado.
- **Impedimento julgado no instante do toque**, com os zagueiros parados na linha. A folga de 0,2 m favorece quem ataca.
- **Início mostra só o atleta.** O próximo jogo tem tela própria, aberta pela bola no canto; o treino de falta foi para Evoluir, onde a experiência aparece.

## Clubes reais
- **Nome, cidade e cores reais; escudo próprio e jogadores fictícios**, a pedido do autor. Todos os escudos têm a mesma forma, para não imitar os oficiais. As forças são estimativa nossa.
- **Turno único com mando invertido a cada ano.** Com 38 rodadas a temporada ficaria longa demais no celular.
- **Save antigo é convertido, não apagado:** jogador, números e dinheiro ficam, o clube vira um real da mesma divisão e o campeonato recomeça.
- **Nova carreira só substitui a atual quando o contrato é assinado.**

## Vida do atleta
- **Espaço livre da semana vira descanso.** Quem quer só jogar não é punido, e cada atividade custa também o descanso que você deixou de ter.
- **Conta atrasada tira o benefício, não o bem.** Ninguém perde a casa nem fica devendo.
- **O que foi comprado continua seu.** Dá para voltar à pensão quando o dinheiro aperta.
- **Conquista ganha não se perde**, mesmo que o dinheiro ou a relação caiam depois.
- **Marcas de patrocínio inventadas**, as mesmas das placas do estádio.

## Experiência
- **Pós-jogo sem números de relação.** Barras e setas mostram o que mudou; a conta da experiência virou o anel do Perfil.
- **Overall é a média da ficha**, e cada clube pede um mínimo tirado da força dele. A fase soma ou tira até 4, e a tela diz isso.
- **Pedir para jogar substitui "pedir para sair".** Um pedido por vez, com resposta depois do jogo. Um pouco abaixo do exigido, o clube pode aceitar como reserva.
- **Recusar proposta agrada a técnico e torcida**, menos quando foi você quem pediu; senão bastaria pedir e recusar.
- **Atividade da semana é uma pergunta.** A resposta certa aparece sempre depois, para quem errou aprender. Técnico e churrasco usam só fatos que não mudam com o tempo.
- **O custo de energia não aparece escrito**, a pedido do autor: a barra desce na frente do jogador.
- **Movimento respeita "reduzir movimento"** do aparelho.

## Copa do Brasil e playoffs
- **Copa com os 64 clubes do jogo, seis fases em jogo único.** A real tem nove fases e mais de cem clubes; aqui o formato cabe na temporada e mantém a final única. Os grandes só se cruzam a partir da segunda fase.
- **Empate vai para os pênaltis, e a terceira cobrança é sempre sua.** Antes dela nada pode estar decidido, então você sempre participa. Ela não conta como gol do jogo.
- **Playoffs da Série B como na regra real:** dois sobem direto; 3º x 6º e 4º x 5º em ida e volta, com a volta na casa de quem fez melhor campanha e o empate na soma a favor dele, sem pênaltis.
- **Gols de Copa e playoff contam na carreira, não na artilharia** do campeonato, porque os rivais também não somam os deles.
- **Durante os playoffs ninguém negocia**: trocar de clube ali deixaria a vaga sem dono.
- **Quem troca de clube pode jogar a Copa pelo novo.** A regra real proíbe; aqui seria punição difícil de explicar.

## Craques com apelido
- **Paródia que aponta para o jogador real**, a pedido do autor (Neymar vira Neymito, Memphis Depay vira Memphis o Pai). O jogo é para ele e amigos; se alguém reclamar, sai do ar. Sem foto, rosto ou escudo oficial. O destaque de cada clube veio de notícias de dezembro de 2026.
- **Craque pesa na artilharia e na narração, não na força.** A força do clube já conta o elenco inteiro.
- **Entre temporadas eles trocam de clube ou param**, para o mundo não ficar igual por vinte anos.

## Libertadores e Mundial
- **Turno único nos grupos e jogo único no mata-mata.** Ida e volta levaria a temporada a mais de quarenta jogos para quem disputa tudo.
- **Oito brasileiros direto nos grupos**, sem fase preliminar, para a vaga ser simples de entender: ficou entre os seis primeiros ou ganhou a Copa, está dentro.
- **Clubes de fora em lista separada** (`src/data/mundo.ts`), com identificador começando por "x". O mundo salvo continua com os 64 brasileiros e o save não incha.
- **Mundial de dois jogos**, no formato antigo, decidido com o autor no plano.
- **Final da América e Mundial em campo neutro:** a vantagem de casa é dividida.
- **Ninguém negocia antes do Mundial**, para o campeão não perder o jogo por ter trocado de clube.

## Treino, overall e dinheiro explicado
- **Overall é a média dos sete atributos** e a tela diz isso ao tocar nele. Cada atributo tem barra própria, enchida por treino e pelo que se faz em campo.
- **Sete treinos de três tentativas.** Acertos valem 25, 30 e 45: zero só cansa, três sobem 1 ponto de quem está abaixo de 56. Atributo alto pede mais.
- **Treino não ocupa espaço da semana.** O limite é energia e dinheiro: o primeiro é grátis e cada um seguinte custa mais. O mesmo atributo só uma vez por semana, senão valeria repetir o mais fácil.
- **Energia e preço saem antes do primeiro chute**, para fechar a página não virar segunda chance.
- **Pontos livres continuam, mais raros** (80 de experiência em vez de 52), porque agora jogar também sobe atributo direto.
- **Empenho muda principalmente os lances:** poupando vem um a cada 30 minutos, no normal um a cada 15 e dando tudo um a cada 10. A energia separa menos (cerca de 15, 24 e 38 por jogo, fora os lances). Trocar vale na hora: o próximo lance adianta ou atrasa junto.
- **Narração conta jogadas:** ataque tem desfecho no minuto seguinte, do mesmo time, e o relógio para o tempo de ler. Os seus números saíram da tela do jogo e ficam no resultado.
- **Conquista feita em campo avisa na hora**, depois do lance visto. Ela só entra na sala de troféus no apito final, pela mesma conta.
- **Extrato em tela própria**, com quantidade vezes valor, para ficar claro quanto vale um gol.
- **Quiz da torcida tem três perguntas**, da mais fácil à mais atual. As de atualidades são fatos de 2026 e envelhecem: ficam na lista `hoje` de `src/data/vida.ts`.

## Etapa 5: Europa
- **O país é o do clube**, lido do código dele (`ING.ARS`). Não há campo separado que possa discordar.
- **As ligas de fora ficam no save** e só alcançam a rodada quando você se muda ou o ano acaba, para cada jogo não simular 280 clubes.
- **Mesmo calendário do Brasil**, de janeiro a dezembro: dois calendários cruzados confundiriam mais do que ajudariam.
- **Sair do país zera a artilharia**, que é da liga; os gols do ano continuam contando no resto.
- **Proposta de fora pode pagar menos.** O piso de aumento vale só no mesmo país.

## Compra
- **Toda compra pergunta antes** e mostra quanto sobra. O que já é seu troca sem pergunta.
- **O custo aparece como conta da casa ou do carro, por jogo.** "Por semana" confundiu, porque a semana do jogo é o intervalo entre duas partidas.
- **Não há revenda**, combinado com o autor; a janela avisa.

## Visual do jogador e luxo
- **Pele, cabelo, barba, camisa e manga são grátis.** Faixa, tiara, bandana, brinco, munhequeira e luvas se compram no próprio editor, uma vez só. Quem já usava continua dono. Nada disso mexe na habilidade.
- **Enfeites do seu jogador em malhas próprias** (`src/scene/enfeites.ts`), fora das instanciadas: é um atleta só, e o resto do elenco não paga por isso.
- **O texto da faixa vai na testa e na nuca**, porque a câmera do chute fica atrás.
- **Companhia é relacionamento, não item de loja**, e só a partir dos 18 anos do personagem.
- **Luxo não tem conta mensal nem revenda**: paga uma vez e escolhe o que aparece.
- **Carros e casas redesenhados** em quadro largo, com vidro, brilho, rodas e sombra; os desenhos antigos eram pequenos demais para ter detalhe.

## Campinho, gols e meio-campo
- **O campinho é uma encenação contínua em canvas** (`src/ui/jogada.ts`), separada do relógio. Antes cada minuto dava um destino novo às bolinhas: elas andavam 0,3 s e ficavam paradas até o minuto seguinte, e isso era a travada.
- **O minuto de jogo grava com até 3 s de atraso.** A carreira cresceu com a Europa (de 9 para 35 KB) e era escrita inteira a cada minuto. Lance aberto, resultado de lance e fim de jogo continuam gravando na hora; o sorteio tem semente, então voltar alguns minutos não muda o destino.
- **O placar vira quando a bola entra**, 1,25 s depois do minuto do gol, com vinheta na cor de quem marcou. A narração espera junto, para não contar antes.
- **O time marca mais sem você** (`golsTime` 0,45 para 0,8) e o rival também (1,05 para 1,2), para a taxa de vitórias não mudar.
- **Passe e drible no meio-campo não terminam em chute:** o acerto solta um ataque do time no minuto seguinte, o erro abre contra-ataque.
- **O fim de jogo segue sozinho em 3,5 s**, com o botão se enchendo; tocar vai na hora.
- **O pedido de aumento é decidido e gravado antes da cena**: fechar a janela não muda a resposta.

## Boneco novo
- **Entrou primeiro como amostra na aba Lances e, aprovado pelo autor, passou a valer no jogo todo.** A seção de amostra saiu.
- **Uma malha só, que dobra, com movimento captado de gente real.** O boneco antigo é montado de peças e as poses são contas: por mais que se ajuste, junta aparece e o chute não tem peso.
- **Corpo e movimentos gerados fora do jogo** por `scripts/atleta.ts` e gravados em `src/assets/atleta.bin`. Baixa junto com o jogo; o nome leva a versão, para o celular não misturar corpo velho com código novo.
- **Internet ruim não prende ninguém.** A abertura espera o corpo por até 7 segundos; sem ele entra o boneco simples, e a troca acontece no lance seguinte.
- **O chute sai em 0,14 s, igual a antes.** A amostra usava 0,2 s e parecia lenta. A passada gravada é acelerada para caber nesse tempo; física, anel e câmera não mudam.
- **Três níveis de detalhe:** o seu jogador, o goleiro e o primeiro corpo em campo, e os demais. Mecha de cabelo solta só no seu jogador; nos outros o cabelo cheio cresce da própria cabeça.
- **Goleiro e marcador seguem os pontos da física,** não uma gravação: a luva precisa estar onde a regra diz que está.
- **No apito final o campinho para:** todos se juntam e saem em fila pelo túnel, dentro dos 3,5 s do botão. Gol no último minuto termina de ser visto antes.

## Disputa de pênaltis no campinho
- **Cada cobrança é encenada e só depois conta.** A regra decide na hora, como sempre; bolinhas, placar, frase e apito esperam a bola chegar.
- **A cena conta o que a frase conta:** defesa, trave ou por cima saem do mesmo sorteio da narração (`fimCobranca`).
- **Cerca de 5 segundos por cobrança em 1x**, mais lento que a partida: é o momento mais tenso do jogo. Em 2x cai para a metade.
- **A tela diz sempre quem bate, o que a cobrança vale e quantas faltam para a sua.**
- **O exemplo na aba Lances usa a mesma tela e as mesmas regras,** sem tocar na carreira.

## Prêmios, janela e avisos
- **Segundo e terceiro também recebem** (metade e 30% do campeão), e há prêmio de artilheiro e de melhor jogador (40%). Só valem jogos do campeonato.
- **A nota dos craques dos outros clubes é estimada** pelos gols dele e pela campanha do time: o jogo não simula lance a lance quem não é você. Para concorrer é preciso jogar metade das rodadas.
- **Entre uma temporada e outra abre a janela de transferências.** Até quatro propostas, três clubes para procurar com resposta na hora, um pedido de mais dinheiro por proposta e a renovação com o clube atual. Nada fecha sem assinatura.
- **A bolinha só aparece quando há algo novo a fazer** (`core/avisos.ts`). O que é oportunidade some depois de visto; proposta, patrocínio e ponto livre ficam até você resolver.

## Dribles, chute de elite, placar e arquivo
- **O repertório de dribles segue o atributo Drible** (com a chuteira, sem o cansaço): pedalada 60, caneta 68, elástico 76, roleta 84, chapéu 92. Tentar um que não sabe só avisa: não perde a bola.
- **Força e curva saltam acima de 78.** Até ali o ganho é reto; no 100 o chute passa de 170 km/h. `scripts/niveis.ts` mede cada nível.
- **O placar não vira bola de neve.** Quem abre dois gols tira o pé, do quarto gol em diante fica mais difícil, e o Momento ruim tem fundo. Nas cinco primeiras rodadas da carreira o rival chega menos.
- **O mapa do jogo fica parado.** Só a disputa de pênaltis aproxima a câmera.
- **A carreira sai em arquivo `.json`**, com recordes e opções, e abre em outro aparelho. O código em texto continua valendo.

## Dilemas
- **Aparecem em cerca de um a cada quatro jogos**, no Início, a partir do segundo jogo. Nenhum volta antes de outros nove passarem. Bebida e balada só depois dos 18; antes, churrasco com refrigerante e festa de quinze anos.
- **O risco é avisado antes** ("Arriscado", "Gasta energia"), mas a consequência é sorteada com a semente da carreira: fechar a página não dá segunda chance.
- **Machucado ou afastado, o time joga sem você**: meio salário, e nada seu sobe nem desce. Dá para pular direto ao resultado.

## Patrimônio e vida pessoal
- **Casas e carros novos entram no fim da lista** (`data/vida.ts`), porque o save guarda a posição. A loja mostra por preço.
- **Dinheiro que trabalha, sem virar atalho**: nenhum negócio se paga antes de cem jogos, cada um tem limite e fica vago de vez em quando. Casa comprada e sem uso vira aluguel. A bolsa pode cair.
- **Estilo de vida** (0 a 100) sai do que está em uso. Melhora patrocínio, cachê e a chance de namorar; em má fase, ostentar irrita a torcida.
- **Namoro** a partir dos 18: ocupa espaço da semana, esfria sem encontro e, quando vai bem, devolve energia.
- **Conta sem dinheiro** manda embora a equipe particular.

## Rosto, cabelos e brincos
- **Traço mais masculino**: queixo quadrado, pescoço largo, sobrancelha grossa e sem bochecha rosada. A companhia usa o rosto e o cabelo próprios.
- **34 cortes em quatro grupos e 17 barbas em curta e longa.** As chaves antigas seguem valendo, então ninguém perde o visual.
- **Brinco maior que na vida real**, com contorno e seis cores. A cor é de graça para quem tem o brinco. Em 3D ele não recebe sombra, para aparecer de longe.

## Jogadores reais, ranking e performance
- **Elencos reais, com nome de verdade**, tirados da Wikipédia em dezembro de 2026. O overall é estimativa nossa: um dicionário para os conhecidos e, para o resto, a força do clube com o tamanho do artigo. Clube sem elenco publicado usa nomes inventados.
- **Todo gol simulado tem dono**, em todas as ligas. O overall do ano oscila no máximo de -2 a +3 conforme os gols (ou os gols sofridos, para defesa e goleiro) comparados ao esperado; na virada do ano só uma parte vira definitiva, e a idade pesa a partir dos 31.
- **Craque quase não troca de time**: os gigantes só negociam entre si, e raramente.
- **O ranking fica na Tabela**, com atalho no Perfil.
- **O bônus aparece como +N ao lado do overall** e vale dentro de campo. A ficha não muda, então proposta, vaga de titular e ranking continuam usando o overall de verdade.
- **Itens de performance contam só jogos em que você entra**, no máximo dois juntos, e cada um tem espera para repetir: dinheiro ajuda numa final, não no ano todo.

## Mais visual
- **45 cortes**, oito tons de pele, seis cores de olhos, sobrancelhas, tatuagens, gorro, máscara, capacete e pulseiras. Pele e tatuagem guardam posição ou chave própria, então visual antigo não muda.

## Câmera do chute
- **Fica parada no lugar do chute**, a pedido do autor: quem se mexe é a bola. Antes ela avançava, girava e mudava o zoom, e a bola sumia em até 45% do voo. Só recua, no máximo 7 m, depois de a bola bater em alguém e sair do quadro.
- **O replay também é parado**, atrás de onde a bola vem e mais fechado no gol. Chute bloqueado termina a cena logo depois da batida.

## Drible de um gesto só e energia sem surpresa
- **Toda puxada responde na hora.** Antes, puxar cedo perdia a bola ou só pedalava no lugar, e a diagonal, a entrada da cena e o drible que o jogador não sabia ficavam sem resposta. Agora o atleta sempre sai para o lado puxado; drible que ele não sabe vira corte.
- **Esperar o bote continua sendo o certo:** o lado livre sempre passa, e uma seta no gramado acende nele. Puxar antes é aposta (metade das vezes) e a pedalada, no mesmo gesto, melhora essa chance conforme o Drible e o marcador. A sorte sai da semente do lance.
- **Mais tempo de reação:** de 0,62–1,15 s para 0,8–1,2 s, e quem já está arrastando ganha 0,2 s para terminar.
- **Uma energia só nas telas:** a do próximo jogo, já com o descanso dos espaços livres e a viagem (`energiaHoje`). Antes o Início mostrava 40% e o jogo começava com 68%.
- **Abaixo de 50% é banco**, e o botão Jogar para e explica: dá para recuperar ali mesmo ou aceitar o banco. Não trava de vez, para quem está sem dinheiro não ficar preso. Os treinos avisam antes de passar do limite.

## Jogo mais simples
- **Cinco abas em vez de seis:** Início, Evoluir, Tabela, Carreira e Mais. A Tabela chegou a ir para Mais e voltou a pedido do autor. Ranking fica nela; troféus, lances, semana, loja, perfil e arquivo moram em Mais. Novo jogador disse que se assustava com tanta opção.
- **Jogar está a um toque do Início.** O cartão do jogo abre a comparação completa para quem quiser.
- **Evoluir junta treino e pontos livres**, que antes ficavam em telas diferentes. O Perfil saiu depois (ver abaixo).
- **O Início mostra os quatro medidores** (energia, técnico, elenco e torcida) com número, ao lado da carta do jogador. Chegou a mostrar só energia e técnico; o autor pediu os quatro à vista, porque são o que ele administra. Isotônico e fisioterapia ficam logo abaixo.
- **A carta muda de metal com o overall:** bronze até 59, prata 60, ouro 70, craque 80. Desenho nosso.
- **Radar em Evoluir:** a moldura acompanha o nível do jogador (cada anel vale 10), senão as diferenças entre atributos somem. A lista embaixo detalha.
- **Não existe mais tela de Perfil.** Repetia camisa e overall, que já estão na carta e no radar. A foto com casa e carro virou **Minha vida**, com a nota de estilo de vida, o que falta para o próximo nível e o namoro; abre pelo rosto no topo, pelo cartão no fim do Início e por Mais. Números e temporadas foram para Carreira, e a explicação do overall para Evoluir.
- **Barras com número e cor de vermelho a verde.** Antes a tela depois do jogo não tinha número de propósito; o autor sentiu falta.
- **O vento da falta tem biruta, força e desvio em centímetros** (`core/vento.ts`, calculado pela física do chute). Fica na tela até a bola chegar.
- **A loja abre aos poucos** (`core/abertura.ts`): moradia e carro com 5 jogos na carreira, luxo com 8, folga e negócios com 12. Carreira antiga já vem aberta.
- **Só o que importa para jogar vira aviso no Início;** tabela e bens acendem apenas a bolinha.
- **Partida com uns 5 lances em vez de 7 ou 8**, narração mais rápida e menos lances de meio-campo. Cada lance pesa mais no Momento, no elenco e nos atributos, então vitórias, gols e evolução dos robôs seguem perto do que eram.
- **As três posições ficam sempre à vista** na partida. Recolhidas, pareciam ter sumido.
- **"Levantar o time" virou "Animar o time"** e diz no botão o que faz. A regra é a mesma: uma vez por jogo, só o capitão, soma 35 no Momento.

## Energia: o gasto aparece inteiro
- **A energia guardada tem teto** (`tetoEnergia`): guardada mais o descanso dos espaços livres fecha em 100. Antes a soma passava de 100 e era cortada, então um dilema de 12 ou um treino podiam não tirar nada da barra.
- **Jogo cansa um pouco mais e casa cara recupera menos** (de 2 a 16, antes de 3 a 22). Quem não faz nada na semana ainda chega cheio; quem treina e sai precisa escolher. Vitórias, gols e evolução dos robôs seguiram iguais.
- **Toda atividade da semana mostra a energia**, até a conversa com o técnico: ela ocupa um espaço que seria descanso.

## Depois do lance, o jogo segue
- **Na partida ninguém precisa tocar para voltar.** Passe e drible mostram certo ou errado na hora em que a bola chega e a narração volta logo depois. Chute mostra o botão enchendo; tocar adianta.

## Seleção e torneios do meio do ano
- **Um motor só** (`core/torneio.ts`) para Copa América, Copa do Mundo e Copa do Mundo de Clubes. O pedido falava em "Mundial, ou Copa do Mundo de clubes": entraram os dois.
- **Jogo da seleção não mexe em técnico, elenco e torcida do clube.** Mexe na fama, nas marcas e no bolso.
- **A dificuldade não vem só da força do rival.** Com o Brasil forte e você decidindo, os robôs ganhavam de 25% a 57% dos torneios. A `dureza` resolve sem mudar o chute nem o campeonato.
- **O gol pela seleção não conta na artilharia do clube:** o elenco do torneio é uma cópia.

## Retornos mais leves
- **Vento e passe viraram etiquetas finas e translúcidas**, a pedido do autor. Manchete grande só para gol, assistência e chute.

## Cobrança de craque
- **A dificuldade vem da marcação, não do pé.** Pedido do autor: quem ficou bom continua bom. O rival é que reage, e só a quem sobra.
- **O rival que reage ao seu estilo ficou de fora por enquanto:** o autor preferiu as outras ideias.
- **Erro tem tamanho.** Perder gol feito custa mais do que errar um lançamento; passe bom que o colega desperdiça não custa nada.
- **Meta é cobrança, não trava:** perder todas não demite ninguém, só custa confiança, torcida e o aumento.
- **Melhor do mundo se ganha em campo.** Pedido do autor: campeão e artilheiro da Copa tem altíssima chance, e o overall entra como parte da conta.
- **A festa vem depois de salvar.** O resultado já está gravado quando a cena começa: fechar o jogo no meio não perde a taça.
- **Título da liga comemora na rodada em que fica garantido**, não só na última.
- **Posição em campo é a última escolhida**, de um jogo para o outro; carreira nova começa no meio. Ao voltar de um lance, os botões ignoram toques por 0,7 s: "Voltar ao jogo" fica em cima deles, e o toque que sobrava trocava a posição.
- **Trader é sorte, e o jogo diz isso.** O gráfico inteiro é sorteado na compra e, em média, não sobe nem cai: nenhuma hora de vender ganha sempre. A corretora fica com 2%, então o dinheiro não nasce sozinho.
- **Três operações por jogo, a partir dos 18 anos.** Sem limite, dava para apostar a noite inteira e a carreira perdia o sentido.
- **Fechar o jogo no meio não desfaz a operação:** o dinheiro sai na compra e ela corre até o fim do gráfico.
- **Todo investimento pergunta quanto**, com barra, mais e menos e atalhos até "Tudo". Resgatar também pode ser em parte.

## Fila de marcadores
- **O drible pode ter um, dois ou três marcadores** (42%, 40% e 18% no ataque; até dois no meio-campo). Pedido do autor. Nos primeiros jogos da carreira é sempre um.
- **Cada um dá menos tempo que o anterior**, e a jogada começa mais longe do gol. Quem passa por todos bate em posição melhor do que depois de um drible só, sem ficar na cara do gol.
- **Dá para chutar no meio da fila.** O goleiro esperava outro drible e está adiantado: rende menos que passar por todos, mas não arrisca perder a bola.
- **Arrastar em cima do botão Chutar continua sendo drible.** O polegar descansa ali, e o chute saía sem querer.
- **Perder o segundo custa menos que perder o primeiro:** a nota desce metade.

## Publicação
- **Os testes de navegador rodam em seis partes ao mesmo tempo no GitHub**, três por tela. São os mesmos testes, em menos minutos.

## Carretilha e ritmo dos dribles
- **Fintas mais lentas**, a pedido do autor: a pedalada mostra os dois pés passando por cima da bola (0,66 s, antes 0,26 s) e as outras ganharam de 20% a 27% de tempo. O tempo para reagir ao bote não mudou.
- **Na pedalada o marcador só cai no segundo pé**, para dar tempo de ver que ele foi enganado.
- **Carretilha com Drible 75 e a do Neymar com 80, no mesmo gesto: dois toques na tela.** O nível escolhe a versão. Um toque só não gasta o lance.
- **As duas podem ser experimentadas na aba Lances em qualquer nível**, com o drible emprestado.

## Falta com mira e curva puxada
Usuários acharam a falta difícil, pouco recompensadora e com gesto pouco claro.
- **A mira mostra o caminho inteiro**, já com o vento, e fica vermelha onde bate na barreira. Em azul, até onde a curva puxada chega de cada lado. O erro do pé continua existindo: a mira é o chute perfeito.
- **Quem mira no alto não precisa acertar a força.** O chute sai na maior força que ainda passa por cima da barreira; antes, mirar por cima e soltar rápido batia nela 9 em cada 10 vezes.
- **Com a bola no ar, arrastar para o lado entorta o chute.** O voo fica mais lento enquanto dá para puxar. O atributo Efeito manda no tamanho da curva, e o goleiro demora mais a reagir a ela.
- **Não é gol garantido.** Nos robôs, de 18% a 24% antes; agora de 25% a 60%, conforme o atributo e a mão. Puxar até o fim quase sempre manda para fora.
- **O resultado é salvo ao sair do pé e trocado quando a curva trava**, a 4 m do gol ou no primeiro toque. Fechar o jogo no meio não dá outra chance.

## Chuteiras desenhadas e jornada maior
- **Cada chuteira tem desenho próprio** (`ui/Bota.tsx`), sem marca nem número de modelo real. A Pé de Craque segue o espírito das chuteiras de batedor dos anos 2000: preto e dourado, com anéis de borracha na zona do chute.
- **São 29, em cinco séries.** Quem comprava a Pé de Craque na quinta temporada não tinha mais o que buscar: agora há quatro lendas acima dela, de R$ 1,8 a R$ 9 milhões.
- **O salto entre lendas é pequeno** (de +11 para até +16 em tudo, com teto de 99), para o jogo não ficar fácil. Preço e bônus das 18 antigas não mudaram.

## Duas janelas para trocar de clube
Um jogador saiu do 10º colocado na rodada 18, foi para o líder e ganhou o título jogando 40 minutos.
- **Trocar de clube só nas rodadas 1 a 3 e 9 a 11**, além da janela entre temporadas. Vale para pedido, proposta e mudança de país.
- **Na reta final a janela fica fechada**: ninguém pula para o campeão nem foge de quem vai cair.
- **Dentro da janela dá para tentar um clube por jogo**, até três; antes era um pedido a cada três jogos. A resposta vem depois do jogo, e quem pediu na última rodada ainda assina antes da seguinte.

## Falta menos certeira, mira curta e chuteiras com especialidade

- **Falta é meio loteria.** Repetindo sempre a melhor jogada do nível, com pouco erro do dedo: perto de 42% de gol no nível 45, 47% no 60, 58% no 80 e 66% no 92 (antes, 56% a 99%). Quem bate sem escolher bem fica bem abaixo. O que segura: erro mínimo da batida (`loteria`), goleiro que só perde a visão quando a bola passa por cima da barreira, e que relê a bola puxada mais depressa.
- **Todo nível passa da barreira.** Se o caminho bate nela, o alvo sobe e a força desce; se o erro do pé jogaria na barreira uma bola que ia passar, sobra só parte dele. O que o nível muda é a Força (a bola gira para a frente, cai depois da barreira e pode ir mais rápida), a curva puxada e o erro.
- **A mira mostra só o começo do voo e não conta o vento.** O aviso diz lado e força, sem centímetros: compensar é de quem bate.
- **Chute com bola parada ou rolando não tem projeção.** O traço ficava mais longo com Efeito alto, e as chuteiras de "tudo" esticavam ele até a metade do voo.
- **Só a Eterna soma em tudo (+10).** Com "tudo +11" ou "+16", o atleta 80 ia de 58% para 74% e 84% de gol. Cada chuteira cara agora tem especialidade.
- **Companheiro que finaliza bate com força limitada.** Em time forte ele fazia até 84% dos passes virarem gol; agora fica entre 43% e 48%.
- **O torneio do meio do ano tem aba na Tabela**, com os três jogos do grupo desde o começo, e ela abre primeiro enquanto você está nele.

## Overall em destaque na Evoluir
- **O overall aparece uma vez na tela**, em número grande. O anel em volta é o caminho até o próximo; antes ele estava no topo, na legenda do radar e em "Próximo overall".
- **O radar não tem legenda.** Amarelo é o número grande e verde é o que chuteira e itens somam, ao lado dele.

## Falta limpa, overall em barra e treino que mostra o overall
- **A curva puxada com a bola no ar saiu**, a pedido do autor: a tela pedia um segundo gesto e enchia de linhas. A curva agora vem só do traço curvo, como nos outros chutes, e a linha da mira já entorta com ele. Substitui o que as seções de falta acima dizem sobre puxar.
- **Uma linha azul só, fina e contínua**, com o começo do voo. Saíram os dois caminhos laterais e os riscos de vento no campo; o vento fica na etiqueta.
- **A dificuldade ficou igual.** Repetindo a melhor jogada: 46% de gol no nível 45, 51% no 60, 57% no 80 e 64% no 92 (antes 42%, 47%, 58% e 66%).
- **O overall fica no meio, embaixo do radar, com uma barra de sete gomos.** Cada gomo é um ponto de atributo, então dá para contar quanto falta. Troca o anel.
- **A explicação do overall começa sempre fechada**, também vindo da carta do Início.
- **O fim do treino mostra o overall junto do atributo.** O gomo claro é a parte que aquele treino encheu; se o overall virou, o número sobe na hora.

## Arrastadinha para dar a curva e linha que segue o dedo
- **Com a bola no ar, uma arrastada curta para o lado define a curva, e ela fica.** Não precisa segurar. Curta vale 60%; arrastar mais aumenta. Voltar o dedo ou arrastar para o outro lado não desfaz. O voo corre a 60% da velocidade até a escolha.
- **Traço curvo na mira continua dando curva.** Dá para juntar os dois.
- **A dificuldade ficou perto da anterior:** com a melhor arrastadinha, 46% de gol no nível 45, 53% no 60, 55% no 80 e 55% no 92.
- **O chute comum voltou a ter a linha que segue o dedo.** É só o caminho do dedo na tela, igual para todo jogador: não diz onde a bola vai. O que o autor achava fácil demais era a projeção da falta.

## Uniforme separado do escudo
- **As cores do uniforme saíram do escudo.** A bermuda usava sempre a segunda cor do escudo, e a manga da camisa lisa também: o Real jogava de bermuda e manga douradas. `data/uniformes.ts` guarda as exceções; clube sem linha lá segue a regra antiga na bermuda.
- **A manga é da cor da camisa em todo clube**, com punho e gola na cor de detalhe.
- **O Real é todo branco**, com gola, punho e número verde-escuros e risca rosa no ombro. O segundo uniforme é verde.
- **Sem marca nem patrocínio**, só cores.

## Namorada nova, nome à escolha e nota de vida até 100
- **A namorada tem desenho próprio** (`ui/Namorada.tsx`): loira, vestido preto e salto, a pedido do autor. Antes era o corpo do jogador com outro cabelo.
- **O nome começa sorteado e dá para mudar** em Minha vida, com até 16 letras.
- **Acessório comprado conta na nota de vida, vestido ou não**, até três. Antes só contava o que estava na cabeça, na orelha e no pulso, e a tela não dizia: quem comprou tudo parava em 98.
- **De 90 a 99 a tela diz quanto falta para 100** e o que conta. Antes dizia que não dava para melhorar.

## Pênaltis online
- **Sem login e sem servidor nosso.** Os dois celulares conversam por canais públicos do Supabase Realtime, com a chave pública. O apelido e o retrospecto ficam só no navegador.
- **Sem proteção contra trapaça.** Quem mexer no código consegue ver o canto do outro. É jogo entre amigos.
- **Cada celular repete o estado inteiro** a cada mudança e a cada 2,5 s, em vez de mandar eventos. Recado perdido não trava, e quem recarrega a página recupera o jogo pelo que o outro sabe.
- **Quem bate faz a conta e publica o resultado antes de a bola sair.** Se o outro aparelho arredondar diferente, ele procura o chute vizinho que termina igual (`repetir`).
- **A habilidade é igual para os dois** (atleta 80, goleiro 70) e não depende da carreira.
- **O goleiro do duelo salta 30% mais explosivo.** Sem isso, bola forte no canto entrava em 100% das vezes mesmo com o canto certo, e escolher não valia nada. Agora o canto certo pega mais de 90%, e a bola perfeita no ângulo ainda entra. Lado errado é gol. Só vale no online.
- **15 s para bater, 10 s para escolher o canto.** Passou, sai um chute fraco no meio ou o goleiro fica no meio.
- **Quem bate e quem defende usam a câmera do jogo normal**, a pedido do autor. A visão de trás do gol e a de perto saíram. O gol fica menor, então o toque em cada canto vale também em volta dele.
- **Goleiro no meio pega todo chute no meio**, em qualquer altura e força, escolhido em cima ou embaixo. Ele espera e lê a bola até 1,3 m para cada lado. Nos cantos, continua sendo gol.
- **Caiu o sinal:** depois de 9 s o outro é avisado, espera, e com 1 minuto pode encerrar. Jogo encerrado assim não conta.
- **A tabela `pulso` existe para o plano grátis não desligar o projeto.** Tem uma linha, só leitura, lida quando alguém abre o online.

## Amistoso online
- **Os dois celulares calculam a mesma partida.** A seed da sala e as duas táticas dão os lances; cada um só publica como terminou o seu. A narração é refeita a cada minuto, então não há o que sair de sincronia.
- **Quem está com a bola joga em 3D; o outro acompanha pelo campinho** e só sabe o resultado quando o lance termina. O gol aparece para os dois quase juntos.
- **Lances em pares.** Cada um recebe o mesmo lance, do mesmo tipo e na mesma posição, um logo depois do outro. Antes cada lado sorteava o tipo sozinho, e um amigo passou o jogo inteiro só com passes.
- **Corrida, drible, falta e lançamento contam; o passe não.** Os quatro saem antes de algum repetir. O passe entra uma vez por jogo para cada um, por fora.
- **Tática em ciclo: defesa vence ataque, ataque vence meio, meio vence defesa.** Ela diz quantos lances o jogo tem, sempre igual para os dois, e deixa os lances de quem levou vantagem um pouco mais limpos. Pesa pouco de propósito: a tática certa ganha perto de 45% e perde perto de 30%; quem chuta melhor ganha perto de 60% e perde perto de 20%.
- **A força do time não muda a partida.** Ela só limita a escolha: quem toca em Pronto primeiro joga com quem quiser, e o outro escolhe entre times com até 4 pontos de diferença.
- **30 s para a tática, 25 s para o lance.** Passou, o time joga no meio ou o lance se perde.
- **A primeira letra da sala diz o modo**, para quem abre o convite já saber o que vai jogar.
- **A escolha de time usa país e divisão**, como na carreira, no lugar da lista suspensa.
- **O craque da carreira fica de fora.** Os dois jogam com o mesmo atleta comum, sem visual, chuteira nem pé da carreira, e a narração usa o melhor meia ou atacante do elenco de começo de jogo.
- **A escolha de time abre sozinha** quando o adversário entra na sala, e o overall de cada time aparece até o fim.

## Contra a máquina
- **É a mesma sala, sem internet.** Do outro lado fala um robô (`robo` em `ui/duelo.ts`) pelos mesmos recados que viriam de outro celular, com as regras de `core/robo.ts`. O que funciona contra ela funciona contra um amigo.
- **Três níveis**, os mesmos robôs que medem o balanceamento. Não pede nome.

## Nome de usuário único
- **Funciona sem e-mail.** O aparelho guarda um segredo e o banco guarda só o resumo dele. Quem limpar o navegador perde o nome, até existir a conta.
- **Maiúscula, acento, espaço e pontuação não diferenciam**: "Zé Gol" e "ze.gol" são o mesmo nome.
- **Sem internet para conferir, o nome vale só naquela vez**, para não travar o jogo.
- **Entrar com e-mail prende o nome à conta** (`vincular_nome`) e leva a carreira junto. Está pronto, mas escondido: o Supabase só envia código para a equipe do projeto enquanto não houver um serviço de e-mail próprio.
- **As duas funções abertas são de propósito.** O painel do Supabase avisa sobre elas; a tabela `nomes` não tem leitura nem escrita direta.

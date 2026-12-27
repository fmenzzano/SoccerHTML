# Próximas etapas

Plano aprovado pelo autor. **Etapa 1 implementada** (seção 10 diz o que mudou em relação à proposta). Números marcados como "meta" são ponto de partida e são calibrados com os robôs.

## 1. Como estava antes da Etapa 1

Medido com robôs em 756 jogos de primeira temporada (três níveis de habilidade, 252 jogos cada).

| O que você sentiu | O que o código faz | Medida |
|---|---|---|
| Nota 10 mesmo errando | Gols somam tanto que os erros somem | 109 das 121 notas 10 (90%) tiveram pelo menos um erro |
| Joguei muito e perdi | Os gols do rival são sorteados no apito inicial e nada que você faça muda isso | O rival marca 1,9 a 2,5 por jogo, jogue você bem ou mal. Com 2 ou 3 gols e assistências somados, você ainda perde 27% a 34% |
| 6 a 5 com 4 gols | Raro, mas possível pelo mesmo motivo | Com 4 ou mais participações, 0% a 5% de derrota |
| Depois do jogo, cai em "novo jogo" | A tela inicial é quase toda o próximo jogo; energia e moral ficam embaixo | |
| O campinho não bate com o lance | A distância é aproximada e fixa por tipo; o lado do campo é aleatório | Pênalti aparece a uns 18 m do gol, e na cena está a 11 m |
| (achado meu) Chance que some | Se sai um gol no mesmo minuto da sua chance, ela é descartada | 145 de 5.456 chances (2,7%) |

## 2. A ideia central

**Tudo se liga em um ciclo:** jogar bem → técnico, elenco e torcida gostam → mais lances e mais dinheiro → corpo e casa melhores → mais energia → jogar bem. Errar faz o ciclo andar para trás, mas sempre existe uma saída gratuita, para ninguém ficar preso.

Regra para cada tela nova: ou ela muda o próximo jogo, ou não entra.

## 3. Partida

### Nota e craque são coisas separadas
- **Nota** mede execução. Gol, assistência, passe e drible somam; erro e chute defendido tiram. **Errar não proíbe o 10**: quem decide o jogo ainda chega lá.
- Partida sem erro, com pelo menos 5 lances, ganha um bônus.
- **Craque da partida** mede impacto e compara você com os outros 21.
- O pós-jogo mostra de onde veio a nota: "+1,5 gol", "-0,5 passe errado".

### Seu desempenho decide o jogo
Entra uma barra de **Momento**, visível no placar, que cada lance empurra para um lado.
- **Momento alto:** o time cria mais, o rival cria menos e você recebe mais bolas.
- **Momento baixo:** o contrário.
- **Erro tem consequência visível:** passe errado pode virar contra-ataque narrado. O gol do rival passa a ter motivo.
- **Freio:** no mínimo 3 lances por jogo e, depois de uma sequência ruim, um lance mais simples para se recuperar. Sem isso, dois erros no começo matariam a partida.
- **Peso por divisão:** nas divisões fracas o craque resolve sozinho. Na elite, a força do rival pesa mais.

Metas entre times de força igual, na Série B:

| Sua atuação | Vitória | Derrota |
|---|---|---|
| 4 ou mais participações e no máximo 1 erro | 97% | quase nunca |
| 2 ou 3 participações | 65% | 12% |
| 0 ou 1 participação | 25% | 45% |

Gols sofridos em média: de cerca de 2,3 para 1,3.

### Esforço e posição
Dois controles, que podem mudar durante o jogo:

| Posição | Lances que aparecem | Efeito |
|---|---|---|
| Recuado | Mais passe e lançamento | Time sofre menos, gasta menos energia |
| Meio | Equilibrado | Neutro |
| Avançado | Mais chute, drible e pênalti | Time fica mais exposto no contra-ataque |

O esforço (poupar, equilibrado, dar tudo) continua definindo quantos lances e quanto cansa. **Uma estrela marca você no campinho** e muda de lugar com a posição escolhida.

### Campinho ligado ao lance
Vale a pena e é simples, porque o lance já é calculado antes de abrir. Quando surge a chance, bola, companheiros e marcadores do campinho vão para as posições reais da cena; em seguida a câmera mergulha naquele ponto. O que você viu de cima é o que vai jogar.

### Dificuldade vem do rival
Uma escala única de força, de 1 a 100, para todos os clubes do mundo. Ela já define o goleiro e passa a definir também a pressão da marcação, o tempo do drible e quantas bolas você recebe. Aparece antes do jogo em cinco níveis.

## 4. Vida fora de campo

### Depois do jogo
Resultado e nota → barras subindo ou descendo com o motivo → **tela do atleta**. O próximo jogo vira um botão, não a tela inteira.

### A semana (minha sugestão para os atributos pessoais)
Barras que só sobem e descem cansam. Proponho **dois espaços por semana**, e você escolhe como gastar:

| Ação | Ganha | Custa |
|---|---|---|
| Treinar | Atributo | Energia |
| Descansar | Energia | Nada, só o espaço |
| Churrasco com o elenco | Elenco | Dinheiro, pouca energia |
| Conversar com o técnico | Técnico, conforme a resposta | Só o espaço |
| Evento com a torcida ou patrocinador | Torcida, dinheiro | Energia |

Em algumas semanas aparece um **dilema** curto com duas respostas. Exemplo: "O técnico quer você recuado no clássico. Aceita?" Aceitar agrada ao técnico; recusar agrada à torcida, se você fizer gol. Meta: menos de 20 segundos entre dois jogos para quem quer correr.

### Treino jogável
O atributo sobe **jogando**, não só apertando +1. Cada atributo ganha um exercício curto no campo 3D, com 20 níveis e até 3 estrelas: acertar alvos no gol, passar entre cones, curva por fora da barreira, sequência de dribles. Os pontos ganhos em partida continuam, com peso menor.

### Relações

| Barra | Sobe | Desce | O que muda |
|---|---|---|---|
| Técnico | Vitória, nota boa, craque, obedecer | Derrota, nota ruim, pedir para sair | Titular ou banco, quantidade de lances, aumento |
| Elenco | Passe certo, assistência, convívio | Perder a bola, só chutar | Quanto passam para você e como finalizam seus passes |
| Torcida | Gol, clássico, título | Jejum, trocar por rival | Momento inicial em casa, patrocínio, propostas |

Exemplo do técnico: derrota -4, craque da partida +6. Perder sendo o craque ainda soma.

### Energia e banco
- Abaixo de 40 de energia, ou com o técnico muito insatisfeito, você começa no **banco**: entra no segundo tempo, com menos lances e meio salário.
- Recuperar rápido custa dinheiro (isotônico, fisioterapia). Recuperar devagar é grátis (descansar). Quebrado, você sofre, mas não trava.

### Economia

| Fase | Sensação | Ordem de grandeza por jogo |
|---|---|---|
| Início na Série B | Escolher entre isotônico e chuteira | R$ 450 |
| Titular da Série A | Folga, primeira casa | R$ 4 mil a R$ 10 mil |
| Elite | Abundância, coleção | R$ 15 mil ou mais |

- **Moradia:** pensão, casa simples, apartamento, cobertura. Cada uma recupera mais energia por semana e tem custo mensal.
- **Carro:** reduz o cansaço de jogo fora e, mais caro, atrai a torcida e patrocinador.
- **Patrocínio:** contrato com meta, como "5 gols em 6 jogos".
- **Não incluo cassino**, que aparece nas suas imagens, nem compra com dinheiro real.

## 5. Conquistas

Uma sala de troféus com taças, prêmios e 300 conquistas, em bronze, prata, ouro e lenda.

| Família | Qtd. | Exemplos |
|---|---|---|
| Gols | 50 | Primeiro gol, hat-trick, de falta, 100, 500, **1.000 (lenda)** |
| Passe e drible | 45 | 5 passes sem erro, 100 assistências |
| Partida e nota | 35 | Nota 10, virada, craque 10 vezes |
| Clube e temporada | 40 | Acesso, invicto, ídolo do clube |
| Títulos | 45 | Cada taça, bicampeonato, tríplice coroa |
| Seleção | 25 | Convocação, gol em Copa, campeão do mundo |
| Vida e dinheiro | 35 | Primeira casa, relações no máximo |
| Secretas | 25 | Situações raras, reveladas ao acontecer |

Marcos dão uma estrela ao lado do nome. A contagem começa na Etapa 2 e cada etapa libera as famílias que já dá para cumprir, sem conquista impossível na lista.

## 6. Clubes e campeonatos

### Times de 2027 (definidos em dezembro de 2026)
**Série A:** Athletico-PR, Atlético-MG, Bahia, Bragantino, Corinthians, Coritiba, Cruzeiro, Flamengo, Fluminense, Fortaleza, Grêmio, Juventude, Mirassol, Novorizontino, Palmeiras, Santos, São Paulo, Vasco, Vila Nova, Vitória.

**Série B:** Athletic, Atlético-GO, Botafogo, Botafogo-SP, Ceará, Chapecoense, CRB, Criciúma, Cuiabá, Ferroviária, Goiás, Inter de Limeira, Internacional, Maringá, Náutico, Operário-PR, Remo, Santa Cruz, São Bernardo, Sport.

**Série C:** 24 clubes, necessária para existir rebaixamento. Lista a conferir na etapa.

**Libertadores 2027, brasileiros:** Flamengo, Palmeiras, Cruzeiro, Fluminense, Bahia e Grêmio nos grupos; Athletico-PR e Santos na fase preliminar.

O começo continua em um clube fraco da Série B.

### Nome real, escudo próprio
Uso nomes, cidades e cores reais, com escudo desenhado por nós e **jogadores fictícios**. Escudo é marca do clube, e nome de atleta sem autorização já rendeu condenação a jogo no Brasil (caso Vagner Mancini contra a Sega). Nome de clube também pode exigir licença, então usar só o nome reduz o risco, mas não o zera. Antes de ganhar dinheiro com o jogo, consulte um advogado. Os nomes ficam em arquivo separado, para trocar tudo sem mexer nas regras.

### Caminho entre competições

```
Série C <-> Série B <-> Série A ---> Libertadores ---+
                          |                         |
                    Copa do Brasil --> Libertadores  +--> Mundial (semi e final)
Ligas europeias -----------------> Champions League -+
Boa fase --> Seleção --> Copa América / Copa do Mundo
```

- **Brasil:** 4 primeiros da Série A nos grupos da Libertadores, 5º na fase preliminar; campeão da Copa do Brasil nos grupos e vice na preliminar. Série B: 2 sobem direto e 2 por playoff.
- **Europa:** Inglaterra, Espanha, Itália, Alemanha, França e Portugal, com escolha do país no início. Ali também se começa em clube pequeno, da segunda divisão. Listas conferidas na etapa.
- **Mundial:** formato antigo, dois jogos.
- **Seleção:** convocação por nível, fase, fama e força da liga. Copa América e Copa do Mundo de quatro em quatro anos, com seleções na mesma escala de força.

### Tamanho da temporada
Com 38 rodadas mais copas seriam mais de 50 jogos por ano e mais de 1.000 na carreira. Recomendo **turno único: 19 rodadas com os 20 clubes reais**, mais copas. Dá cerca de 20 a 36 jogos por ano. Em uma carreira de uns 600 jogos, 1.000 gols pede 1,7 por jogo: possível, e só para lenda.

### Antes do jogo
Tabela com as duas posições destacadas, últimos resultados, dificuldade, o que está em jogo ("vencendo, entra na zona da Libertadores"), esforço e posição.

## 7. Tutorial

Ao criar o jogador: **"Aprender em 2 minutos"** ou **"Já sei jogar"**. Também fica em Opções. Seis situações de jogo, uma frase cada e uma mão mostrando o gesto; repete até acertar, com botão de pular sempre visível.

1. Chute simples. 2. Chute com curva. 3. Passe curto. 4. Lançamento no espaço. 5. Drible: ler o bote e sair para o outro lado. 6. Falta com barreira.

O teste no clube vem depois e vale o contrato.

## 8. Como fica no código

- `src/data/mundo/`: países, clubes, seleções e competições. Só dados, um arquivo por país.
- `src/core/competicao/`: três formatos genéricos (liga, grupos, mata-mata) e regras de vaga. Champions e Libertadores viram configuração, não código próprio.
- `src/core/calendario.ts`: monta a temporada com as competições do clube e da seleção.
- `src/core/vida.ts`: energia, relações, semana, compras. `src/core/conquistas.ts`: lista e contadores.
- **Save versão 2:** converte a carreira atual. Seu clube fictício vira um clube real de força parecida; atributos, dinheiro e gols ficam.
- **Login:** tela, código por e-mail, tabela e regras de acesso já existem. Faltam o projeto no Supabase, a chave pública e o teste real. O save novo cabe na mesma tabela.

## 9. Ordem de implementação

Cada etapa é um PR publicado, para você jogar antes da próxima.

| Etapa | Entrega | Pronto quando |
|---|---|---|
| **1. Partida justa (feita)** | Nota, craque, Momento, contra-ataque, posição, estrela, campinho ligado ao lance, chance perdida, tutorial, relação com o elenco, camisa 10, capitão, rebote, chuteiras por faixa, situações de jogo | Metas da seção 3 batidas pelos robôs; nota 10 rara e explicada na tela |
| **2. Vida do atleta (feita)** | Tela do atleta, semana, relações, energia e banco, economia, casa e carro, sala de troféus com as primeiras conquistas | Robô quebrado consegue se recuperar; robô bom chega à abundância |
| **3. Brasil real (feita)** | Clubes reais, Séries A, B e C, Copa do Brasil, pré-jogo com tabela, conversão do save | 20 temporadas simuladas sem tabela ou vaga errada |
| **4. América e Mundial (feita)** | Libertadores e Mundial, com campeões europeus simulados | Vagas conferidas com a regra real |
| **5. Europa (feita)** | Seis países, Champions, escolha do país no início | Transferência nos dois sentidos |
| **6. Seleção** (feita) | Convocação, Copa América, Copa do Mundo e Copa do Mundo de Clubes | Força das seleções gera campeões plausíveis |
| **7. Treino jogável e fechamento** | Exercícios com 20 níveis, dilemas, 300 conquistas completas | Todas as conquistas alcançáveis |

A Etapa 1 vem primeiro porque o resto depende de o resultado parecer justo. Os clubes vêm depois da vida do atleta porque a semana e as relações mudam o save, e é melhor convertê-lo uma vez só.

## 10. Etapa 1: o que o autor mudou e como ficou

- **Evolução lenta.** Cada partida dá experiência conforme a nota, e 80 de experiência viram 1 ponto livre. Treino e ações em campo sobem o atributo que usam (ver `docs/DECISOES.md`).
- **Elenco.** Cresce com vitórias, assistências e tempo de clube; cai com derrota e passe errado. Em clube novo recomeça em 60. No máximo, você recebe a bola mais perto do gol e mais vezes.
- **Camisa 10 e faixa são conquistadas.** A 10 pede 6 jogos, elenco 68 e técnico 62. A faixa pede 20 jogos, elenco 82 e técnico 72.
- **Capitão** toca em um companheiro para ele arrancar e, uma vez por jogo, levanta o time.
- **Rebote** só volta para você se sobrar perto da linha do seu chute. Fora disso, um companheiro pode aproveitar ou a jogada acaba.
- **Chuteiras:** 29, em cinco séries (Várzea, Profissional, Elite, Tecnologia e Lendas). As baratas trocam um atributo por outro, as do meio não tiram nada, e as lendas somam em tudo.
- **Situações de jogo** (aba Lances): 13 lances para testar sem mexer na carreira.

- **Impedimento** (pedido depois de testar): vale a posição de quem recebe na hora do toque. A linha aparece no gramado e o anel de quem passou dela fica vermelho. Não vale no escanteio nem atrás da bola. Custa menos que perder a bola e não abre contra-ataque.

### Ideias novas esperando aprovação
Cara a cara, cruzamento rasteiro, escanteio, tabela e contra-ataque. Só existem na aba Lances até o autor dizer quais entram nas partidas.

### Medido com robôs (primeira temporada, 252 jogos por nível)

| | Iniciante | Médio | Experiente |
|---|---|---|---|
| Nota média | 6,7 | 7,7 | 8,1 |
| Notas 10 | 2% | 6% | 19% |
| Pontos de atributo na temporada | 10 | 14 | 15 |
| Derrota com 2 ou 3 participações em gol | 15% | 7% | 3% |
| Derrota com 4 ou mais | 0% | 0% | 0% |

Ponto a vigiar: quem aceita toda proposta chega à Série A logo no primeiro ou segundo ano. A Etapa 3 refaz as divisões e recalibra isso.

## 11. Etapa 2: como ficou

- **Semana com dois espaços:** treinar, conversar com o técnico, churrasco e evento com a torcida. Espaço livre vira descanso (+14), então dá para ir direto ao próximo jogo sem perder nada.
- **Energia:** voltam 10 por semana, mais 6, 12 ou 18 conforme a casa. Jogo fora tira 6, 3, 1 ou 0 conforme o carro. Isotônico e fisioterapia, uma vez por semana cada.
- **Banco:** abaixo de 40 de energia ou de 28 com o técnico, você entra aos 55 minutos e recebe meio salário.
- **Torcida:** gol, vitória e clássico da cidade sobem; três jogos sem gol nem assistência e tempo derrubam. Em casa, ela define o Momento inicial. Também melhora o patrocínio.
- **Contas:** cobradas depois do jogo. Sem dinheiro, paga o que tem e a casa não ajuda naquela semana. Nunca fica saldo negativo.
- **Patrocínio:** meta em seis jogos (gols, assistências ou vitórias), com valor por jogo e prêmio.
- **Sala de troféus:** taças e 81 conquistas. Ouro e lenda dão estrela ao lado do nome.
- **Ficou para depois:** dilemas e exercícios com níveis (Etapa 7).

### Medido com robôs (10 carreiras de 5 temporadas por nível)

| | Iniciante | Médio | Experiente |
|---|---|---|---|
| Vitórias | 59% | 63% | 67% |
| Energia média no apito inicial | 70 | 70 | 71 |
| Dinheiro no fim do 1º ano | R$ 9,9 mil | R$ 17,5 mil | R$ 19,4 mil |
| Dinheiro no fim do 5º ano, já com casa e carro | R$ 76 mil | R$ 129 mil | R$ 189 mil |
| Conquistas em 5 anos, de 81 | 39 | 44 | 46 |

Um atleta sem dinheiro, exausto e brigado com todos volta a ser titular em até 15 jogos sem gastar nada (teste automático). Ponto a vigiar: as conquistas saem rápido nos primeiros anos.

## 12. Experiência: o que o autor pediu e como ficou

Pós-jogo em dois passos curtos, com barras animadas; Perfil com overall e anel de evolução; Jornada com passos, clubes e contrato; pedido para jogar em outro clube e recusa de proposta; chuteiras em lista única; uma tela com pergunta para cada atividade da semana; abertura do jogo e transições entre telas.

**Jogadores com nome real** (`src/data/elencos.ts`), a pedido do autor. O jogo é público: se alguém reclamar, sai do ar.

## 13. Etapa 3: Copa do Brasil e playoffs, como ficou

- **Copa:** antes das rodadas 3, 6, 9, 12, 15 e 18. Fica em Tabela, aba Copa, com o seu caminho e todos os confrontos. Passar de fase paga bicho, de R$ 400 a R$ 40 mil.
- **Pênaltis:** marcador das cobranças, narração e a sua cobrança na cena 3D.
- **Playoffs:** dois jogos depois da rodada 19, com o que falta para subir escrito antes da volta.
- As vagas na Libertadores chegaram com ela na Etapa 4.

Robôs (10 carreiras de 5 temporadas por nível: iniciante, médio e experiente): 21 a 22 jogos por ano; 1,1, 2,1 e 1,8 fases da Copa vencidas por ano; 0, 4 e 1 taças em 50 anos; acesso em 8 de 14, 8 de 9 e 6 de 6 playoffs. São poucos casos: servem para achar exagero, não para medir com precisão.


## 14. Etapa 4: Libertadores e Mundial, como ficou

- **32 clubes em 8 grupos**, um brasileiro por grupo, turno único (três jogos). Passam dois; oitavas, quartas, semifinal e final em jogo único, com pênaltis. São no máximo sete jogos, em datas que não batem com a Copa do Brasil.
- **Oitavas:** primeiro colocado em casa contra um segundo de outro grupo, como na regra de 2027.
- **Vagas:** no primeiro ano, os oito brasileiros reais de 2027. Depois, o campeão da América, o da Copa do Brasil e os melhores da Série A até completar oito. Os seis primeiros sempre entram.
- **Simplificado:** não há fase preliminar. Os vinte e quatro de fora são fixos: vinte e dois já garantidos nos grupos de 2027 e dois que estavam na preliminar (Atlético Nacional e Libertad).
- **Mundial:** semifinal contra um campeão de outro continente e final contra um europeu, em campo neutro, depois da última rodada (e do playoff, se houver).
- **Fora desta etapa:** mudança para clubes de fora do Brasil, que é a Etapa 5.

## 15. Etapa 5: Europa, como ficou

- **Seis países com duas divisões** e os clubes de 2026/27: Inglaterra, Espanha, Itália, Alemanha, França e Portugal. Turno único de 19 rodadas (17 onde a primeira divisão tem 18 clubes), três sobem e três caem.
- **Começo em qualquer país**, sempre em um dos três clubes mais fracos da segunda divisão.
- **Transferência nos dois sentidos.** Propostas chegam nas janelas (rodadas 1 a 3 e 9 a 11) e no fim do ano; dá para se oferecer em Jornada, Clubes, nas mesmas janelas.
- **O mundo não para:** as sete ligas correm juntas. Quem muda encontra a liga nova na mesma rodada, e a antiga segue sem você.
- **Copa nacional em cada país.** Com menos de 64 clubes, os mais fortes entram na segunda fase.
- **Champions com 36 clubes:** quatro jogos na fase de liga (na real são oito), passam 16, depois oitavas, quartas, semifinal e final em jogo único. Vagas: 5 ingleses, 5 espanhóis, 4 italianos, 4 alemães, 3 franceses, 2 portugueses e 13 convidados fixos.
- **Mundial de verdade:** o campeão da América e o da Europa do ano se encontram na final.
- **Fora desta etapa:** Liga Europa e times B, que não podem subir. No lugar de cinco deles entraram Zaragoza, Huesca, Paços de Ferreira, Belenenses e Varzim.

### Medido com robôs

Nível médio, 3 carreiras: do Brasil, 13 de 30 anos na Europa e uma Champions; da Inglaterra, 19 de 24 anos fora do Brasil e três vagas na Champions. Iniciante em Portugal: 55% de vitórias e uma vaga em 17 anos na Europa.

## 16. Etapa 6: seleção e Mundial de Clubes, como ficou

- **Calendário de quatro em quatro anos:** Copa América no ano 2 da carreira, Copa do Mundo de Clubes no ano 3, Copa do Mundo no ano 4, e recomeça no 6. O campeonato para depois da rodada 12 e volta quando você sai ou ganha. O Mundial de dois jogos no fim do ano continua.
- **Convocação:** overall, mais a fase (até 4), menos 3 na Série B e 6 na Série C. Titular com 71 na Copa América e 73 na Copa do Mundo; até 4 abaixo, reserva. Reserva que tira 7,5 ou mais vira titular.
- **Formatos:** Copa América com 16 seleções e seis jogos; Copa do Mundo com 48, oito melhores terceiros e oito jogos; Mundial de Clubes com 32 e sete jogos. Campo neutro, mata-mata com pênaltis.
- **Mundial de Clubes:** campeão continental dos últimos quatro anos tem vaga. O resto entra pela força, até três por país da Europa e cinco do Brasil. Durante o torneio ninguém troca de clube.
- **Fora da lista, o torneio acontece do mesmo jeito** e o jogo conta o que faltou, quem ganhou e onde o Brasil parou.
- **Elencos vivos:** a seleção é montada com os jogadores dos clubes naquele ano. São 62 seleções; os nomes que não jogam em clube do jogo estão no fim de `elencos.ts`. Força das seleções é estimativa nossa.
- **Dificuldade própria** (`dureza` em `tuning.ts`): o time carrega menos, o rival chega mais e marca melhor, e aperta a cada fase.

Medido com robôs, 60 torneios por linha:

| Títulos | Overall 70 | Overall 80 | Overall 90 |
|---|---|---|---|
| Copa do Mundo | 2 a 3% | 3 a 8% | 17 a 23% |
| Mundial de Clubes, pelo Palmeiras | 2 a 5% | 3 a 5% | 18 a 22% |
| Copa América | 7% | 10 a 20% | 27 a 32% |

Sem você, em 300 Copas do Mundo: Espanha 16%, Inglaterra 13%, França 11%, Argentina 10%, Portugal 9% e Brasil 4%.

## 17. Cobrança de craque: partida mais dura, metas, Europa e melhor do mundo

- **Marcação dobrada** (`cerco` em `partida.ts`): cresce com o quanto você sobra diante do rival, itens incluídos, com o peso do jogo e com os gols que você já fez nele. Tira lances e chutes, solta companheiros e põe um segundo homem na frente do gol. Força do chute e atributos não mudam.
- **Decisão aperta** (`dureza`): reta final, quartas, semifinal e, acima de todas, a final.
- **O erro do craque pesa** (`abalo`): gol feito perdido, drible perdido, passe errado, chute defendido, e quase nada para lançamento, falta e impedimento. Assistência que o colega perde não conta contra você. O peso cresce com a camisa 10, a faixa e a fama; novato não sente.
- **Jogo ganho segura:** com dois ou três gols de vantagem a bola chega menos.
- **Metas da diretoria:** campeonato, taça e participação em gols. Pagam salários; as que faltam tiram confiança e torcida. Trocou de clube, as metas são outras.
- **Técnico, elenco e torcida esfriam**, mais para quem é famoso.
- **Europa:** salário maior, luvas na assinatura, clube forte ensina mais e a elite de lá soma 20%. Mais propostas na mesa ajudam a negociar.
- **Temporada grande vira futebol:** de 0 a 3 pontos em cada atributo no fim do ano.
- **Melhor do mundo:** o ano pesa mais do que o overall. Copa do Mundo, artilharia da Copa e Champions são o que mais conta; depois gols, nota e título da liga. Os três primeiros recebem prêmio.
- **Itens:** as preparações que somam em tudo rendem 25% menos a cada uma em sequência (piso de 40%) e voltam ao normal em 14 jogos.

Medido com robôs seguindo uma carreira de overall 67 com itens, 6 carreiras de 4 anos:

| | Antes | Agora |
|---|---|---|
| Vitórias | 80 a 90% | 70 a 74% |
| Gols por jogo | 1,7 a 1,9 | 0,9 a 1,2 |
| Vitórias por 5 ou mais | 29 a 38% | 5 a 10% |
| Ligas ganhas | 23 de 24 | 14 de 24 |
| Jogos com as três relações em 95 ou mais | 54 a 86% | 0 a 7% |

### Quem leva o melhor do mundo

Medido com `scripts/melhor.ts` (56 anos por caso, 14 anos de Copa em cada):

| Ano de Copa do Mundo | Overall 72, no Brasil | 82, no Brasil | 80, na Europa | 88, na Europa |
|---|---|---|---|---|
| Campeão e artilheiro | 36% | 100% | 86% | 100% |
| Campeão, 5 gols | 0% | 36% | 14% | 93% |
| Artilheiro, sem a taça | 0% | 36% | 21% | 86% |

Fora da Copa, com overall 88: campeão da Champions levou nos 18 anos medidos; sem nenhum título, em 1 de 11. Na Copa sem você, o artilheiro termina quase sempre com 6 a 12 gols (antes, 9 a 19).

### Festa do título

No jogo que vale a taça (final, ou a rodada da liga em que ninguém mais alcança), o apito abre uma cena 3D de 15 segundos: o craque ergue a taça, o time o joga para o alto, volta olímpica e retrato com o cartão da conquista. Dá para pular e rever. Cada competição tem uma taça desenhada por nós.

**Fila de marcadores (pedido do autor, feita):** o lance de drible pode ter dois ou três marcadores em sequência, com chute no fim ou no meio.

**Falta com mira e curva puxada (pedido de usuários, feita):** a mira mostra o caminho da bola e, no ar, arrastar para o lado entorta o chute. A curva no ar saiu depois, a pedido do autor: ficou a do traço.

## 18. Online
**Etapa 1, pronta: pênaltis.** Botão no menu, só com apelido. Lista de quem está online com desafio, convite por link no WhatsApp, sala de espera, cinco cobranças e alternadas, revanche e retrospecto entre os dois.

**Etapa 2, pronta: amistoso.** Narrado, com cerca de quatro chances para cada um e habilidade igual. O primeiro escolhe o time e o segundo vê times de força parecida. Tática secreta (defesa, meio ou ataque), que dá para trocar no intervalo. Empate vai para os pênaltis da etapa 1.

**Depois dela:** lances em pares, jogo contra a máquina e nome de usuário único.

**Falta fazer: conta por e-mail.** O código e as tabelas estão prontos. Para ligar: 1) cadastrar um serviço de e-mail (SMTP) em Authentication, no painel do Supabase; 2) no modelo de e-mail, trocar o link pelo código (`{{ .Token }}`); 3) preencher `src/config/nuvem.ts` com o projeto de `src/config/online.ts`.

## Fontes
- Europa 2026/27: páginas de temporada da Wikipedia em inglês (Premier League, EFL Championship, La Liga, Segunda División, Serie A, Serie B, Bundesliga, 2. Bundesliga, Ligue 1, Ligue 2, Primeira Liga, Liga Portugal 2 e a fase de liga da Champions)
- Copa do Brasil 2027: [Super Rádio Tupi](https://www.tupi.fm/?p=2579563), [Tribuna de Jundiaí](https://tribunadejundiai.com.br/mais/esportes/copa-do-brasil-2027-veja-os-jogos-da-primeira-fase/). Playoffs da Série B: [CBF](https://www.cbf.com.br/futebol-brasileiro/noticias/competicoes-ranking/a/brasileirao-serie-b-comeca-com-novo-formato), [Diário do Nordeste](https://diariodonordeste.verdesmares.com.br/opiniao/colunistas/alexandre-mota/fortaleza-vai-ter-vantagem-no-mata-mata-contra-o-criciuma-pelo-acesso-a-serie-a-veja-1.3805985)
- Série A 2027: [GCMais](https://gcmais.com.br/noticias/2026/12/03/saiba-quem-sao-os-20-times-que-vao-disputar-a-elite-do-brasileirao), [Canal GOAT](https://canalgoat.com.br/noticias/brasileirao-serie-b/serie-a-2027-fecha-o-quarteto-de-promovidos-novorizontino-juventude-vila-nova-e-fortaleza.html)
- Série B 2027: [CNN Brasil](https://www.cnnbrasil.com.br/esportes/brasileirao/veja-os-participantes-da-serie-b-do-campeonato-brasileiro-de-2027/). Série C: [Correio](https://www.correio24horas.com.br/esportes/com-rebaixados-e-promovidos-serie-c-2027-define-todos-os-24-participantes-veja-lista-1126)
- Libertadores: [ABCD Jornal](https://abcdjornal.com.br/esporte/noticia/2026/12/03/libertadores-2027-tem-8-vagas-para-times-brasileiros-confira-os-classificados/), [Olympics](https://www.olympics.com/pt/noticias/copa-libertadores-2027-times-classificados)
- Direitos: [Trivela](https://trivela.com.br/games/ea-sports-fc-fifa-dificil-jogadores-brasileirao/), [Máquina do Esporte](https://maquinadoesporte.com.br/e-sports/ea-fc-como-legislacao-do-pais-segue-barrando-presenca-de-times-brasileiros-no-game/)

**Adiantado a pedido do autor:** clubes reais das Séries A, B e C de 2027, turno único de 19 rodadas, quatro acessos e quatro quedas, e botão Nova carreira. Da Etapa 3 faltam Copa do Brasil, playoffs de acesso da Série B e vagas continentais. A Série C joga 19 das 23 rodadas possíveis, para a temporada ter o mesmo tamanho em todas as divisões. Quem cai para a última posição da C não sai do mapa: a Série D não existe no jogo.

Listas e regras vieram de resumos de busca; confiro cada uma na página oficial ao implementar a etapa.

# Construa um jogo web de carreira de futebol para celular

Você é o desenvolvedor principal deste jogo: game design, código, direção visual e balanceamento. Leia este documento inteiro antes de escrever código.

**Nome provisório:** Camisa 10 (slug `camisa10`). Deixe o nome em uma única constante, porque ele pode mudar.

## 1. O que é o jogo

O jogador cria um atleta de 16 anos em um clube da quarta divisão brasileira e joga a carreira dele até a aposentadoria. O jogo tem duas camadas:

1. **Carreira e campeonato, com a pegada do Brasfoot:** quatro divisões, tabela, artilharia, copa, acesso, rebaixamento, transferências, salário. O mundo todo é simulado, inclusive os jogos dos outros clubes.
2. **Lances jogáveis em 3D:** a partida corre em ritmo acelerado e para nos momentos em que a bola chega ao atleta. O jogador resolve o lance com o dedo.

**Referências e o que aproveitar de cada uma:**

- *New Star Soccer:* a estrutura de carreira de um atleta e a partida contada por lances. O chute em duas etapas (escolher direção, depois clicar em um ponto da bola) deve ser abandonado, porque quebra o ritmo.
- *Brasfoot:* campeonato vivo, leitura rápida, partida que passa em minutos, vontade de jogar "só mais uma rodada".
- *Score! Hero:* desenhar a trajetória da bola com o dedo, câmera cinematográfica.
- *Retro Goal:* tempo desacelerado na hora de decidir, partida curta.

Use as referências só como mecânica. Não copie nomes, textos, layout, ícones, sons ou arte. Os clubes são fictícios, com cidades brasileiras reais; não use nomes, escudos ou jogadores reais.

**Prioridade em caso de conflito:** sensação do chute > fluidez > clareza na tela > profundidade da carreira > quantidade de conteúdo.

## 2. Contexto de uso

- Abre por um link enviado no WhatsApp, direto no navegador, sem instalar e sem cadastro.
- Celular em pé, uma mão, polegar. No PC, funciona com mouse em uma moldura vertical centralizada.
- Do toque no link até o primeiro chute: no máximo 20 segundos. A primeira tela jogável é um chute a gol, antes de criar o atleta.
- Partida: 2min30 a 3min30. Intervalo entre partidas: 20 a 40 segundos de decisões.
- Temporada: cerca de 1 hora. Carreira: até 20 temporadas.
- Não existe espera em tempo real, energia paga ou anúncio. O jogador pode jogar o dia inteiro.
- Todo o texto em português do Brasil, com linguagem de futebol.

## 3. Jogabilidade dos lances

Esta é a parte mais importante do projeto. Um único gesto define direção, altura, força e efeito.

### 3.1 Chute

**Câmera:** atrás da bola, baixa, em 3D. Enquadre dinamicamente para que o gol ocupe de 60% a 75% da largura da tela e fique na metade superior, com a bola no quinto inferior.

**Sequência:**

1. A bola chega ao atleta e o tempo cai para 0,25x, com transição de 150 ms.
2. Um anel fecha em volta da bola. Ele indica o momento ideal do contato.
3. O jogador põe o dedo na bola (área de toque mínima de 88 px) e arrasta em direção ao gol.
4. Ao soltar, o tempo volta ao normal, o atleta chuta e a câmera acompanha a bola.

**Como o gesto vira chute:**

| Gesto | Resultado |
|---|---|
| Ponto final do arraste, projetado por raycast no plano do gol | Alvo: lado e altura. Acima do travessão, a bola sobe de verdade |
| Velocidade do arraste, em alturas de tela por segundo (0,8 = fraco, 4,0 = máximo) | Força, limitada pelo atributo Força |
| Desvio lateral do traço em relação à reta entre início e fim | Efeito. Traço curvado para a direita faz a bola abrir para a direita e voltar |
| Momento em que o arraste começa, em relação ao anel | Qualidade do contato: perfeito, bom, ruim |
| Arraste curto e lento com o goleiro adiantado | Cavadinha |

**Tratamento do gesto:** use Pointer Events com `getCoalescedEvents` quando houver, reamostre o traço em 24 pontos, suavize e ignore tremores. Calcule a velocidade nos últimos 60% do traço. Cancele se o arraste for menor que 6% da altura da tela, sem gastar o lance.

**Precisão:** o jogador precisa sentir que a bola foi para onde ele mandou. O erro é um desvio gaussiano no plano do gol:

`sigma = base(Finalização) × fForça × fContato × fPressão × (distância / 20 m)`

- `base` vai de 1,10 m (atributo 20) a 0,18 m (atributo 95).
- `fForça`: 1,0 até 80% da força, subindo até 1,7 em 100%.
- `fContato`: perfeito 0,6; bom 1,0; ruim 1,8.
- `fPressão`: 1,0 a 1,4, conforme a distância do marcador, reduzido por Mentalidade.

**Prévia:** durante o arraste, desenhe a trajetória só no trecho inicial. O comprimento cresce com o atributo Efeito, de 25% a 60% do caminho. Não mostre o ponto exato de chegada.

### 3.2 Física da bola

Escreva a física própria, sem engine externa, com passo fixo de 1/120 s e interpolação na renderização.

- Bola de 0,43 kg e raio 0,11 m; gol de 7,32 × 2,44 m; medidas oficiais do campo.
- Gravidade, arrasto quadrático (aceleração ≈ 0,013·v²) e efeito Magnus (≈ 0,0055·(ω × v)), rotação máxima de 60 rad/s.
- Quique, atrito na grama, colisão com traves, travessão, rede, barreira, goleiro e defensores.
- Resolva a velocidade inicial de forma iterativa, para a bola chegar ao alvo já considerando arrasto e efeito. Aplique o erro depois.
- Rede deformável, que reage no ponto de impacto.
- Física determinística: mesma seed e mesmo gesto produzem o mesmo resultado.

### 3.3 Goleiro e defensores

- O goleiro reage à trajetória real, com atraso de 180 a 380 ms e erro de leitura conforme o nível. Ele tem velocidade e alcance limitados e **nunca se teletransporta**. A defesa acontece só se a mão ou o corpo cruzar a bola.
- Resultados possíveis: encaixe, espalmada, rebote jogável, desvio na trave, frango raro.
- Posicionamento varia por goleiro. O jogador pode observar que ele está adiantado ou aberto de um lado e explorar isso.
- Defensores bloqueiam chute, fecham ângulo e pressionam. Com o tempo desacelerado, eles continuam se movendo; demorar tem custo.

### 3.4 Outros lances

| Lance | Controle |
|---|---|
| Passe rasteiro | Arrastar da bola até o companheiro ou o espaço à frente dele. Curva no traço contorna o marcador |
| Lançamento | Segurar a bola por 150 ms, até ela "levantar" com sinal visual, e arrastar até o ponto de queda |
| Drible | O marcador dá um sinal de peso para um lado. Deslizar para o outro dentro da janela de tempo. A janela cresce com Drible |
| Arrancada | Após o drible ou em profundidade, deslizar para desviar de um ou dois marcadores. Velocidade define a folga |
| Primeira, voleio, cabeceio | A bola vem pelo ar, o anel fecha mais rápido, mesmo gesto do chute |
| Falta | Chute com barreira e vento leve. Sem anel, com tempo para pensar |
| Pênalti | Mesmo gesto. O goleiro escolhe um lado e dá um sinal sutil 200 ms antes. Mentalidade amplia o sinal |

**Lances encadeados:** um lance pode levar a outro sem corte: drible → chute, passe → devolução → finalização. Até três etapas. A jogada encadeada deve ser a melhor parte do jogo. O companheiro que recebe um bom passe finaliza em cena e pode gerar assistência.

**Escolha:** em pelo menos metade dos lances, ofereça mais de uma solução viável (chutar, passar para um companheiro livre, driblar). O gesto decide, sem menu.

### 3.5 Resposta ao jogador

- Contato: som, vibração curta (onde houver suporte), deformação leve da bola, rastro proporcional à força.
- Gol: 80 ms de congelamento, rede, torcida, tremor leve da câmera, confete, comemoração e replay de outro ângulo. Tudo pode ser pulado com um toque.
- Gol no ângulo, de cobertura, de falta ou no fim do jogo tem narração e destaque próprios.
- Quase gol também emociona: trave tem som forte e reação da torcida.
- Depois de um erro, mostre a causa em poucas palavras: "Pegou cedo", "Força demais", "Goleiro leu".

### 3.6 Dificuldade esperada

| Situação | Conversão alvo |
|---|---|
| Iniciante, atributo 45, chute comum | 30% a 35% |
| Jogador experiente, atributo 45 | 45% a 50% |
| Jogador experiente, atributo 85, defesa de elite | 50% a 60% |
| Pênalti | 75% a 80% |

Habilidade do dedo e atributo do atleta devem pesar de forma parecida.

## 4. Partida

- Placar, relógio e narração curta, com um campo 2D pequeno mostrando a posse e o avanço da bola. A narração corre a cerca de 1 minuto de jogo por 1,2 segundo e para nos lances.
- De 5 a 8 lances por partida, conforme posição, nível do time, energia e postura.
- Postura ajustável durante o jogo: **Poupar**, **Normal**, **Dar tudo**. Altera o número de lances e o gasto de energia.
- O contexto muda o peso: perdendo aos 85 minutos, aparecem lances mais difíceis e decisivos.
- Nota de 0 a 10 no fim, com gols, assistências, passes, dribles e o melhor momento.

**Simulação dos outros jogos:** gols por distribuição de Poisson, `λ = 1,25 × exp(0,035 × (ataque − defesa rival))`, com +0,20 para o mandante, forma recente e limite entre 0,2 e 4,5. No jogo do atleta, os gols simulados do time usam cerca de 55% do λ; o resto sai dos lances jogáveis. Calibre para que um atleta mediano no time médio produza resultado médio.

## 5. Carreira e campeonato

### 5.1 Mundo

- Séries A, B, C e D, com 10 clubes cada: 40 clubes com nome, cidade, cores, escudo gerado em SVG, estádio, força, orçamento e estilo.
- 18 rodadas em turno e returno. Sobem 2, caem 2. Copa nacional em mata-mata, intercalada no calendário.
- Todos os clubes têm elenco com nome, posição, idade e nível. Artilharia, assistências e transferências são reais dentro da simulação.
- Um rival fixo e um companheiro de ataque com quem o atleta cria entrosamento.
- No fim da temporada: campeões, acessos, prêmios, envelhecimento, aposentadorias, revelações e mercado.

### 5.2 Atributos

De 1 a 99. Cada ponto precisa ser percebido no lance:

| Atributo | O que muda no jogo |
|---|---|
| Finalização | Dispersão do chute |
| Força | Velocidade máxima da bola e alcance |
| Efeito | Curva máxima e comprimento da prévia |
| Passe | Precisão, velocidade e tolerância de recepção |
| Drible | Janela de tempo e número de marcadores superáveis |
| Velocidade | Espaço ganho e tempo antes da pressão |
| Físico | Energia, resistência ao contato, queda de rendimento no fim |
| Mentalidade | Pressão, pênaltis, lances decisivos |

Começo: média 45, com um ponto forte escolhido na criação. Metas de evolução: cerca de 62 no fim da 2ª temporada, 75 na 5ª, pico de 85 a 90 entre a 9ª e a 11ª, declínio físico a partir dos 31 anos.

**Marcos:** nos níveis 60, 70, 80 e 90 o atributo libera uma habilidade visível, como chute de trivela, bola que cai no fim (folha seca), elástico, passe sem olhar ou segundo toque após rebote. O jogador escolhe uma entre duas.

### 5.3 Semana

Entre as partidas, o jogador escolhe **uma** de três cartas, geradas conforme o contexto:

- **Treino:** minijogo de 15 segundos com a própria mecânica de lance; o desempenho define o XP.
- **Descanso:** recupera energia.
- **Vida:** técnico, torcida, elenco, família, patrocinador ou imprensa. Situações curtas, com escolha e consequência clara.

Energia afeta rendimento e risco de lesão. Relação com o técnico define titularidade. Torcida influencia a pressão e as propostas.

### 5.4 Dinheiro e contratos

- Salário, bônus por gol e assistência, patrocínio por fama.
- Gastos com efeito no jogo: chuteiras (com perfis diferentes, sem uma melhor em tudo), preparador, fisioterapeuta, empresário.
- Gastos de estilo de vida: moradia, carro e itens que aparecem na tela inicial.
- Janela de transferências com propostas que obrigam a decidir: titular em clube menor ou reserva em clube grande.

### 5.5 Objetivos

Sempre mantenha três visíveis: um da partida, um da temporada e um da carreira. A carreira termina com uma tela de legado: números, títulos, gols marcantes e pontuação, pronta para compartilhar no WhatsApp.

## 6. Visual e som

**Lances:** 3D estilizado, com proporções levemente exageradas, cores fortes e iluminação de estádio. Aparência de jogo atual, longe do sprite antigo e sem buscar realismo.

- Campo com faixas de corte, desgaste e linhas nítidas; estádio que cresce por divisão, do campo de várzea com alambrado à arena; torcida instanciada com as cores dos clubes.
- Condições: dia, fim de tarde, noite, chuva.
- Atletas com uniforme, número, tom de pele e cabelo variados. Animações: parado, corrida, domínio, chute, passe, cabeceio, drible, queda, comemoração e defesas do goleiro.
- **Personagens:** procure modelos e animações com licença CC0 (por exemplo Quaternius e Kenney), confirme a licença e registre em `CREDITS.md`. Se não conseguir baixar ou não servirem, monte um personagem articulado por código, com animação procedural de boa qualidade. Não trave o projeto por falta de asset.

**Interface:** identidade própria, inspirada em transmissão esportiva e álbum de figurinhas. Evite o padrão de painel metálico com botões verdes e também o aspecto de painel corporativo genérico. Números grandes, uma ação principal por tela no alcance do polegar, transições de até 250 ms. Defina cores, tipografia e espaçamento como tokens antes das telas.

**Som:** Web Audio. Chute variando com a força, rede, trave, apito, torcida em camadas que reagem ao perigo. Botão de mudo sempre acessível; o jogo precisa funcionar bem sem som.

**Acessibilidade:** contraste AA na interface, informação nunca só por cor, uniformes sempre distinguíveis, opções para reduzir movimento e ampliar a janela de tempo.

## 7. Progresso salvo e login

1. **Sem cadastro para começar.** O save fica em IndexedDB, com três carreiras.
2. **Salvar após cada lance**, cada decisão e no `pagehide`. Ao reabrir, o jogo volta ao mesmo ponto, inclusive no meio da partida.
3. Grave o resultado do lance antes de exibir a animação, para que fechar a página não permita repetir.
4. Saves com `schemaVersion`, migração testada, soma de verificação e cópia do último estado válido.
5. **Nuvem na Fase 4, com Supabase:** login opcional, oferecido após a primeira partida com o texto "Salve sua carreira para continuar em qualquer aparelho".
   - Método principal: código de 6 dígitos por e-mail, digitado na mesma tela. Não use link mágico, porque ele abre em outro navegador e perde a sessão. Google é secundário, pois costuma ser bloqueado em navegadores embutidos.
   - Conflito entre aparelhos: compare revisão e data, mostre as duas carreiras e deixe o jogador escolher. Nunca sobrescreva sem perguntar.
   - RLS em todas as tabelas; cada usuário acessa só os próprios saves. Nenhuma chave de serviço no cliente.
6. O Safari pode apagar dados locais após 7 dias de uso sem visita ao site, e o navegador do WhatsApp pode ter armazenamento separado. Por isso, ofereça também exportar e importar a carreira por arquivo ou código, e explique como adicionar à tela inicial.

## 8. Técnica

- **Stack:** Vite, TypeScript estrito, Three.js, React para a interface, Zustand, `idb`, Vitest e Playwright. Use as versões estáveis atuais e consulte a documentação oficial em caso de dúvida.
- **Arquitetura:** separe a lógica pura da apresentação.

```
src/
  core/      regras puras, sem DOM: rng, física, gesto, partida, liga, carreira, economia
  scene/     Three.js: campo, atletas, câmera, goleiro, efeitos
  ui/        telas e componentes
  save/      IndexedDB, migrações, sincronização
  audio/
  data/      clubes, nomes, narração, eventos
  config/    tuning.ts com todos os números de balanceamento
docs/        GDD.md, DECISOES.md, BALANCEAMENTO.md
```

- `core/` não importa nada de `scene/` ou `ui/`. Toda aleatoriedade usa RNG com seed.
- O loop 3D não passa pelo ciclo de renderização do React.
- **Desempenho:** 60 fps em iPhone 12 e em Android intermediário, com mínimo de 30 em aparelho fraco. Até 120 draw calls, DPR máximo 2, qualidade adaptativa, zero alocação por quadro no loop. Carga inicial de até 2,5 MB e lance jogável em até 5 s no 4G.
- **Navegador móvel:** `touch-action: none` na área de jogo, `100dvh`, safe areas, bloqueio de zoom e de puxar para atualizar, `pointercancel`, perda de contexto WebGL, áudio liberado no primeiro toque, pausa ao sair da aba. `navigator.vibrate` não existe no iOS; trate a ausência. Mantenha gestos longe das bordas laterais, por causa do gesto de voltar.
- **WhatsApp:** Open Graph no HTML estático, com URL absoluta e imagem 1200×630 de até 300 KB. PWA com manifesto e ícones.
- **Painel de ajuste:** `?debug=1` abre controles deslizantes para os valores de `tuning.ts`, FPS, traço do gesto, trajetória e botão "copiar configuração". Eu vou usar esse painel no celular para calibrar o chute.

## 9. Testes

- **Unidade:** física, conversão do gesto, tabela e desempate, acesso e rebaixamento, economia, migração de save.
- **Balanceamento, `npm run sim`:** robôs com três níveis de habilidade executam 10.000 chutes por cenário e 200 carreiras. O relatório compara conversão, gols por jogo, evolução, dinheiro e títulos com as metas deste documento e sai em `docs/BALANCEAMENTO.md`.
- **Navegador:** Playwright em 390×844 e 360×740, com gestos reais. Tire capturas das telas e dos lances, **olhe as imagens** e corrija o que estiver feio, cortado ou ilegível antes de declarar a fase pronta.
- Nunca declare algo pronto sem ter executado. Se algo não puder ser testado, diga o quê.

## 10. GitHub e publicação

1. Meu usuário é `fmenzzano`. Use o repositório em que esta sessão foi aberta. Se não houver um, crie `fmenzzano/camisa10` com `gh`; se não tiver permissão, pare e me diga o que fazer. Não mexa nos meus outros repositórios.
2. Publique no GitHub Pages por GitHub Actions a cada merge na `main`, com `base` do Vite correto. Lint, tipos, testes e build precisam passar antes.
3. Uma branch e um PR por fase, commits pequenos em português.
4. Não coloque segredos no repositório. Não suba capturas de tela de outros jogos.
5. Crie `CLAUDE.md` com visão, prioridades, arquitetura, comandos, convenções e fase atual. Guarde este documento em `docs/GDD.md`. Registre decisões relevantes em `docs/DECISOES.md`.
6. No fim de cada fase, me envie o link público.

## 11. Fases

**Fase 0, base:** projeto, CI, publicação, `CLAUDE.md`, tokens visuais, página abrindo no celular pelo link.

**Fase 1, laboratório de chute:** chute completo com física, gesto, goleiro, câmera, rede, som, replay e painel de ajuste. Três cenários: bola parada, bola rolando, falta com barreira. Modo desafio de 10 chutes com pontuação e recorde.
*Pronta quando:* chutar repetidamente é divertido sem carreira nenhuma, 9 em cada 10 chutes vão visivelmente para onde o gesto indicou, as metas de conversão batem na simulação e roda a 60 fps.

**Fase 2, partida:** passe, lançamento, drible, arrancada, primeira, cabeceio, pênalti, lances encadeados, narração, postura, nota final.
*Pronta quando:* uma partida completa dura de 2min30 a 3min30 e dez partidas seguidas não parecem repetidas.

**Fase 3, carreira:** criação do atleta, 40 clubes, quatro divisões, copa, atributos, marcos, semana, contratos, dinheiro, três saves e retomada exata.
*Pronta quando:* é possível jogar cinco temporadas sem erro, com evolução dentro das metas.

**Fase 4, nuvem:** Supabase, login, sincronização, compartilhamento de gol e de carreira no WhatsApp. Me passe o passo a passo da configuração que depender de mim.

**Fase 5, profundidade:** mais eventos, clima, seleção, torneio continental, conquistas, desafio diário com ranking e, ao se aposentar, carreira de técnico no estilo Brasfoot no mesmo mundo.

## 12. Como trabalhar comigo

- Decida sozinho o que for detalhe e registre em `docs/DECISOES.md`. Pergunte só quando a escolha mudar o rumo do jogo ou custar dinheiro.
- Não entregue tela vazia, botão sem função ou texto provisório. Se algo ficou para depois, não mostre na interface.
- Não antecipe fases. Prefira menos conteúdo com acabamento melhor.
- Ao fechar cada fase, responda em até 10 linhas: link, o que testar, o que você verificou, limitações e próxima fase.

## 13. Comece agora

1. Me mostre um plano curto das Fases 0 e 1, com os principais riscos.
2. Sem esperar aprovação, execute as Fases 0 e 1 até o fim.
3. Publique, me mande o link e **pare**. Vou calibrar o chute no celular com `?debug=1` antes de liberar a Fase 2.

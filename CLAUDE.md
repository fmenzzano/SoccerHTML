# Camisa 10

Jogo web de carreira de futebol para celular, em português do Brasil. Direção atual: `docs/PROXIMAS-ETAPAS.md`, depois `docs/PLANO.md`. Pedido original: `docs/GDD.md` (onde discordarem, vale o plano).

**Etapa atual: 6 concluída (seleção, Copa América, Copa do Mundo e Mundial de Clubes); depois dela entrou a cobrança de craque (seção 17); a próxima é a 7 (ver `docs/PROXIMAS-ETAPAS.md`).** Partida narrada em texto; a cena 3D só abre quando a bola chega no jogador.

**Prioridade em conflito:** sensação do chute > fluidez > clareza na tela > profundidade da carreira > quantidade de conteúdo.

## Comandos

- `npm run dev`: desenvolvimento
- `npm run check`: lint, tipos, testes de unidade e build
- `npm run e2e`: Playwright em 390×844 e 360×740, contra o build (rode `npm run build` antes). Capturas em `.shots/`
- `npx tsx scripts/carreiras.ts [carreiras] [temporadas] [iniciante|medio|experiente] [empenho] [país]`: robôs jogam carreiras inteiras. Rode um processo por nível, em paralelo
- `npx tsx scripts/niveis.ts <nível>`: quanto rende um atleta de 60 a 100
- `npx tsx scripts/selecao.ts [torneios] [nível] [copa|america|clubes]`: quem ganha sem você e até onde um robô leva o time
- `npx tsx scripts/bagunca.ts`, `estraga.ts` e `telas.ts`: robôs que procuram bug na carreira, no save e nas telas (ver `docs/CORRECOES.md`)
- `npm run sim`: 10.000 chutes por cenário; compara com as metas e reescreve `docs/BALANCEAMENTO.md`

## Arquitetura

- `src/core/`: regras puras, sem DOM, sem Three.js, sem `Math.random` (o lint cobra). RNG sempre com seed.
- `src/scene/`: Three.js. O loop não passa pelo React.
- `src/ui/`: React e Zustand. `src/ui/tokens.css` define cores, tipografia e espaços.
- `src/save/`, `src/audio/`, `src/data/` (textos), `src/config/tuning.ts` (todo número de balanceamento), `src/config/app.ts` (nome do jogo e URL).

`core/lance.ts` simula o lance inteiro quando o dedo solta e grava os quadros. A cena só reproduz a gravação. Isso garante replay idêntico, resultado salvo antes da animação e as mesmas regras para jogador e robôs.

`core/patrimonio.ts` cuida de veraneio, negócios, aplicações, equipe, estilo de vida e namoro (telas em `ui/Patrimonio.tsx`). `core/trader.ts` sorteia o gráfico inteiro na compra e `ui/Trader.tsx` só mostra (meça com `npx tsx scripts/trader.ts`); `ui/Quantia.tsx` é a escolha de valor.

`core/elenco.ts` guarda o elenco de cada clube (overall, gols, idade), sorteia quem marca, ajusta o overall e faz o mercado; a tela é `ui/Ranking.tsx`. `core/metas.ts` tem as metas da diretoria e `core/melhor.ts` a corrida pelo melhor do mundo (telas em `ui/Metas.tsx` e `ui/Ranking.tsx`; meça com `npx tsx scripts/melhor.ts 14`). `posJogo.campeao` marca o jogo que valeu a taça; `scene/festa.ts` encena a festa e `ui/Taca.tsx` escreve por cima. `core/desempenho.ts` aplica os itens de `data/desempenho.ts` (seção Performance da loja): o bônus soma em `emCampo`, nunca na ficha.

Navegação: cinco abas (`inicio`, `treinos`, `tabela`, `jornada`, `mais`); o resto mora em `ui/Mais.tsx` (`MORA`). `core/abertura.ts` diz com quantos jogos cada parte da loja abre.

`data/uniformes.ts` diz a cor da bermuda, do meião e dos detalhes de cada clube; `c1` e `c2` são as cores do escudo.

`data/chuteiras.ts` lista as chuteiras por série e `ui/Bota.tsx` desenha cada uma pelo `id`: chuteira nova precisa dos dois. `JANELAS` (`core/carreira.ts`) diz em que rodadas dá para trocar de clube.

`ui/Carta.tsx` tem a carta do jogador, os medidores do Início e o radar; `ui/Overall.tsx` tem o número e a barra do overall, em Evoluir e no fim do treino; `ui/Vento.tsx` mostra o vento da falta com o que `core/vento.ts` calcula.

`core/liga.ts` (tabela), `core/copa.ts` (mata-mata), `core/liberta.ts` (grupos, Libertadores e Mundial), `core/champions.ts`, `core/torneio.ts` (os três torneios do meio do ano), `core/selecao.ts` (convocação), `core/partida.ts` (relógio e lances) e `core/carreira.ts` (dinheiro, evolução, propostas) são funções puras: recebem estado e devolvem estado. `core/vida.ts` (semana, energia, contas, patrocínio) muda a carreira entre dois jogos, `core/treino.ts` cuida das barras de atributo e dos sete treinos, `core/jornada.ts` diz os próximos passos e o que cada clube exige, `core/aparencia.ts` guarda visual e itens de luxo (desenho em `ui/Avatar.tsx`, `ui/Bem.tsx` e `scene/enfeites.ts`), `core/premios.ts` monta artilharia e prêmios, `core/janela.ts` a janela do fim do ano, `core/avisos.ts` diz onde aparece bolinha, `core/dilemas.ts` sorteia as situações de `data/dilemas.ts` e o desfalque, e `core/conquistas.ts` só lê contadores (`marcas`). `data/situacoes.ts` tem os lances da aba Lances e do tutorial. `ui/carreira.ts` grava a cada passo e `ui/Telas.tsx`, `ui/Jornada.tsx` e `ui/Atleta.tsx` desenham. O campinho da narração é só encenação (`ui/jogada.ts` move, `ui/Campinho.tsx` pinta): nada ali decide o jogo. Cuidado: o Windows não separa maiúsculas em nome de arquivo.

Corpo dos jogadores: `scripts/atleta.ts` modela e converte os movimentos, `src/assets/atleta.bin` é o resultado, `scene/ossos.ts` tem o esqueleto e `scene/atleta.ts` desenha com as mesmas chamadas do `Elenco` simples (`scene/bonecos.ts`), que só entra se o arquivo não baixar. As poses continuam em `scene/bonecos.ts`.

Falta: `core/falta.ts` calcula o caminho que a mira mostra, faz a bola de qualquer nível passar da barreira e aplica a curva da arrastadinha no ar. É a única exceção à gravação pronta: em `puxarNoAr` (`scene/palco.ts`) o lance é refeito com a mesma seed, e `decidiu` vem duas vezes (`parcial` ao sair do pé, definitivo quando a curva trava).

Drible: `core/drible.ts` monta a fila de marcadores (`criarFila`, `proximoMarcador`, `baterDaFila`); a cena emenda um no outro em `seguirDrible` (`scene/palco.ts`) e cada drible vira uma etapa do mesmo lance. `scene/carretilha.ts` diz por onde o corpo passa nas carretilhas; os pés ficam em `carretilhar` (`scene/atleta.ts`).

`ui/Rede.tsx` segura erro de tela. Save que não abre vai para `resgate` (`save/local.ts`) antes de qualquer gravação.

Login: `src/config/nuvem.ts` vazio esconde a conta. As tabelas já existem no projeto de `config/online.ts`; falta só o serviço de e-mail (seção 18 de `docs/PROXIMAS-ETAPAS.md`). O SQL com RLS está em `supabase/migrations/`.

Online: `core/duelo.ts` tem as regras da disputa entre dois celulares e lê os recados (`Aviso`); `online/conexao.ts` liga pelo Supabase Realtime (projeto em `config/online.ts`, separado do login); `ui/duelo.ts` conduz a sala e as cobranças e `ui/Online.tsx` desenha. Cada celular repete o estado inteiro, então recado perdido não trava. Quem bate decide o resultado. Mudou regra do duelo ou formato do recado? Suba `VERSAO`. Meça com `npx tsx scripts/duelo.ts`. O amistoso está em `core/amistoso.ts` (roteiro, táticas e a partida refeita a cada minuto, iguais nos dois celulares) e `ui/Amistoso.tsx`; meça com `npx tsx scripts/amistoso.ts`. `ui/Times.tsx` é a escolha de time. Contra a máquina é a mesma sala com o robô de `core/robo.ts` do outro lado. `online/nomes.ts` reserva o nome único.

Coordenadas: metros, origem no centro do gol sobre a linha, x para a direita de quem ataca, y para cima, z para dentro do campo.

## Convenções

- Código, commits e textos em português. Uma branch e um PR por fase.
- Mudou `tuning.ts` ou `core/`? Rode `npm run sim` e mantenha as metas.
- Mudou algo visual? Rode o e2e e olhe as capturas antes de dizer que está pronto.
- Nada de tela vazia, botão sem função ou texto provisório. Não antecipe fases.
- Clubes com nome e cores reais, escudos desenhados por nós; jogadores com nome real (`src/data/elencos.ts`, gerado; só acrescente jogador no fim da linha do clube, porque o save guarda a posição). Nomes só em `src/data/clubes.ts`, `src/data/europa.ts`, `src/data/mundo.ts`, `src/data/selecoes.ts`, `src/data/elencos.ts` e `src/data/jogadores.ts`. Assets só com licença registrada em `CREDITS.md`.
- Decisão relevante vai para `docs/DECISOES.md`.

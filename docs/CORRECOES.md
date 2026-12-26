# Testada bruta e plano de correção

Três robôs procuram bug. Rode depois de mexer em carreira, save ou telas.

| Robô | O que faz | Comando |
|---|---|---|
| `scripts/bagunca.ts` | Joga carreiras fazendo qualquer ação em qualquer ordem e confere dinheiro, atributos, tabelas, próximo jogo e se gravar e abrir de novo muda algo | `npx tsx scripts/bagunca.ts 4 6 10` (carreiras, anos, seed) |
| `scripts/estraga.ts` | Tira ou anula um campo do save por vez: o jogo recusa ou abre funcionando | `npx tsx scripts/estraga.ts 3` |
| `scripts/telas.ts` | Abre momentos sorteados no navegador e clica em tudo: erro, texto quebrado, sobra lateral, botão sem nome, beco sem saída. Um por vez, com o build servido | `npx tsx scripts/telas.ts http://localhost:4173/SoccerHTML/ 12 60 1 390` |

Os dois primeiros têm versão curta em `tests/`, e rodam a cada PR.

## O que foi achado, por gravidade

| # | Bug | Quem percebe | Correção | Teste |
|---|---|---|---|---|
| 1 | Save que não abre: o jogo começava do zero e gravava por cima | Perderia a carreira | A carreira crua vai para `resgate` no aparelho, e volta sozinha quando uma versão souber abrir. Recordes e opções ficam | e2e "carreira que não abre" |
| 2 | Erro em qualquer tela deixava a página em branco | Ficaria preso até recarregar | `ui/Rede.tsx`: "Abrir de novo" e "Salvar arquivo da carreira" | e2e "erro em uma tela" |
| 3 | Chuteira, histórico ou relação com o elenco estragados no save derrubavam telas | Save antigo ou editado | `consertar` em `core/carreira.ts` volta só aquele pedaço ao padrão | `bagunca.test.ts`, `estraga.test.ts` |
| 4 | Comprar casa de folga deixava energia acima do teto até reabrir o jogo | A barra caía sozinha ao reabrir | O teto vale já na compra | `bagunca.test.ts` |
| 5 | `procurar` quebrava com clube de país onde não se joga | Ninguém: a tela não lista esses clubes | Recusa o clube | `bagunca.test.ts` |

## O que não foi coberto
- Celular de verdade: os robôs usam o Chromium do computador, sem placa de vídeo. Safari do iPhone não foi testado.
- Números trocados na tabela de um clube (pontos de um save editado à mão) não são consertados; não derrubam o jogo.
- Sensação do chute e dificuldade: robô não substitui gente jogando.

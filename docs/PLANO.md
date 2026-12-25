# Plano da carreira

Direção pedida pelo autor depois de jogar a Fase 1. Substitui o GDD onde houver diferença. As etapas seguintes e as regras novas da partida estão em [PROXIMAS-ETAPAS.md](PROXIMAS-ETAPAS.md), que vale onde os dois discordarem.

## O que mudou
- A partida é narrada em texto, com um campinho animado. A cena 3D só abre quando a bola chega no jogador.
- A carreira começa sempre em um clube fraco da Série B (o GDD dizia Série D). São os clubes reais de 2027: 20 na Série A, 20 na B e 24 na C.
- A câmera ficou mais alta e afastada: o autor achou o atleta grande demais.
- O login passa a ser essencial. Até o projeto Supabase existir, a carreira vai a outro aparelho por código.

## Ciclo do jogo
Criar (nome, perna boa, ponto forte, tom de pele) → teste de 4 lances ou escolha entre três clubes → partida → pontos e dinheiro → evoluir, comprar chuteira, negociar → semana (treino, técnico, elenco, torcida ou descanso) → próxima rodada. São 19 rodadas por temporada, mais até seis jogos de Copa do Brasil e dois de playoff, dos 16 aos 36 anos.

## Partida
- As chances aparecem ao longo do jogo, de 3 a 9 por partida, conforme Momento, esforço, posição e elenco. Dar tudo gasta mais energia.
- Tipos: chute rolando, falta, passe, lançamento, drible e pênalti.
- Cada lance empurra o Momento: jogar bem faz o time criar mais e o rival menos; perder a bola pode virar contra-ataque.
- O goleiro acompanha a força do rival. Jogo importante, fim de jogo e fama deixam o lance mais difícil.

## Carreira
- A nota vira experiência, e experiência vira ponto. Atributo alto custa mais.
- Salário por jogo, mais 50% por gol e 30% por assistência. Clube maior paga mais.
- Propostas aparecem no meio e no fim da temporada; dá para se oferecer a um clube, conforme o overall, e recusar proposta agrada a técnico e torcida.
- Chuteiras em cinco séries, por preço; só as baratas tiram algum atributo.

## Ligar o login (precisa da conta do autor)
1. Criar um projeto em supabase.com e rodar `supabase/migrations/0001_saves.sql` no SQL Editor.
2. Em Authentication, Email Templates, pôr `{{ .Token }}` nos modelos "Magic Link" e "Confirm signup". O jogo pede código de 6 dígitos, não link.
3. O envio de e-mail embutido do Supabase é limitado e serve só para teste. Para abrir ao público, configurar um SMTP próprio.
4. Preencher `src/config/nuvem.ts` com a URL e a chave pública (anon/publishable). Nunca a `service_role`.

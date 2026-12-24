# Plano da carreira

Direção pedida pelo autor depois de jogar a Fase 1. Substitui o GDD onde houver diferença.

## O que mudou
- A partida é narrada em texto, com um campinho animado. A cena 3D só abre quando a bola chega no jogador.
- A carreira começa sempre em um clube fraco da Série B (o GDD dizia Série D). Há três séries de dez clubes.
- A câmera ficou mais alta e afastada: o autor achou o atleta grande demais.
- O login passa a ser essencial. Até o projeto Supabase existir, a carreira vai a outro aparelho por código.

## Ciclo do jogo
Criar (nome, perna boa, ponto forte, tom de pele) → teste de 4 lances ou escolha entre três clubes → partida → pontos e dinheiro → evoluir, comprar chuteira, negociar → próxima rodada. São 18 rodadas por temporada, dos 16 aos 36 anos.

## Partida
- Sete chances sorteadas (oito em jogo importante). A postura decide quantas viram lance: poupar cerca de metade, normal 80%, dar tudo todas. Dar tudo gasta mais energia.
- Tipos: chute rolando, falta, passe, lançamento, drible e pênalti.
- Jogar bem aumenta o embalo, e o time cria mais gols sem você.
- O goleiro acompanha a força do rival. Jogo importante, fim de jogo e fama deixam o lance mais difícil.

## Carreira
- Nota do jogo vira de 1 a 5 pontos. Atributo alto custa mais.
- Salário por jogo, mais 50% por gol e 30% por assistência. Clube maior paga mais.
- Propostas aparecem no meio e no fim da temporada; pedir para sair aumenta a chance e derruba a moral.
- Chuteiras somam em um estilo e tiram de outro.

## Ligar o login (precisa da conta do autor)
1. Criar um projeto em supabase.com e rodar `supabase/migrations/0001_saves.sql` no SQL Editor.
2. Em Authentication, Email Templates, pôr `{{ .Token }}` nos modelos "Magic Link" e "Confirm signup". O jogo pede código de 6 dígitos, não link.
3. O envio de e-mail embutido do Supabase é limitado e serve só para teste. Para abrir ao público, configurar um SMTP próprio.
4. Preencher `src/config/nuvem.ts` com a URL e a chave pública (anon/publishable). Nunca a `service_role`.

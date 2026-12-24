# Balanceamento

Gerado por `npm run sim`, com 10.000 chutes por cenário e atleta.

"Chute comum" é a média entre bola parada e bola rolando.

## Conversão

| Situação | Meta | Chute comum | Parada | Rolando | Falta | Resultado |
|---|---|---|---|---|---|---|
| Iniciante, atributo 45 | 30 a 35% | **30.5%** | 30.3% | 30.6% | 18.3% | dentro |
| Médio, atributo 45 | sem meta | **45.2%** | 44.7% | 45.6% | 21.7% |  |
| Experiente, atributo 45 | 45 a 50% | **50.0%** | 48.9% | 51.2% | 24.1% | dentro |
| Experiente, atributo 85, goleiro de elite | 50 a 60% | **59.7%** | 60.6% | 58.8% | 35.8% | dentro |
| Laboratório: médio, atributo 60 | sem meta | **52.1%** | 52.1% | 52.1% | 28.6% |  |

## Como termina o que não foi gol

| Situação | Cenário | Encaixe | Espalmada | Trave | Fora | Bloqueio |
|---|---|---|---|---|---|---|
| Iniciante, atributo 45 | parada | 30.3% | 29.7% | 3.8% | 5.9% | 0.0% |
| Iniciante, atributo 45 | rolando | 27.3% | 24.9% | 3.7% | 7.6% | 5.8% |
| Iniciante, atributo 45 | falta | 41.5% | 14.1% | 3.8% | 11.1% | 11.2% |
| Médio, atributo 45 | parada | 24.7% | 22.9% | 3.7% | 4.0% | 0.0% |
| Médio, atributo 45 | rolando | 22.6% | 18.6% | 3.4% | 3.9% | 5.8% |
| Médio, atributo 45 | falta | 36.7% | 10.7% | 4.9% | 10.0% | 16.0% |
| Experiente, atributo 45 | parada | 23.7% | 20.8% | 3.6% | 3.0% | 0.0% |
| Experiente, atributo 45 | rolando | 21.4% | 16.5% | 2.9% | 2.1% | 5.9% |
| Experiente, atributo 45 | falta | 35.6% | 7.9% | 5.4% | 9.1% | 17.8% |
| Experiente, atributo 85, goleiro de elite | parada | 22.2% | 15.4% | 1.4% | 0.4% | 0.0% |
| Experiente, atributo 85, goleiro de elite | rolando | 19.7% | 12.9% | 1.1% | 0.4% | 7.1% |
| Experiente, atributo 85, goleiro de elite | falta | 37.9% | 4.5% | 3.6% | 1.8% | 16.5% |
| Laboratório: médio, atributo 60 | parada | 19.3% | 23.4% | 2.9% | 2.2% | 0.0% |
| Laboratório: médio, atributo 60 | rolando | 16.7% | 20.1% | 2.6% | 2.0% | 6.5% |
| Laboratório: médio, atributo 60 | falta | 33.4% | 12.0% | 5.0% | 5.8% | 15.2% |

## Fidelidade ao gesto

Entre as bolas que chegaram à linha de fundo, fração de todos os chutes que cruzou a menos de 1,2 m do alvo. Bolas defendidas ou bloqueadas não contam a favor.

- Iniciante, atributo 45: 34.6% (bola parada)
- Médio, atributo 45: 47.0% (bola parada)
- Experiente, atributo 45: 50.8% (bola parada)
- Experiente, atributo 85, goleiro de elite: 60.8% (bola parada)
- Laboratório: médio, atributo 60: 54.5% (bola parada)

## Limites desta simulação

- Os robôs são hipóteses sobre o erro do dedo (`scripts/robos.ts`), não medições de pessoas. Só o teste no celular confirma a calibragem.
- Pênalti, carreira, dinheiro e títulos entram nas próximas fases.

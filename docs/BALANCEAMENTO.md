# Balanceamento

Gerado por `npm run sim`, com 10.000 chutes por cenário e atleta.

"Chute comum" é a média entre bola parada e bola rolando.

## Conversão

| Situação | Meta | Chute comum | Parada | Rolando | Falta | Resultado |
|---|---|---|---|---|---|---|
| Iniciante, atributo 45 | 30 a 35% | **30.5%** | 30.3% | 30.6% | 11.2% | dentro |
| Médio, atributo 45 | sem meta | **45.2%** | 44.7% | 45.6% | 16.6% |  |
| Experiente, atributo 45 | 45 a 50% | **50.0%** | 48.9% | 51.2% | 19.7% | dentro |
| Experiente, atributo 85, goleiro de elite | 50 a 60% | **59.7%** | 60.6% | 58.8% | 20.3% | dentro |
| Laboratório: médio, atributo 60 | sem meta | **52.1%** | 52.1% | 52.1% | 19.1% |  |

## Como termina o que não foi gol

| Situação | Cenário | Encaixe | Espalmada | Trave | Fora | Bloqueio |
|---|---|---|---|---|---|---|
| Iniciante, atributo 45 | parada | 30.3% | 29.7% | 3.8% | 5.9% | 0.0% |
| Iniciante, atributo 45 | rolando | 27.3% | 24.9% | 3.7% | 7.6% | 5.8% |
| Iniciante, atributo 45 | falta | 52.1% | 20.8% | 2.1% | 12.7% | 1.1% |
| Médio, atributo 45 | parada | 24.7% | 22.9% | 3.7% | 4.0% | 0.0% |
| Médio, atributo 45 | rolando | 22.6% | 18.6% | 3.4% | 3.9% | 5.8% |
| Médio, atributo 45 | falta | 50.0% | 14.6% | 3.6% | 13.8% | 1.4% |
| Experiente, atributo 45 | parada | 23.7% | 20.8% | 3.6% | 3.0% | 0.0% |
| Experiente, atributo 45 | rolando | 21.4% | 16.5% | 2.9% | 2.1% | 5.9% |
| Experiente, atributo 45 | falta | 49.9% | 10.5% | 4.5% | 13.6% | 1.7% |
| Experiente, atributo 85, goleiro de elite | parada | 22.2% | 15.4% | 1.4% | 0.4% | 0.0% |
| Experiente, atributo 85, goleiro de elite | rolando | 19.7% | 12.9% | 1.1% | 0.4% | 7.1% |
| Experiente, atributo 85, goleiro de elite | falta | 56.1% | 12.1% | 4.3% | 6.3% | 0.8% |
| Laboratório: médio, atributo 60 | parada | 19.3% | 23.4% | 2.9% | 2.2% | 0.0% |
| Laboratório: médio, atributo 60 | rolando | 16.7% | 20.1% | 2.6% | 2.0% | 6.5% |
| Laboratório: médio, atributo 60 | falta | 45.4% | 21.0% | 3.8% | 9.9% | 0.9% |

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

# Telha que Avisa: caderno de campo do telhado

Duas coisas vivem neste repositório e falham de jeitos diferentes: o
simulador público, página estática que qualquer pessoa abre sem
hardware, e o firmware do ESP32 colado sob a telha, que só o dono
alcança por cabo e pela rede de casa. Este caderno separa os dois
mundos porque misturar os procedimentos já custou tempo: página fora
do ar não se resolve com multímetro, e sensor descolado não se
resolve com deploy.

## Sintoma primeiro: tabela de triagem no telhado

| O que se vê | Conferir antes de mexer | Leitura |
|---|---|---|
| Buzzer em chuva comum, sem pedra | Maior amplitude guardada na NVS e cola do piezo | Limiar baixo demais para aquela telha ou sensor vibrando com a água |
| Silêncio com granizo caindo | Alimentação, cabo do piezo e estado sem leitura | Sensor descolado ou cabo rompido; sem leitura correto alerta, nunca finge céu limpo |
| LED amarelo toda hora | Contadores de impacto isolado na janela de 10 segundos | Galho, fruta ou gato: suspeito é o estado certo, não defeito |
| Reconhecer recusado na rede local | Formato do token, tamanho e alfabeto | A trava de segurança operando; token inválido recusa antes de comparar |
| Simulador diz granizo, aparelho diz chuva | `npm test` e `pio test -e native` lado a lado | Paridade quebrada entre os núcleos, subida proibida até alinhar |
| Página pública fora do ar | Workflow de Pages e sonda de uptime | Problema de publicação, não do aparelho, que segue offline |

O núcleo em `firmware/src/telha.cpp` avalia a janela de 10 segundos
a cada 500 ms, com histerese de 6 pontos para o alarme não piscar
entre uma pedra e outra. Ajuste de limiar sem olhar a maior
amplitude registrada é adivinhação: o histórico persistido existe
para julgar se o ajuste melhorou ou só calou o aparelho.

## Saúde acompanhada, sem telemetria inventada

Aparelho: watchdog de 30 segundos, avaliação contínua e alerta
local sem depender de rede, conforme `docs/SLO.md`. Sem Wi-Fi o
aviso segue offline, porque granizo não espera roteador. Página:
`.github/workflows/uptime.yml` verifica de hora em hora, com
orçamento de erro de 1% ao mês e alvo de 99% das verificações. O
contexto de alerta do INMET tem validade declarada em
`web/src/dados.js`; vencido, `scripts/frescor-dados.py` reprova o CI
até atualizar a fonte ou retirar o texto, para a página não prometer
cobertura que não tem. Nenhum número deste runbook é medição de
campo: limiar é valor de projeto até a calibração com gelo de
verdade, roteiro em `docs/ligacao.md`.

## Subida: simulador e firmware são estradas separadas

Simulador: merge na main republica pelo `.github/workflows/pages.yml`
o conteúdo de `web/`, e a conferência é rodar na tela os cenários de
chuva forte sem pedra e de granizo começando, nos dois sentidos.
Antes do merge, `npm test`, `npm run lint`, `npm run typecheck` e
`npm run quality` precisam estar verdes, com o gate visual
comparando as baselines de `web/tests/visual-baselines/`.

Firmware: `pio run -e esp32dev` compila e
`pio run -e esp32dev -t upload` grava por cabo, a partir de
`firmware/`. Segredo do dono mora em `firmware/src/secrets.h`, fora
do Git, com modelo em `secrets.h.example`: gravar imagem com segredo
de outra casa é incidente, não descuido. Provisionamento e ligação
física estão em `docs/PROVISIONAMENTO-ESP09.md` e `docs/ligacao.md`.

## Voltar atrás sem forçar a fechadura: rollback

Página: reverter o commit na main republica a versão anterior do
simulador, sem migração, porque bens e respostas guardados ficam no
navegador de quem usa. Aparelho: a sequência de versão persistida
recusa imagem mais antiga pelo anti-rollback de
`firmware/src/esp09_guard.h`, de propósito. Voltar significa gravar
por cabo a imagem anterior aceita ou publicar correção com sequência
maior, jamais forçar downgrade nem desligar a trava para caber a
pressa. A NVS mantém maior amplitude e contadores entre gravações,
e é esse histórico que prova se a volta ajudou. Detalhe em
`docs/ROLLBACK.md`; OTA segue desligado por decisão registrada em
`docs/adr/0001-sem-ota.md`.

## Incidente e escalação: quem chamar quando a pedra cai

Responsável: Manoel Victor Duarte. Relato de campo que ajuda traz
quatro itens: tipo de telha, posição do sensor, maior amplitude
registrada e o que caiu de verdade no telhado. Sem esses quatro,
qualquer ajuste é chute com nome bonito. Falha de segurança do
aparelho, como token aceito sem ser o do dono ou webhook saindo para
fora da rede de casa, vai pelo canal privado do `SECURITY.md` e
segue `docs/INCIDENT-RESPONSE.md`: conter desligando o Wi-Fi do
aparelho sem apagar a NVS, corrigir com teste nos dois núcleos e só
então gravar de novo. Em pancada forte de pedra, ninguém sobe no
telhado nem sai para mover o carro: o aparelho avisa para proteger
antes, não para arriscar durante.

# Telha que Avisa: quando a pedra bate

Tempestade cobre milhares de municípios no alerta oficial; o granizo
que amassa o carro é o que bate neste telhado, agora. O aparelho é um
ESP32 com sensor de impacto sob a telha e sensor de chuva ao lado:
amplitude da pancada cruzada com repetição de impactos fortes separa
chuva grossa de pedra, e o aviso precisa sair no começo da queda, a
tempo de recolher o carro e cobrir a placa solar. Impacto forte
isolado não vira alerta, porque galho e bola também batem.

## Diagnóstico no telhado e na bancada

Alerta em chuva comum, sem pedra: limiar de amplitude baixo demais
para aquela telha ou sensor mal colado vibrando com a água. Confira a
maior amplitude guardada na NVS e os contadores antes de ajustar; o
núcleo em `firmware/src/telha.cpp` avalia impactos da janela de 10
segundos a cada 500 ms, com histerese de 6 pontos. Silêncio durante
granizo de verdade é o defeito oposto: sensor descolado, cabo
rompido ou alimentação caída. Sem leitura, o comportamento correto é
alertar a falha, nunca fingir céu limpo. A ligação física está em
`docs/ligacao.md` e o provisionamento em
`docs/PROVISIONAMENTO-ESP09.md`.

Token de rede fora do formato é recusado antes da comparação, por
tamanho e alfabeto fechado: recusa de reconhecer ou silenciar sem
token válido é a trava de segurança operando, não defeito. Sem Wi-Fi,
o aviso local segue offline, porque granizo não espera roteador.

## Simulador e paridade

A página pública simula o mesmo núcleo que roda no aparelho. Se o
simulador classifica como granizo o que o firmware chama de chuva, a
paridade quebrou: `npm test` exercita a lógica compartilhada e
`pio test -e native` roda os testes Unity do núcleo em host. Subida
com divergência entre os dois lados está proibida neste projeto.

## Gravar, subir e voltar

Firmware novo: `pio run -e esp32dev` compila,
`pio run -e esp32dev -t upload` grava por cabo. A sequência de versão
persistida recusa imagem mais antiga pelo anti-rollback de
`firmware/src/esp09_guard.h`; voltar significa gravar a imagem
anterior aceita ou publicar correção com sequência maior, jamais
forçar downgrade. A NVS mantém maior amplitude e contadores entre
gravações, e é esse histórico que permite julgar se o ajuste de
limiar melhorou. Simulador: merge na main, `pages.yml` republica, e a
conferência é rodar os cenários de chuva forte e de pedra na tela.
Rollback da página é reverter o commit; do aparelho, o caminho por
cabo acima, detalhado em `docs/ROLLBACK.md`.

## Saúde acompanhada

Aparelho: watchdog de 30 segundos, avaliação contínua e alerta local
sem depender de rede, conforme `docs/SLO.md`. Página: `uptime.yml`
horário com orçamento de erro de 1% ao mês. Contexto de alerta com
frescor vencido reprova o CI até atualizar a fonte ou retirar o
texto, para o painel não prometer cobertura que não tem.

## Escalação: quem chamar quando a pedra cai

Responsável: Manoel Victor Duarte. Relato de campo que ajuda traz
tipo de telha, posição do sensor, maior amplitude registrada e o que
caiu de verdade no telhado. Sem esses quatro itens, ajuste de limiar
é adivinhação. Segurança do aparelho pelo canal privado do
`SECURITY.md`.

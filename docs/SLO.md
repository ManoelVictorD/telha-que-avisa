# SLO e operação

- Simulador: página estática; disponibilidade é a do GitHub Pages.
  Orçamento de tamanho servido cobrado no CI.
- Aparelho: avaliação a cada 500 ms com impactos fortes da janela de 10 segundos, histerese de 6 pontos,
  watchdog de 30 segundos, alerta local sem depender de rede.
- Frescor: contexto do alerta com validade; vencido reprova o
  CI até atualizar a fonte ou retirar o texto.
- Falha segura: sem leitura alerta; sem Wi-Fi segue offline; sem
  token válido, reconhecer e silenciar recusam.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Ensaio de recuperacao de desastre (DiRT, 2027-01-01)

Servico em producao: a pagina publica do simulador e o alerta
local do aparelho instalado no telhado. Ensaio periodico
planejado, a cada rotacao de especialistas: simular a queda da
pagina publicada e, no aparelho de bancada, a perda de rede e de
leitura de sensor durante pancada simulada, medindo o retorno do
alerta local sem depender da nuvem. Regras de engajamento escritas
antes: emergencia real e temporal de verdade prevalecem, ensaio
nunca em aparelho que protege bem real durante chuva, parada
imediata se o ensaio silenciar alerta verdadeiro. Comando e
comunicacao exercitados junto, registro com hora e HEAD. Esperado
contra observado: sem leitura nunca vira telhado seco e o buzzer
local nao depende de rede. Achado vira correcao com dono e prazo,
provada em novo ensaio.

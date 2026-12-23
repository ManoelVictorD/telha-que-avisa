# Changelog

## Nao lancado (2026-12-23)
- passada ESP-08 a ESP-14 de 2026-12-23: matriz zerada em docs/ESPECIALISTAS.md, postmortem sem culpa, plano de comunicacao de incidente com dado pessoal e confirmacao com regressao apos correcao registrados, com correcao executavel onde a superficie existe.

- passada ESP-01 a ESP-07: JTBD, North Star e guarda, OST, Kano hipotese, CD3, contextos, jornada, percurso cognitivo, camadas CSS, dados e mobile decididos.

## 1.0.0 - 2026-12-22

- Nascimento do projeto: ESP32 com sensor de impacto piezoelétrico
  sob a telha e placa sensora de chuva com supervisão por bandas,
  separando chuva forte de granizo por amplitude e repetição dos
  impactos fortes na janela de 10 segundos, com limiares por bem
  protegido (carro na rua, placa solar, cobertura frágil, estufa e
  horta), histerese, limiar forte próprio opcional, LED, buzzer,
  botão de reconhecimento com silêncio de 30 minutos, página local
  com token, webhook só para endereço privado, watchdog, NVS e OTA
  desligado com ADR.
- Simulador completo sem hardware: 6 cenários, telhado vivo com a
  pedra caindo por intensidade, bens protegidos, registro da
  resposta com conferência do telhado obrigatória, histórico local,
  exportação CSV, JSON e texto, calibração do piezo e do sensor de
  chuva.
- Contexto datado do alerta de tempestade do INMET para 3.245
  municípios de 16 estados (20/12/2026), com fonte, validade e
  frescor que reprova o CI ao vencer.

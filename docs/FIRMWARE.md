# Firmware: Telha que Avisa

Núcleo puro em `firmware/src/telha.h/.cpp` (limiares por bem,
classificação por amplitude e repetição, histerese, índice de
impacto do piezo, bandas de supervisão e umidade do sensor de
chuva, token em tempo constante, webhook só para endereço privado),
testável no host com Unity. `main.cpp` liga piezo, placa de chuva,
LEDs, buzzer, botão, NVS, watchdog e, com `secrets.h` do dono,
Wi-Fi com página local e webhook privado.

## Comportamento

- Piezo sob a telha no ADC (GPIO 34): o pico de cada pancada vira
  índice de impacto de 0 a 100 entre a linha de base e o fundo de
  escala calibrados. Impacto forte é a subida acima do limiar
  suspeito com refratário de 80 ms, contada na janela de 10 segundos
  (20 baldes de 500 ms). A amplitude avaliada é a do último segundo.
- Placa de chuva no ADC (GPIO 35) com bandas de supervisão: banda
  baixa é placa molhada, banda média é placa seca com circuito
  íntegro e fora das bandas por mais de 2 segundos é sem leitura,
  nunca telhado seco. Sem pulso de impacto com circuito íntegro é
  telha quieta.
- Classificação a cada 500 ms cruzando amplitude, impactos fortes
  da janela e umidade, com histerese de 6 pontos para o alarme não
  piscar entre uma pedra e outra.
- Bem protegido, limiar forte próprio e calibração do piezo são
  configuráveis no `secrets.h` do dono (TELHA_BEM, TELHA_FORTE,
  TELHA_BASE_ADC, TELHA_FUNDO_ADC). Os padrões são ponto de partida
  declarado e se confirmam na bancada e no primeiro temporal.
- LED por estado, buzzer em granizo (1600 Hz), granizo forte
  (2200 Hz) e sem leitura (1200 Hz), botão segurado por 0,8 s
  reconhece e silencia por 30 minutos sem apagar a maior amplitude.
- Maior amplitude, alertas e reconhecimentos em NVS; motivo do
  reinício no serial; watchdog de 30 s.
- OTA A/B assinado ECDSA P-256 com anti-rollback e retorno
  automático; o ADR 0001 (sem OTA) foi superado pela resolução
  integral de 2026-12-21. Práticas ESP-09 itemizadas abaixo.

## Práticas ESP-09 itemizadas (2026-12-21)

Sequência monotônica de versão em NVS com anti-rollback sinalizado,
confirmação de saúde da imagem antes de avançar a sequência,
partições A/B versionadas, ferramentas de assinatura e
provisionamento em tools/, e o que exige hardware (secure boot,
flash encryption, HIL) nomeado como aberto em docs/ESPECIALISTAS.md
e docs/PROVISIONAMENTO-ESP09.md, sem fingir o que não foi provado
em bancada física.

## Privilegio minimo do software do dispositivo (ETSI 5.6-7, 2027-01-01)

Registro por componente do aparelho, conferido em firmware/src:
o laco principal e o unico processo e roda sem privilegio de
sistema operacional para escalar, porque o ESP32 nao tem usuarios;
o privilegio aqui e capacidade de hardware e de rede. Sensores de
impacto e de chuva sao somente entrada analogica nos pinos 34 e
35, sem saida; o botao e entrada com pull-up; LED e buzzer sao as
unicas saidas e nao leem nada. A rede sobe so como cliente
(WIFI_STA), nunca ponto de acesso, e a pagina local exige token
para reconhecer ou silenciar, sem rota de configuracao. Sem
secrets.h o aparelho fica offline, sem credencial padrao. A
assinatura OTA e a chave de provisionamento vivem fora do
aparelho, nas ferramentas de tools; comprometer a pagina local nao
entrega a chave de assinatura nem o material criptografico do OTA.
Capacidade nova so entra com necessidade declarada neste registro;
a prova estatica esta em tests/a204-ramificacoes.test.mjs.

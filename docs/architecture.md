# Arquitetura: Telha que Avisa

- `web/src/core.js`: núcleo puro de regras (limiares por bem,
  classificação por amplitude e repetição, histerese, índice de
  impacto, supervisão e umidade do sensor de chuva, validação,
  exportação, frescor). Sem DOM.
- `web/src/dados.js`: contexto datado do INMET com fonte e validade
  e cenários do simulador.
- `web/src/app.js`: interface do simulador, telhado vivo, histórico
  local e exportação. Sem innerHTML com dado externo.
- `firmware/src/telha.h/.cpp`: o mesmo núcleo em C++ puro, testável
  no host com Unity, espelhando limiares e estados do JS.
- `firmware/src/main.cpp`: amostragem do piezo e da placa de chuva,
  janela de 10 segundos, LED, buzzer, botão, NVS, watchdog e rede
  local opcional com token.
- Sem servidor, sem nuvem e sem conta: Pages serve o simulador e o
  aparelho fala só na rede local do dono.

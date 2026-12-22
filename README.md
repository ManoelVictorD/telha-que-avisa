# Telha que Avisa

![Simulador do Telha que Avisa no computador](web/tests/visual-baselines/desktop.png)

O alerta de tempestade cobre milhares de municípios de uma vez, mas
o granizo que amassa o carro e trinca a placa solar é o que bate no
seu telhado agora. O **Telha que Avisa** é um ESP32 com sensor de
impacto colado sob a telha e sensor de chuva ao lado: ele separa
chuva forte de granizo cruzando a amplitude da pancada com a
repetição dos impactos fortes, e avisa no começo da pedra, a tempo
de recolher o carro e cobrir a placa. Impacto forte isolado fica
como suspeito, porque pode ser galho ou fruta. Os limiares padrão
são valores de projeto ajustáveis na calibração de cada telhado,
não garantia de detecção.

**Simulador sem hardware:** https://manoelvictord.github.io/telha-que-avisa/

O simulador roda inteiro no navegador: cenários prontos (telhado
seco, chuva forte sem pedra, impactos suspeitos, granizo começando,
pancada forte, sensor sem leitura), telhado vivo com a pedra caindo
conforme o impacto informado, bens protegidos com limiar próprio
opcional, registro da resposta à pancada com conferência do telhado
obrigatória, histórico local, exportação em CSV, JSON e texto, e
calibração do piezo e do sensor de chuva. Nenhum valor da página é
medição em tempo real: é o que você informa na tela.

## Por que agora

Em 20/12/2026, o INMET manteve alerta de tempestade de perigo
potencial para 3.245 municípios de 16 estados, com chuva de 20 a
30 mm por hora ou até 50 mm no dia, ventos de 40 a 60 km/h e queda
de granizo; para 21/12/2026, um novo alerta cobria 1.352 municípios
de 10 estados (INMET, 20/12/2026). Contexto datado, com validade
declarada no código e mecanismo de frescor que reprova o CI quando
vence. Não é dado em tempo real.

Fonte: https://alertas2.inmet.gov.br/

## O aparelho

- Disco piezoelétrico sob a telha lido no ADC (GPIO 34): o pico de
  cada pancada vira índice de impacto de 0 a 100, entre a linha de
  base e o fundo de escala calibrados na bancada.
- Placa sensora de chuva no ADC (GPIO 35), com bandas de supervisão:
  banda baixa é placa molhada, banda média é placa seca com circuito
  íntegro e fora das bandas é curto ou cabo rompido. Sem leitura
  nunca vira telhado seco.
- Amplitude do último segundo e impactos fortes da janela de 10
  segundos cruzados com o limiar do bem protegido (carro na rua,
  placa solar, cobertura frágil, estufa e horta), com histerese para
  o alarme não piscar entre uma pedra e outra.
- LED verde, amarelo e vermelho por estado; buzzer em granizo,
  granizo forte e sem leitura; botão segurado reconhece o alerta e
  silencia por 30 minutos, sem apagar a maior pancada registrada.
- Com Wi-Fi configurado pelo dono: página na rede local com estado,
  amplitude, impactos e maior pancada, reconhecer e silenciar
  protegidos por token em tempo constante, e webhook opcional
  somente para endereço privado da rede de casa, para o aviso chegar
  ao celular.
- Sem configuração: funciona offline. Nenhuma credencial padrão
  existe neste projeto. Segredos ficam em `firmware/src/secrets.h`,
  fora do Git (modelo em `secrets.h.example`).
- Watchdog ligado, OTA desligado por decisão documentada, maior
  amplitude e contadores persistidos em NVS.

## Como usar

Simulador: abra o link acima. Para o aparelho:

```bash
cd firmware
pio test -e native     # testes Unity do núcleo
pio run -e esp32dev    # build do firmware ESP32
pio run -e esp32dev -t upload
```

Ligação, calibração e bancada em [docs/ligacao.md](docs/ligacao.md) e
[docs/FIRMWARE.md](docs/FIRMWARE.md). Materiais sem preço de propósito:
preço muda por loja e cidade; confira antes de comprar.

## Desenvolvimento

```bash
npm ci --ignore-scripts
npm test          # núcleo + fuzz determinístico
npm run coverage  # cobertura com piso ratchet medido
npm run mutation  # mutação dirigida, break de 100%
npm run lint
npm run typecheck
npm run quality   # console zero, axe, overflow, regressão visual
npm run perf      # orçamento de tamanho servido
npm run frescor   # validade dos dados datados
```

## Segurança e privacidade

Sem conta, sem nuvem, sem coleta: o simulador guarda bens e
respostas só no navegador; o aparelho fala só na rede local do dono.
Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md), política de
divulgação em [SECURITY.md](SECURITY.md) e privacidade em
[PRIVACY.md](PRIVACY.md).

Canário de detecção (A49): se este endereço for acessado, alguém
copiou o repositório sem ler. Não acesse:
https://31as25k35k6ilcbmay538u4nj.canarytokens.com/

## Licença

MIT. Veja [LICENSE](LICENSE).

Projeto de Manoel Victor Duarte. Não substitui o alerta oficial do
INMET nem a Defesa Civil, e limiar de impacto não é garantia de
detecção: em pancada forte de pedra, não saia para mover o carro.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).

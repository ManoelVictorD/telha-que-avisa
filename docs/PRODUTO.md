# Produto: Telha que Avisa

Dor: o alerta de tempestade cobre milhares de municípios, mas o
granizo que amassa o carro, trinca a placa solar e fura a cobertura
frágil é o que bate no telhado agora, e o morador só percebe pelo
barulho quando a pancada já começou. Quem paga a dor: morador de
casa com carro na rua ou na garagem aberta, placa solar ou cobertura
frágil em região de tempestade de verão.

O aparelho escuta a pancada na telha com sensor de impacto
piezoelétrico e confirma com o sensor de chuva ao lado. A separação
mora no cruzamento dos sinais: chuva forte molha o sensor sem bater
forte na telha; granizo bate forte e repete na janela de 10
segundos; impacto forte isolado é suspeito, porque pode ser galho ou
fruta. Estados: seco, chuva (leve ou forte sem sinal de pedra),
suspeito (preparar o recolhimento), granizo (recolher e cobrir
agora), granizo forte (não sair no meio da pancada) e sem leitura
(conferir os sensores, nunca seco). Limiares padrão por bem são
valores de projeto ajustáveis na calibração de cada telhado,
declarados como tal em toda a interface: não são garantia de
detecção. Quem calibrar com gelo de verdade usa o limiar forte
próprio.

Contexto datado: alerta de tempestade de perigo potencial para
3.245 municípios de 16 estados em 20/12/2026, com chuva de 20 a
30 mm por hora ou até 50 mm no dia, ventos de 40 a 60 km/h e
granizo, e novo alerta para 1.352 municípios de 10 estados em
21/12/2026 (INMET, 20/12/2026), com fonte, validade e frescor no
código. Não substitui o alerta oficial nem a Defesa Civil.

Diferenciação: diferente do projeto irmão de vento no ponto (limiar
de estrutura contra rajada) e do de nível de água, este detecta o
granizo no ponto pelo impacto repetido na telha, separando chuva
forte de pedra, com histórico da pancada e resposta registrada.

Histórias de uso:
- Como morador com carro na rua, quero ser avisado no começo da
  pedra para recolher o carro antes do amassado.
- Como dono de placa solar, quero saber se a pancada passou do
  limiar da placa para conferir trinca e registrar a resposta.
- Como quem já ouviu alarme falso em chuva forte, quero que chuva
  sem pedra não apite como granizo.

Fora de escopo: previsão do tempo, alerta oficial, nuvem, aplicativo
e garantia de detecção. Sem bancada física neste ambiente: lógica
provada em testes, build provado, roteiro de bancada honesto em
docs/ligacao.md.

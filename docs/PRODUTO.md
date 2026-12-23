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

## Passada ESP-01 a ESP-07 de 2026-12-23, produto (ESP-01)

Persona: morador de casa com carro na rua ou garagem aberta, placa solar ou cobertura fragil em regiao de tempestade de verao.

Jobs-to-be-done (JTBD): Quando a pedra comeca a bater no meu telhado, quero saber na hora se e chuva forte ou granizo e o que recolher primeiro, para proteger carro e placa antes do dano.

Metrica North Star: Pancadas classificadas com estado, limiar usado e resposta registrada no historico local, sem telemetria afirmada.

Metrica de guarda: Chuva forte sem pedra nunca apita como granizo, sem leitura nunca vira seco e nenhum limiar e apresentado como garantia de deteccao.

Arvore de oportunidade e solucao (OST, Teresa Torres): resultado ligado a North Star, aviso no comeco da pedra com resposta registrada. Oportunidades derivadas da dor: o alerta oficial cobre milhares de municipios e nao diz o telhado; chuva forte e granizo fazem barulho parecido; o dano aparece depois da pancada. Solucoes comparadas: sensor de impacto com confirmacao de chuva e estados por bem (adotada); so sensor de chuva (descartada, nao separa pedra de chuva forte); camera no telhado (descartada, custo, privacidade e manutencao). Teste de suposicao: rodar o simulador com chuva forte e com granizo; hipotese de aceite: chuva forte sem pedra nao apita como granizo e pedra repetida sobe o estado, a medir em bancada antes de afirmar deteccao.

Classificacao de Kano (Kano e outros, 1984), hipotese sem amostra coletada e sem coeficiente inventado, a validar com quem usa. Obrigatoria incompleta reprova o lancamento; indiferente e reversa nao entram sem justificativa registrada.

| Funcionalidade | Classe de Kano |
|---|---|
| Separar chuva forte de granizo pelo cruzamento dos sinais | Obrigatória |
| Estado sem leitura nunca vira seco | Obrigatória |
| Limiar declarado como valor de projeto, sem garantia | Obrigatória |
| Historico da pancada com resposta registrada | Desempenho |
| Calibracao por bem e por telhado | Desempenho |
| Telhado vivo que mostra a pancada | Atrativa |
| Simulador completo sem hardware | Atrativa |
| Previsao do tempo generica na tela | Indiferente |
| Prometer garantia de deteccao | Reversa |

Priorizacao por custo de atraso dividido pela duracao (CD3, Reinertsen): fila ordenada pela razao entre custo de atrasar e duracao ate resultado utilizavel. Sem medicao de custo por semana neste repositorio, nenhum numero e inventado; a ordem abaixo declara o motivo do custo e a classe de duracao, e vira numero quando houver base medida.

| Ordem | Item | Custo de atrasar | Duracao |
|---|---|---|---|
| 1 | Roteiro de bancada e calibracao com gelo | sem bancada o limiar segue valor de projeto | curta |
| 2 | Novos bens protegidos com limiar proprio | cada bem amplia o uso sem mudar o sensor | media |
| 3 | Registro de resposta exportavel | prova para seguro e manutencao, sem prazo de tempestade | media |

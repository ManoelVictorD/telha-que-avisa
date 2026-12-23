# Dicionário de dados: Telha que Avisa

Bem protegido: nome (2 a 60 caracteres), tipo (carro-na-rua,
placa-solar, cobertura-fragil, estufa-e-horta, outro), amplitude
(0 a 100), impactosFortes na janela de 10 segundos (0 a 600),
chuvaPct (0 a 100), leituraOk (booleano), limiarForte opcional
(30 a 100; vazio usa o padrão do bem).

Resposta à pancada: quando (ISO 8601), bemNome, tipo, acoes
(recolheu-carro, cobriu-placa-ou-cobertura, fechou-janelas,
conferiu-telhado), amplitudePico (0 a 100), impactosFortes
(0 a 600). Conferir o telhado é obrigatório.

Estados: seco, chuva, suspeito, granizo, granizo-forte e
sem-leitura. Limiares padrão por bem em índice de impacto
(suspeito, granizo, forte, com pelo menos 3 impactos fortes na
janela): carro na rua 45/60/78, placa solar 40/55/72, cobertura
frágil 42/58/75, estufa e horta 38/52/68, outro 45/60/78. Limiar
forte próprio deriva suspeito em 60% e granizo em 80%. Todo limiar
é valor de projeto ajustável na calibração, não garantia de
detecção.

Firmware: amplitude do último segundo, impactos fortes da janela de
10 segundos, umidade da placa de chuva, maior amplitude, alertas e
reconhecimentos em NVS. JSON local de /status com estado, amplitude,
impactos_fortes_janela, chuva_pct, maior_amplitude, limiar_forte,
alertas, reconhecimentos e uptime_ms.

Dados datados: contexto do INMET de 20/12/2026 com validade até
31/01/2027 e leitura do alerta conferida em 22/12/2026 com validade
até 30/06/2027. Frescor reprova o CI ao vencer.

## Passada ESP-01 a ESP-07 de 2026-12-23, dados (ESP-06)

Grao declarado: uma linha por janela de leitura classificada e uma por resposta registrada. Camada semantica: estado, indice de impacto e limiar por bem tem definicao unica neste dicionario; simulador, historico e firmware leem a mesma definicao, com limiares espelhados e testados. Dimensao de variacao lenta tipo 2: N/A por superficie inexistente, sem armazem analitico; calibracao nova vale da data do registro e o historico guarda o limiar usado, sem reescrever pancada antiga.

Contrato de dados: campo novo ou renomeado atualiza este dicionario e o teste de contrato na mesma passada; divergencia entre dado e definicao reprova no CI onde ha suite de contrato.

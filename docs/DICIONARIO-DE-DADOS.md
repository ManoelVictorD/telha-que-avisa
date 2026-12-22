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

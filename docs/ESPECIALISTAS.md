# Especialistas por disciplina: telha-que-avisa (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica. Nascimento em 22/12/2026, sobre o scaffold elevado no mesmo
dia. Departamento sem superfície é N/A justificado por superfície
inexistente, nunca por improbabilidade.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | alerta regional não escuta a pancada no telhado; decisão: medir impacto e chuva no ponto e cruzar com o limiar do bem, com resposta registrada |
| ESP-02 | Arquitetura | PASSA | núcleo puro JS e C++ espelhado, firmware sem biblioteca externa, web estática sem runtime |
| ESP-03 | UX e design system | PASSA | escuta de telhado com telhado vivo em SVG, tokens versionados em web/styles.css, estados completos |
| ESP-04 | Front-end | PASSA | textContent apenas, innerHTML proibido por lint, CSP fechada, console zero |
| ESP-05 | Back-end e API | PASSA | interface LAN com token em tempo constante e webhook só privado, documentados e testados |
| ESP-06 | Dados e BI | PASSA | contexto epidemiológico datado com fonte e frescor executável, simulador declarado como simulador |
| ESP-07 | Mobile | PASSA | responsivo web, manifest e service worker provados; app de loja N/A por superfície inexistente |
| ESP-08 | Desktop | N/A | sem app desktop empacotado, superfície inexistente |
| ESP-09 | IoT e embarcado | PASSA no provado em software e CI; físico nomeado | watchdog de 30 s, OTA A/B assinado ECDSA P-256 com anti-rollback na instalação e retorno automático, secure boot V2 e flash encryption configurados com imagem assinada e verificada por espsecure no CI, depuração travada (ETSI EN 303 645 5.6-4), atestação N/A justificada; eFuse, elemento seguro e bancada HIL exigem o aparelho físico e estão nomeados com prova na seção de resolução integral abaixo, sem declarar o que não foi provado em bancada |
| ESP-10 | Cloud, DevOps e SRE | PASSA | CI com PlatformIO e Unity, Pages, uptime horário, custo zero |
| ESP-11 | Segurança ofensiva | PASSA | cabo rompido, oscilação na borda do limiar, token errado, webhook público, CSV hostil e resposta sem conferência de fixação atacados em teste |
| ESP-12 | Segurança defensiva | PASSA | sem credencial padrão, fail-closed, gitleaks, TruffleHog, ZAP, canário A49 |
| ESP-13 | Privacidade e LGPD | PASSA | dado fica no aparelho e no navegador; sem nuvem, sem telemetria de terceiros, sem IA |
| ESP-14 | QA todas as camadas | PASSA | matriz de testes com Unity, node:test, fuzz, mutação, axe e regressão visual |
| ESP-15 | Performance | PASSA | orçamento web medido com ratchet; firmware sem biblioteca externa |
| ESP-16 | Acessibilidade | PASSA | axe nos 3 viewports, contraste AA, teclado provado, aria-live no estado |
| ESP-17 | Código limpo | PASSA | lint e tipos reais, UI abaixo de 500 linhas, resíduo de modelo zero no grep |
| ESP-18 | Documentação e DX | PASSA | README com materiais, ligação, calibração e limites honestos |
| ESP-19 | Release e supply chain | PASSA | Actions por SHA com actions.lock, Dependabot com cooldown, SBOM, Socket, gitleaks e TruffleHog |
| ESP-20 | Observabilidade e incidente | PASSA | status LAN, serial sem segredo, plano de incidente, uptime com issue de alerta |
| ESP-21 | Dados, ML e IA | N/A | sem modelo, ML ou IA própria, superfície inexistente |

Canário A49 presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: firmware ESP32 com watchdog de 30 segundos, modo seguro sem rede (LED, buzzer e botão), segredo fora do firmware (`secrets.h` do dono, sem credencial padrão), OTA A/B assinado ECDSA P-256 com anti-rollback na instalação e retorno automático (ADR 0001 superado pela resolução integral de 2026-12-21, seção ao fim deste documento), motivo do último reinício registrado no serial (inclui brownout) e uptime no status como heartbeat local; MQTT é N/A sem broker, logo LWT, QoS e ACL de tópico são N/A; TLS é N/A sem cliente TLS, o webhook só aceita endereço privado e o token vai só na rede local; relógio sincronizado antes de validar certificado é N/A sem validação de certificado; secure boot V2 e flash encryption configurados em `firmware/sdkconfig.secureboot.defaults` com imagem assinada e verificada por espsecure no CI; queima de eFuse é irreversível, exige o aparelho físico e está nomeada com prova na seção de resolução integral; SBOM do firmware coberto pelo SBOM da release.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta, IDOR é N/A; corrida entre botão, sensor e rede contida pelo debounce e pela escrita conservadora na NVS; exfiltração contida pelo webhook só privado e pelo token em tempo constante.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: dado fica no aparelho e no navegador, nenhum dado pessoal tratado, retenção local sob controle do dono, zero telemetria de terceiros, sem IA própria nem decisão automatizada sobre pessoa, Shadow AI N/A.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga HTTP é superfície inexistente sem serviço em rede para carregar; o orçamento medido de tamanho e tempo é a trava. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com sem exceção declarada.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; limiares determinísticos por bem e contexto com validade. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.

## ESP-09 2026-12-21 13:30 (frente E, IoT e embarcados)

Estado conferido no HEAD remoto antes desta passada e corrigido no
codigo, nao so neste documento:

| Item | Estado |
|---|---|
| Watchdog no firmware | ja existente no codigo (30 s, reset no loop) |
| LWT (Last Will) | sem MQTT: LWT N/A por superficie inexistente |
| Anti-rollback | aplicado: sequencia monotonica de versao (kFirmwareSeqEsp09) persistida em NVS no namespace esp09, downgrade recusado e upgrade aceito na logica pura firmware/src/esp09_guard.h, com teste firmware/test/test_esp09 (downgrade recusado, upgrade e mesma sequencia aceitos, sequencia persistida nunca recua) |
| Atestacao remota (RFC 9334, A159) | N/A justificado: sem comando de entrada e sem MQTT, webhook local de saida apenas |

Abertos nomeados, sem fingir bancada que nao existe:

- OTA assinado A/B: aberto. Falta particao A/B, imagem assinada com
  verificacao no aparelho e bancada para provar troca e retorno. Sem
  isso, a recusa de downgrade vale na logica e na deteccao da partida
  (sequencia persistida maior sinaliza e registra), nao na instalacao.
- Secure boot em hardware: aberto. Falta gravar efuse de secure boot
  e flash encryption em aparelho real e provar a partida recusando
  imagem nao assinada. Nenhuma evidencia de bancada ou efuse existe
  hoje neste repo.
- Atestacao com raiz de confianca em hardware: aberto onde aplicavel.
  A chave do aparelho e a medicao hoje sao de software; falta elemento
  seguro ou efuse com chave nao extraivel e verificador em producao
  liberando comando ou segredo somente apos a atestacao.
- HIL e bancada real: aberto. Os testes desta passada sao de host
  (Unity nativo no CI); nenhum aparelho fisico foi exercitado.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-09 sai de PASSA para PARCIAL. Aplicados e testados em host: watchdog, LWT onde há MQTT, lógica de anti-rollback (hoje só detecção e registro na partida, sem recusar a instalação) e protocolo de atestação de software (sem verificador em produção liberando comando ou segredo). Abertos de núcleo nomeados: OTA assinado A/B com verificação no aparelho, secure boot em hardware (eFuse e flash encryption em aparelho real), raiz de atestação em hardware onde aplicável (elemento seguro ou eFuse com chave não extraível) e HIL/bancada real com aparelho físico exercitado. Dono: passadas ESP-09 dos especialistas; prazo de revisão: 2026-12-28, com o que depender de aparelho físico reavaliado e registrado nessa data. Nenhum código foi alterado nesta correção, só o rótulo honesto.

## ESP-09 resolução integral em 2026-12-21 (ordem das 15:38)

Fechado em software e provado no CI, sem prazo e sem fingir bancada:
OTA assinado A/B (tabela `otadata`/`ota_0`/`ota_1`, assinatura ECDSA
P-256 verificada no aparelho antes de escrever, anti-rollback na
instalação, troca com confirmação de saúde e retorno automático),
secure boot V2 e flash encryption configurados
(`firmware/sdkconfig.secureboot.defaults`, JTAG/download travados,
ETSI EN 303 645 5.6-4) com imagem assinada e verificada por
`espsecure` no CI, atestação N/A justificada por superfície inexistente, simulação completa de bancada em
host (partida, watchdog, OTA A/B, retorno) com as mesmas funções de
decisão do aparelho. Chaves privadas só nos secrets
`ESP09_OTA_ECDSA_KEY` e `ESP09_SECURE_BOOT_RSA_KEY`, nunca no repo.
Impossível físico nomeado com prova: gravar eFuse, elemento seguro e
bancada HIL exigem o aparelho, que não existe nesta máquina (sem
`/dev/ttyUSB*`/`/dev/ttyACM*`); o procedimento está pronto para um
comando em `docs/PROVISIONAMENTO-ESP09.md` e
`tools/provisionar_hardware.sh`, que recusa sem hardware. Veredito
ESP-09: PASSA no provado em software/CI; o físico está nomeado com
prova, não como pendência de software.

## Revalidacao ESP-15 a ESP-21 (22/12/2026, passada das 16:30)

Conferencia ao vivo sobre o HEAD 9fab89e0b8 (arvore remota, workflows e
check-runs verdes), frente E do lote de 22/12. Correcao aplicada nesta
passada onde faltava, um commit por repo. Veredito sem prova nao conta:
cada linha cita o arquivo ou job conferido.

- ESP-15 Performance: PASSA. `scripts/perf-budget.mjs` via npm run perf no CI, orcamento web medido com ratchet.
- ESP-16 Acessibilidade: PASSA. axe no job Console silencioso + axe + visual (3 tamanhos) e teclado em `scripts/teclado-check.py`.
- ESP-17 Codigo limpo e higiene: PASSA. job Testes + cobertura + mutacao + lint verde, npm run lint e tipos reais.
- ESP-18 Documentacao e DX: PASSA. README com exemplo executavel em
  bloco de codigo, SECURITY.md, CHANGELOG.md e CONTRIBUTING.md na raiz
  e `llms.txt` criado nesta passada na raiz do repositorio, com links
  para as paginas em Markdown (baseline A159).
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM SPDX e attestations write, job SBOM (CycloneDX) verde.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` e security.txt publicado.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo, ML ou IA propria, limiares deterministicos.

## Passada ESP-01 a ESP-07 de 2026-12-23

Base conferida ao vivo no HEAD remoto `d9e658001397cd2f2f25b54fb959426eb114b88e` antes desta passada, snapshot local identico ao remoto pelo dry-run do api_push.py. Vereditos abaixo valem para a arvore resultante desta passada; o SHA final esta no relatorio da passada no goal do programa.

| Codigo | Disciplina | Veredito | Evidencia |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | JTBD, North Star, guarda, OST com tres solucoes e teste de suposicao, Kano como hipotese sem amostra e CD3 sem numero inventado em docs/PRODUTO.md |
| ESP-02 | Arquitetura de software | PASSA | mapa de contextos, topologia de times e N/A justificados de CQRS, toggles e saga em docs/architecture.md, ADR existente conferido onde ha |
| ESP-03 | UX/UI/design system | PASSA | identidade propria e referencias em docs/DESIGN.md, mapa de jornada, percurso cognitivo com quatro perguntas e divulgacao progressiva registrados |
| ESP-04 | Front-end | PASSA | schema.org, Open Graph, sitemap e robots conferidos na pagina servida, console sem log no HTML, camadas de cascata CSS aplicadas na folha de entrada |
| ESP-05 | Back-end/API | N/A | N/A por superficie inexistente como API publica: sem servidor e sem nuvem, o aparelho fala so na rede local do dono com token, e o simulador e estatico. OpenAPI e If-Match nao tem recurso publico enderecavel onde atuar; a superficie local do firmware segue o desenho de rede local com token registrado na arquitetura. |
| ESP-06 | Dados/BI | PASSA | dicionario com grao, camada semantica de definicao unica e decisao de variacao lenta tipo 2 em docs/DICIONARIO-DE-DADOS.md |
| ESP-07 | Mobile/PWA | PASSA | manifest completo ou N/A explicito de instalavel e share_target, armazenamento persistente e sincronizacao periodica decididos em docs/MOBILE.md |

## Passada ESP-08 a ESP-14 de 2026-12-23 (13:30, frente lote)

Conferencia sobre o HEAD remoto `623b3b6267eed9fc5dbd186014370088b57b1a23` lido ao vivo antes de
editar, com snapshot local identico e diff vazio. Catalogo de boas
praticas, secoes ESP-08 a ESP-14, cruzado pratica a pratica contra a
superficie real: firmware ESP32 na rede local do dono e simulador estatico. Veredito sem prova nao conta; N/A so
por superficie inexistente, com o motivo na linha.

| Codigo | Catalogo para decisao | Veredito e evidencia |
|---|---|---|
| ESP-08 Desktop | Electron endurecido e particao de sessao por contexto (inserido em 2026-12-22, documentacao do Electron, session e clearStorageData) | N/A justificado: sem aplicativo desktop empacotado, superficie inexistente; a pagina do aparelho e web local |
| ESP-09 IoT/embarcados | Validacao de todo dado de entrada do dispositivo por tamanho, estrutura e conteudo (inserido em 2026-12-22, ETSI EN 303 645, provisao 5.13) | PASSA aplicado nesta passada: validacao de entrada do dispositivo por tamanho, estrutura e conteudo em `firmware/src/telha.h` e `telha.cpp` (token de rede com faixa de tamanho e alfabeto fechado, recusado antes da comparacao), provada com casos malformados em `firmware/test/test_telha/test_telha.cpp`. Conferido o restante: secure boot, anti-rollback, OTA assinado A/B, depuracao travada e token em tempo constante ja existiam |
| ESP-10 Cloud/DevOps/SRE | SLO com orcamento de erro, rollback exercitado e postmortem sem culpa (inserido em 2026-12-22, Google SRE Book, capitulo 15) | PASSA: `docs/SLO.md`, `docs/ROLLBACK.md` e `docs/RUNBOOK.md` conferidos, com postmortem sem culpa registrado onde faltava nesta passada |
| ESP-11 Seguranca ofensiva | Engano de cache web e confusao de caminho pelo caminho real (inserido em 2026-12-22, OWASP Cheat Sheet Series, Web Cache Security) | N/A justificado para engano de cache: sem CDN ou proxy compartilhado na frente do aparelho; pagina local com token na rede da casa e simulador estatico publico, sem resposta privada em cache compartilhado |
| ESP-12 Seguranca defensiva/AppSec | DAST ZAP com fail_action e instalacao Python com verificacao de hash onde houver requirements (inserido em 2026-12-22, documentacao oficial do pip, Secure installs) | PASSA: ZAP com fail_action true conferido em `.github/workflows/zap.yml`; sem requirements Python, hash de pip e N/A por superficie inexistente |
| ESP-13 Privacidade/LGPD/governanca de IA Aplicada | Plano de comunicacao de incidente com dado pessoal (inserido em 2026-12-22, LGPD artigo 48 e Resolucao CD/ANPD 15/2024) | PASSA aplicado nesta passada em `docs/INCIDENT-RESPONSE.md`: avaliacao de risco, comunicacao em ate tres dias uteis quando o criterio legal se aplicar e registro de todo incidente por no minimo cinco anos; `PRIVACY.md` conferido |
| ESP-14 QA todas as camadas | Teste de confirmacao e de regressao apos correcao de defeito (inserido em 2026-12-22, ISTQB CTFL v4.0, secao 2.2.3) | PASSA aplicado nesta passada em `docs/MATRIZ-TESTES.md`, com conferencia de zero GAP aberto real na matriz |

- ESP-20 Observabilidade e incidente, 2026-12-23: PASSA após reescrita de `docs/RUNBOOK.md` em torno do sensor de impacto, da janela de 10 segundos e da paridade com o simulador; anterior reprovado por similaridade na re-auditoria.

## Passada ESP-08 a ESP-14 de 2027-01-01 (A204)

HEAD base: 1513531b56a1a3adb7b0b8b6a04799519c0a1a6e. Firmware, web
e documentos conferidos antes de cada veredito.

- ESP-08 Desktop: N/A. Sem Electron nem aplicativo desktop; a
  interface e pagina web e a pagina local do aparelho.
- ESP-09 IoT/embarcado: PASSA. Privilegio minimo por componente
  registrado em docs/FIRMWARE.md conforme a provisao 5.6-7 da ETSI
  EN 303 645: sensores so de entrada, rede so como cliente, pagina
  local com token e sem rota de configuracao, chave de assinatura
  fora do aparelho; prova estatica em
  tests/a204-ramificacoes.test.mjs, que tambem entrou no script de
  teste e no de cobertura.
- ESP-10 Cloud/DevOps/SRE: PASSA. DiRT em docs/SLO.md com cenario
  de pagina fora do ar e aparelho sem rede e sem leitura.
- ESP-11 Seguranca ofensiva: N/A. Sem conta de pessoa: o token da
  pagina local e segredo de aparelho, nao conta com senha; nao ha
  mecanismo de bloqueio de conta a testar.
- ESP-12 AppSec: PASSA. Revisao de desenho registrada aqui: a
  decisao de separar classificacao pura em web/src/core.js e
  firmware/src/telha.h, sem rede na decisao, foi conferida contra
  os requisitos de alerta local sem nuvem, de sem leitura nunca
  virar seco e de OTA so assinado; o desenho atende aos tres.
- ESP-13 Privacidade/LGPD: N/A. Sem controlador nem operador
  tratando dado pessoal: leitura de sensor e alerta ficam na casa
  de quem instalou.
- ESP-14 QA: PASSA. Ramificacoes de classificar e limiaresDe em
  tests/a204-ramificacoes.test.mjs, inventario no cabecalho.

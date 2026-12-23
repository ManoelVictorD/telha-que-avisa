# Resposta a incidentes

1. Alerta falso ou ausente: confira calibração e ligação
   (`docs/ligacao.md`); sem leitura deve alertar, nunca calar.
2. Token vazado: troque `TELHA_TOKEN` em `secrets.h` e regrave o
   aparelho; o token antigo deixa de valer na hora.
3. Segredo no Git: revogue a credencial, depois limpe o histórico e
   registre o ocorrido. Secret scanning e push protection estão
   ligados para barrar antes.
4. Vulnerabilidade no código: canal privado em SECURITY.md.

## Comunicacao de incidente com dado pessoal (ESP-13, 2026-12-23)

Criterio do catalogo inserido em 2026-12-22. Fonte: LGPD, Lei
13.709/2018, artigo 48, e Resolucao CD/ANPD 15/2024.

1. Ao conhecer incidente de seguranca, avaliar na mesma passada se ha
   dado pessoal envolvido e risco ou dano relevante aos titulares.
   Neste produto: nenhum dado pessoal tratado; bens e respostas ficam no navegador e o aparelho fala so na rede local.
2. Se o criterio legal se aplicar, comunicar a ANPD e os titulares em
   ate tres dias uteis do conhecimento, com a natureza dos dados, os
   titulares afetados, as medidas adotadas e o canal de contato;
   complemento fundamentado entra depois, sem esperar o fechamento.
3. Registrar todo incidente, comunicado ou nao, com data, avaliacao,
   decisao e prova, e guardar o registro por no minimo cinco anos.
4. Sem dado pessoal envolvido, o registro declara isso com a prova da
   avaliacao, em vez de silenciar o incidente.

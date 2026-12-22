# ADR 0001: sem OTA

Contexto: ESP32 permite atualização pelo ar. Decisão: desligado.
Motivo: sem assinatura verificada com chave do dono e canal seguro,
OTA vira a maior superfície de ataque de um aparelho que só precisa
escutar a pancada no telhado. Atualização por cabo, com o dono presente,
é proporcional ao risco. Revisitar se houver assinatura e rollback
provados em bancada.

## Situação

Superado em 2026-12-21 pela resolução integral ESP-09: OTA A/B
assinado ECDSA P-256 com anti-rollback na instalação, retorno
automático e secure boot verificado no CI, registrado em
docs/ESPECIALISTAS.md. A condição de revisitar (assinatura e
rollback provados) foi cumprida em software e CI; bancada HIL com
aparelho físico segue nomeada, sem declaração inventada.

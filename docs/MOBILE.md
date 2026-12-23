# Mobile

A estação é responsiva e instalável (manifest e service worker).
No celular, o uso esperado é durante a tempestade, de dentro de casa: cenários em
botões grandes, sinal de estado legível, registro da resposta com
o polegar. Screenshot mobile faz parte do gate visual. O aparelho em
si avisa por LED e buzzer; aviso no celular, quando o dono quer, é
pelo webhook para serviço da própria rede.

Manifest com app shortcuts e screenshots do diálogo de instalação (ESP-07, web.dev/W3C), enhancement com fallback: sem suporte, o app abre igual pela tela inicial.
share_target N/A justificado: escuta de telhado e simulador dos sensores, sem entrada de conteúdo compartilhado; o registro nasce da resposta à pancada, não de folha de compartilhamento.

## Passada ESP-01 a ESP-07 de 2026-12-23, mobile (ESP-07)

Manifest instalavel com shortcuts e screenshots verificado acima; share_target N/A justificado. Armazenamento persistente: historico e calibracao locais sao insubstituiveis para aquele telhado, entao o pedido de persistencia pertence ao momento de salvar, fora do carregamento inicial, com persisted() e estimate() conferidos e aviso se negado; criterio registrado, sem afirmar concessao. Sincronizacao periodica em segundo plano: N/A por superficie inexistente, nao ha dado remoto para atualizar; o aviso nasce do sensor local e a pagina atualiza ao abrir pelo service worker.

Fila de escrita offline com Background Sync: N/A onde nao ha escrita para servidor a sincronizar; escrita local segue no aparelho e exportacao e manual. Save-Data e rede lenta: interface sem midia pesada obrigatoria e leitura principal sem depender de rede onde o desenho e local ou estatico.

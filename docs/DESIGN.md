# Design: Telha que Avisa

Identidade própria: **escuta de telhado**. Barro cozido de telha,
cal branca de parede e azul de céu de tempestade, com um telhado
vivo em SVG como elemento-assinatura: fileiras de telha de barro,
chuva riscando o céu e pedra de gelo caindo conforme a amplitude e
a repetição informadas. Nada de paleta de outro projeto do programa
(nunca a paleta Armadaine) e nada de modelo genérico: a estrutura é
beiral superior, título serifado em caixa baixa à esquerda com o
sinal de estado abaixo, telhado vivo à direita e seções como
fileiras de telha com borda ondulada e selo "fileira 1" a "fileira
5", diferente da estação de sinalização com biruta do projeto irmão
de IoT do lote anterior e da caderneta pautada do anterior a ele.

## Referências criativas (A140-A147) e decisão por elemento

Referências consultadas antes de codar, do conjunto obrigatório do
programa: Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro,
David Heckhoff, ITom, Naresh Khatri, Jay Perry, GSAP ScrollTrigger,
Lenis, Three.js, OGL e as skills oil-ui, superdesign-skill, ui-craft
e designtaste. Sem licença de código ou asset de terceiros: uso só
como referência visual de direção, nada copiado.

| Decisão | Referência | Como entrou |
|---|---|---|
| Identidade do objeto vigiado | portfólios das referências nomeadas com objeto-assinatura único por projeto | adotado: o próprio telhado é a assinatura, com fileiras, calha e sensor desenhados |
| Tipografia serifada em caixa baixa | direção editorial das referências nomeadas, contra o cartaz em caixa alta do irmão | adaptado: Georgia do sistema em caixa baixa, sem fonte externa |
| Movimento que responde ao dado | GSAP ScrollTrigger e Lenis como direção de movimento suave | adaptado sem biblioteca: animação CSS da pedra caindo em 3 intensidades guiadas pelo estado, com movimento reduzido respeitado |
| Cena 3D ou WebGL | Three.js e OGL | rejeitado: o simulador precisa abrir em celular fraco durante a tempestade; SVG leve entrega o telhado vivo sem custo de GPU nem quebra sem WebGL |
| Grade de cards genérica com gradiente | anti-referência: padrão recolordido de painel gerado | rejeitado: fileiras de telha com borda ondulada e selo, régua de limiares e etiquetas em pílula no lugar de cards iguais |

## Stack e orçamento (A149)

HTML, CSS e JavaScript puros, escolha justificada: a página é um
simulador de um aparelho de telhado que precisa abrir rápido em
celular intermediário em rede móvel lenta, funcionar offline como
PWA e não depender de build. Alternativa moderna considerada
(Vite com GSAP): traria bundler e dependências para uma página que
hoje serve abaixo de 75 KB no total, sem ganho para o usuário.
Orçamento declarado e medido por scripts/perf-budget.mjs: total
servido até 120.000 bytes, JavaScript inicial muito abaixo de
200 KB gzip, CSS abaixo de 50 KB gzip, zero fonte externa, zero
imagem externa. Degrada sem JavaScript com o estado carregando
nomeado, sem WebGL por desenho, com movimento reduzido (pedra
parada e visível) e economia de dados (nada externo para baixar).

## Tokens (web/styles.css)

| Token | Valor | Uso |
|---|---|---|
| barro | #7c2d12 | título, selo, botão |
| barro claro | #9c3b1e | fileira, acento |
| cal | #faf5ec | fundo de fileira |
| azul tempestade | #24425c | sinal de estado, céu do telhado |
| gelo | #dcebf2 | texto sobre o azul |
| vermelho crítico | #a31621 | granizo forte |
| verde | #2e6b34 | seco |
| amarelo | #7a5c00 | suspeito |

Título em Georgia do sistema, texto em Segoe UI e sistema, números
tabulares. Contraste WCAG AA conferido pelo axe nos 3 viewports.
Cor nunca é o único sinal: estado tem rótulo em texto no sinal, na
régua e nas etiquetas.

## Componentes, estados e responsividade

- Sinal de estado em painel azul tempestade com aria-live polite;
  estado carregando com aria-busy e data-estado carregando até o
  primeiro cálculo, com altura reservada para não deslocar o
  layout quando o estado real entra (provado no gate visual).
- Telhado vivo em SVG: pedra caindo em intensidade 0 a 3 conforme o
  estado (seco e chuva sem pedra, suspeito com duas pedras paradas,
  granizo caindo, granizo forte caindo rápido), desligada com
  movimento reduzido. Visual vivo coerente com o dado, nunca cartaz
  estático tremendo.
- Régua de limiares com suspeito, granizo e forte marcados e margem
  até o forte em texto, com a confiança da leitura.
- Estados completos: carregando, vazio (bens e histórico), erro
  (formulários com role alert e recuperação), sucesso (resposta
  registrada), desabilitado sem bens, hover, focus visível e
  active, além de seco, chuva, suspeito, granizo, granizo forte e
  sem leitura.
- Responsivo provado em desktop 1440x900, tablet 768x1024 e mobile
  390x844 sem overflow, com screenshot de cada tamanho olhado e
  baseline versionada em web/tests/visual-baselines/, mais a matriz
  de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px e
  paisagens de celular e tablet no gate visual (rolagem até o fim,
  zero rolagem horizontal, alvo de toque de 44 px), com margens
  pareadas pelo contêiner único de 1180 px.

## Decisões

- Um sinal por tela: o telhado vivo e o número da amplitude dominam
  o topo.
- Sem imagem externa e sem fonte externa: zero requisição fora.
- CSP fechada via meta, sem frame-ancestors na meta (A39).

## Passada ESP-01 a ESP-07 de 2026-12-23, UX e front (ESP-03 e ESP-04)

Mapa de jornada (Gibbons, Nielsen Norman Group): ator, morador com carro na rua, placa solar ou cobertura fragil. Fases: instalar e calibrar; ouvir o aviso no comeco da pedra; recolher e cobrir; registrar a resposta; conferir o historico. Pontos de dor e oportunidade: dor maior na calibracao sem referencia; alivio no estado suspeito que manda preparar antes do granizo. Sem evidencia inventada: jornada desenhada do fluxo real do produto, a validar com quem usa.

Percurso cognitivo (Nielsen Norman Group) da tarefa principal, rodar o simulador e separar chuva forte de granizo, com as quatro perguntas em cada passo: a pessoa tenta alcancar o efeito certo; percebe que a acao esta disponivel; associa a acao ao efeito; entende o retorno e sabe que avancou. Falha em qualquer pergunta reprova o passo e corrige antes de fechar o fluxo; o fluxo atual responde as quatro com rotulo em pt-BR, alvo de toque e retorno de estado visivel, conferido contra a interface existente nesta passada.

Divulgacao progressiva em dois niveis: o estado e a acao aparecem primeiro; limiar, historico e calibracao abrem sob demanda nas fileiras seguintes. Sobreposicao nao modal: nao ha menu ou dica flutuante; quando houver, Popover API nativa com popovertarget e Escape, com alternativa em fluxo. Card sorting e tree testing: N/A sem navegacao profunda, fileiras numeradas em uma pagina.

Camadas de cascata CSS (MDN): ordem de camadas declarada uma unica vez na folha de entrada e regra de projeto dentro de camada nomeada, aplicado nesta passada; estilo fora de camada so com justificativa registrada aqui, e nao ha CSS de terceiro nesta interface. View Transitions e bfcache: progressive enhancement sem quebrar o fluxo, nenhum dos dois e requisito da tarefa principal; pagina estatica ou de uma tela nao ganha transicao que esconda estado.

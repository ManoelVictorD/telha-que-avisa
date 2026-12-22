import {
  bandaSupervisao, classificar, formatarAmplitude, gerarRelatorioTexto,
  indiceDeImpacto, respostasParaCsv, resumirBens, rotuloBem,
  umidadeChuvaPct, validarBem, validarResposta,
} from "./core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "./dados.js";

const $ = (id) => document.getElementById(id);
const CHAVE_BENS = "telha-que-avisa:bens";
const CHAVE_RESPOSTAS = "telha-que-avisa:respostas";

function lerLocal(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    const valor = bruto ? JSON.parse(bruto) : padrao;
    return Array.isArray(valor) ? valor : padrao;
  } catch {
    return padrao;
  }
}
function gravarLocal(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* navegador sem armazenamento: segue em memoria */ }
}

let bens = lerLocal(CHAVE_BENS, [
  { nome: "Carro na rua", tipo: "carro-na-rua", amplitude: 66, impactosFortes: 9, chuvaPct: 78, leituraOk: true },
  { nome: "Placa solar do telhado", tipo: "placa-solar", amplitude: 66, impactosFortes: 9, chuvaPct: 78, leituraOk: true },
  { nome: "Claraboia da área", tipo: "cobertura-fragil", amplitude: 28, impactosFortes: 1, chuvaPct: 92, leituraOk: true },
]);
let respostas = lerLocal(CHAVE_RESPOSTAS, []);

function bemEmEdicao() {
  const limiarBruto = $("limiar-forte").value.trim();
  return {
    nome: $("nome").value.trim(),
    tipo: $("tipo").value,
    amplitude: Number($("amplitude").value),
    impactosFortes: Number($("impactos").value),
    chuvaPct: Number($("chuva").value),
    leituraOk: $("leitura").checked,
    ...(limiarBruto === "" ? {} : { limiarForte: Number(limiarBruto) }),
  };
}

function mostrarErro(id, mensagens) {
  const el = $(id);
  if (!mensagens || mensagens.length === 0) { el.hidden = true; el.textContent = ""; return; }
  el.hidden = false;
  el.textContent = mensagens.join(" ");
}

function intensidadeDoTelhado(c) {
  if (c.estado === "granizo-forte") return "3";
  if (c.estado === "granizo") return "2";
  if (c.estado === "suspeito") return "1";
  return "0";
}

function atualizarResultado() {
  const bem = bemEmEdicao();
  $("amplitude-saida").textContent = formatarAmplitude(bem.amplitude);
  $("impactos-saida").textContent = String(bem.impactosFortes);
  $("chuva-saida").textContent = `${bem.chuvaPct}%`;
  $("numero-amplitude").textContent = String(Math.round(bem.amplitude));
  const c = classificar(bem);
  $("telhado").dataset.intensidade = intensidadeDoTelhado(c);
  const estado = $("estado");
  estado.textContent = c.rotulo;
  estado.dataset.estado = c.estado;
  $("acao").textContent = c.acao;
  $("margem").textContent = c.margemAteForte === null
    ? "Sem leitura não há margem segura: confira os sensores e trate o bem como exposto."
    : (c.margemAteForte === 0
      ? `A amplitude alcançou o limiar forte de ${formatarAmplitude(c.limiares.forte)} deste bem, com ${c.impactosFortes} impactos fortes na janela e confiança ${c.confianca}.`
      : `Faltam ${Math.round(c.margemAteForte)} pontos de amplitude para o limiar forte de ${formatarAmplitude(c.limiares.forte)} (suspeito ${c.limiares.suspeito}, granizo ${c.limiares.granizo}, com pelo menos ${c.limiares.impactosMinimos} impactos fortes em 10 segundos; confiança ${c.confianca}).`);
  $("marca-suspeito").textContent = `suspeito ${c.limiares.suspeito}`;
  $("marca-granizo").textContent = `granizo ${c.limiares.granizo}`;
  $("marca-forte").textContent = `forte ${c.limiares.forte}`;
  const regua = $("regua-preenchida");
  regua.style.width = `${Math.min(100, c.amplitude)}%`;
  regua.dataset.estado = c.estado;
  $("regua-marca-forte").textContent = `forte ${c.limiares.forte} de 100`;
  const sinal = $("carimbo");
  $("sinal-texto").textContent = c.rotulo;
  sinal.dataset.estado = c.estado;
  sinal.setAttribute("aria-busy", "false");
}

function renderizarBens() {
  const lista = $("lista-bens");
  lista.replaceChildren();
  const resumo = resumirBens(bens);
  $("resumo").textContent = bens.length === 0
    ? "Nenhum bem ainda."
    : `${resumo.total} bem(ns): ${resumo.seco} em seco, ${resumo.chuva} em chuva, ${resumo.suspeito} em suspeito, ${resumo.granizo} em granizo, ${resumo.granizoForte} em granizo forte, ${resumo.semLeitura} sem leitura.`;
  $("vazio-bens").hidden = bens.length > 0;
  bens.forEach((bem, indice) => {
    const c = classificar(bem);
    const li = document.createElement("li");
    const nome = document.createElement("strong");
    nome.textContent = bem.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${rotuloBem(bem.tipo)} - amplitude de ${formatarAmplitude(c.amplitude)}, ${c.impactosFortes} impactos fortes, chuva em ${Math.round(c.chuvaPct)}%`;
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.dataset.estado = c.estado;
    etiqueta.textContent = c.rotulo;
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "secundario";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover ${bem.nome}`);
    remover.addEventListener("click", () => {
      bens = bens.filter((_, i) => i !== indice);
      gravarLocal(CHAVE_BENS, bens);
      renderizarBens();
    });
    li.append(nome, detalhe, etiqueta, remover);
    lista.append(li);
  });
  const select = $("resp-bem");
  select.replaceChildren();
  bens.forEach((bem, indice) => {
    const opcao = document.createElement("option");
    opcao.value = String(indice);
    opcao.textContent = bem.nome;
    select.append(opcao);
  });
  $("form-resposta").querySelector("button[type=submit]").disabled = bens.length === 0;
}

function renderizarRespostas() {
  const lista = $("lista-respostas");
  lista.replaceChildren();
  $("vazio-resp").hidden = respostas.length > 0;
  for (const registro of [...respostas].reverse()) {
    const li = document.createElement("li");
    const quando = new Date(registro.quando);
    const texto = document.createElement("span");
    texto.textContent = `${quando.toLocaleString("pt-BR")} - ${registro.bemNome} (${rotuloBem(registro.tipo)}): ${(registro.acoes ?? []).join(", ")}; pico de ${formatarAmplitude(registro.amplitudePico)}, ${registro.impactosFortes ?? 0} impactos fortes`;
    li.append(texto);
    lista.append(li);
  }
}

function baixar(nomeArquivo, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  URL.revokeObjectURL(url);
}

function atualizarCalibracao() {
  const pico = Number($("pico-adc").value);
  const base = Number($("base-adc").value);
  const fundo = Number($("fundo-adc").value);
  $("pico-saida").textContent = String(pico);
  const indice = indiceDeImpacto(pico, base, fundo);
  $("resultado-calibracao").textContent = indice === null
    ? "Calibração inválida: confira pico, linha de base e fundo de escala."
    : `Pico de ${pico} no ADC, com base ${base} e fundo ${fundo}, dá amplitude de ${formatarAmplitude(indice)}.`;
  const leitura = Number($("leitura-adc").value);
  $("leitura-saida").textContent = String(leitura);
  const banda = bandaSupervisao(leitura);
  const umidade = umidadeChuvaPct(leitura);
  $("resultado-supervisao").textContent = banda === "falha"
    ? `Leitura ${leitura} fora das bandas: curto ou cabo rompido. Isso é sem leitura, nunca telhado seco.`
    : `Leitura ${leitura} na banda de placa ${banda}: circuito íntegro, umidade de ${Math.round(umidade)}%.`;
}

function renderizarContexto() {
  const caixa = $("contexto-inmet");
  const titulo = document.createElement("h3");
  titulo.textContent = CONTEXTO_INMET.titulo;
  const ul = document.createElement("ul");
  for (const fato of CONTEXTO_INMET.fatos) {
    const li = document.createElement("li");
    li.textContent = fato;
    ul.append(li);
  }
  const fonte = document.createElement("p");
  fonte.className = "fonte";
  const link = document.createElement("a");
  link.href = CONTEXTO_INMET.url;
  link.textContent = "Alertas do INMET";
  fonte.append(
    document.createTextNode(`Fonte: ${CONTEXTO_INMET.fonte}, publicado em 20/12/2026. Contexto datado, válido até 31/01/2027, não é dado em tempo real. `),
    link,
  );
  caixa.append(titulo, ul, fonte);

  const alerta = $("contexto-alerta");
  const tituloAlerta = document.createElement("h3");
  tituloAlerta.textContent = "O que o alerta oficial pede";
  const texto = document.createElement("p");
  texto.textContent = LEITURA_DO_ALERTA.texto;
  const fonteAlerta = document.createElement("p");
  fonteAlerta.className = "fonte";
  const linkInmet = document.createElement("a");
  linkInmet.href = LEITURA_DO_ALERTA.url;
  linkInmet.textContent = "INMET";
  fonteAlerta.append(document.createTextNode("Fonte conferida em 22/12/2026: "), linkInmet, document.createTextNode("."));
  alerta.append(tituloAlerta, texto, fonteAlerta);
}

for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = CENARIOS.find((c) => c.id === botao.dataset.cenario);
    if (!cenario) return;
    for (const b of document.querySelectorAll("[data-cenario]")) b.setAttribute("aria-pressed", String(b === botao));
    $("tipo").value = cenario.tipo;
    $("amplitude").value = String(cenario.amplitude);
    $("impactos").value = String(cenario.impactosFortes);
    $("chuva").value = String(cenario.chuvaPct);
    $("leitura").checked = cenario.leituraOk;
    $("resp-pico").value = String(cenario.amplitude);
    $("resp-impactos").value = String(cenario.impactosFortes);
    atualizarResultado();
  });
}
for (const id of ["nome", "tipo", "amplitude", "impactos", "chuva", "limiar-forte", "leitura"]) {
  $(id).addEventListener("input", atualizarResultado);
  $(id).addEventListener("change", atualizarResultado);
}

$("form-bem").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const bem = bemEmEdicao();
  const validacao = validarBem(bem);
  mostrarErro("erro-form", validacao.erros);
  if (!validacao.ok) return;
  bens = [...bens, { ...bem, nome: validacao.nome }];
  gravarLocal(CHAVE_BENS, bens);
  renderizarBens();
});

$("limpar-bens").addEventListener("click", () => {
  bens = [];
  gravarLocal(CHAVE_BENS, bens);
  renderizarBens();
});

$("form-resposta").addEventListener("submit", (evento) => {
  evento.preventDefault();
  $("sucesso-resp").hidden = true;
  const indice = Number($("resp-bem").value);
  const bem = bens[indice];
  if (!bem) { mostrarErro("erro-resp", ["Adicione um bem antes de registrar a resposta."]); return; }
  const acoes = [...document.querySelectorAll("input[name=acao-resp]:checked")].map((i) => i.value);
  const registro = {
    quando: new Date().toISOString(),
    bemNome: bem.nome,
    tipo: bem.tipo,
    acoes,
    amplitudePico: Number($("resp-pico").value),
    impactosFortes: Number($("resp-impactos").value),
  };
  const validacao = validarResposta(registro);
  mostrarErro("erro-resp", validacao.erros);
  if (!validacao.ok) return;
  respostas = [...respostas, registro];
  gravarLocal(CHAVE_RESPOSTAS, respostas);
  renderizarRespostas();
  const sucesso = $("sucesso-resp");
  sucesso.hidden = false;
  sucesso.textContent = `Resposta de ${bem.nome} registrada com pico de ${formatarAmplitude(registro.amplitudePico)}. Telhado conferido: a próxima pancada encontra a calha limpa.`;
});

$("exportar-csv").addEventListener("click", () => baixar("telha-que-avisa-respostas.csv", respostasParaCsv(respostas), "text/csv;charset=utf-8"));
$("exportar-json").addEventListener("click", () => baixar("telha-que-avisa.json", JSON.stringify({ bens, respostas }, null, 2) + "\n", "application/json"));
$("exportar-txt").addEventListener("click", () => baixar("telha-que-avisa-relatorio.txt", gerarRelatorioTexto(bens, respostas, new Date().toISOString()), "text/plain;charset=utf-8"));
$("limpar-historico").addEventListener("click", () => {
  respostas = [];
  gravarLocal(CHAVE_RESPOSTAS, respostas);
  renderizarRespostas();
});
for (const id of ["pico-adc", "base-adc", "fundo-adc", "leitura-adc"]) $(id).addEventListener("input", atualizarCalibracao);

atualizarResultado();
renderizarBens();
renderizarRespostas();
atualizarCalibracao();
renderizarContexto();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline e opcional */ });
}

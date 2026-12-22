// Telha que Avisa - nucleo de regras (puro, testavel, sem DOM).
// O alerta regional cobre milhares de municipios; o granizo que
// amassa o carro e trinca a placa solar e o que bate no telhado
// agora. Este nucleo separa chuva forte de granizo com dois sinais
// cruzados: a amplitude do impacto na telha (indice de 0 a 100 do
// sensor piezoeletrico) e a repeticao dos impactos fortes na janela
// de 10 segundos, com a umidade do sensor de chuva como confirmacao.
// Impacto forte isolado pode ser galho ou fruta: suspeito, nao
// granizo. Chuva forte sem impacto forte e so chuva. Os limiares
// padrao sao valores de projeto, ajustaveis na calibracao de cada
// telhado, nao norma nem garantia de deteccao. Fontes em dados.js.

// Limiares padrao por bem protegido, em indice de impacto 0 a 100:
// suspeito (preparar), granizo (recolher e cobrir agora) e forte
// (nao sair no meio da pancada). impactosMinimos e o numero de
// impactos fortes na janela de 10 s para chamar de granizo.
export const BENS = Object.freeze({
  "carro-na-rua": Object.freeze({ rotulo: "Carro na rua ou na garagem aberta", suspeito: 45, granizo: 60, forte: 78, impactosMinimos: 3 }),
  "placa-solar": Object.freeze({ rotulo: "Placa solar no telhado", suspeito: 40, granizo: 55, forte: 72, impactosMinimos: 3 }),
  "cobertura-fragil": Object.freeze({ rotulo: "Cobertura frágil, claraboia e telha fina", suspeito: 42, granizo: 58, forte: 75, impactosMinimos: 3 }),
  "estufa-e-horta": Object.freeze({ rotulo: "Estufa, horta e mudas", suspeito: 38, granizo: 52, forte: 68, impactosMinimos: 3 }),
  outro: Object.freeze({ rotulo: "Outro bem no quintal", suspeito: 45, granizo: 60, forte: 78, impactosMinimos: 3 }),
});

export const TIPOS_BEM = Object.freeze(Object.keys(BENS));

export function rotuloBem(tipo) {
  return (BENS[tipo] ?? BENS.outro).rotulo;
}

function numeroFinito(valor, padrao) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : padrao;
}

export function normalizarAmplitude(amplitude) {
  const n = numeroFinito(amplitude, 0);
  if (n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

export function normalizarImpactos(impactos) {
  const n = numeroFinito(impactos, 0);
  if (n < 0) return 0;
  if (n > 600) return 600;
  return Math.trunc(n);
}

export function normalizarChuva(chuvaPct) {
  const n = numeroFinito(chuvaPct, 0);
  if (n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

/**
 * Limiares efetivos: padrao do bem, ou derivados de um limiar forte
 * proprio informado pelo dono (suspeito 60%, granizo 80%).
 */
export function limiaresDe(tipo, limiarForte) {
  const padrao = BENS[tipo] ?? BENS.outro;
  const forte = numeroFinito(limiarForte, Number.NaN);
  if (!Number.isFinite(forte) || forte < 30 || forte > 100) {
    return {
      suspeito: padrao.suspeito, granizo: padrao.granizo,
      forte: padrao.forte, impactosMinimos: padrao.impactosMinimos,
      proprio: false,
    };
  }
  return {
    suspeito: Math.round(forte * 0.6),
    granizo: Math.round(forte * 0.8),
    forte,
    impactosMinimos: padrao.impactosMinimos,
    proprio: true,
  };
}

/**
 * Classifica a pancada atual no telhado para um bem protegido.
 * @param {{tipo?:string, amplitude:number, impactosFortes?:number,
 *          chuvaPct?:number, leituraOk?:boolean,
 *          limiarForte?:number}} entrada
 */
export function classificar(entrada) {
  const limiares = limiaresDe(entrada?.tipo, entrada?.limiarForte);
  const amplitude = normalizarAmplitude(entrada?.amplitude);
  const impactos = normalizarImpactos(entrada?.impactosFortes);
  const chuvaPct = normalizarChuva(entrada?.chuvaPct);
  const margemAteForte = Math.max(0, limiares.forte - amplitude);
  const base = { amplitude, impactosFortes: impactos, chuvaPct, limiares };
  if (entrada?.leituraOk === false) {
    return {
      ...base,
      estado: "sem-leitura",
      rotulo: "Sem leitura dos sensores do telhado",
      acao: "Confira cabo, alimentação e a fixação dos sensores de impacto e de chuva. Sem leitura não é céu seco: trate o bem como exposto até a leitura voltar.",
      margemAteForte: null,
      confianca: "nenhuma",
      severidade: 2,
    };
  }
  const repetido = impactos >= limiares.impactosMinimos;
  const confianca = chuvaPct >= 20 ? "alta" : "media";
  if (amplitude >= limiares.forte && repetido) {
    return {
      ...base,
      estado: "granizo-forte",
      rotulo: "Granizo forte batendo no telhado",
      acao: "Não saia no meio da pancada para mover o carro: pedra grande machuca. Feche janelas e persianas, afaste-se de vidro e claraboia e só confira carro, placa e telhas quando a pancada parar.",
      margemAteForte: 0,
      confianca,
      severidade: 3,
    };
  }
  if (amplitude >= limiares.granizo && repetido) {
    return {
      ...base,
      estado: "granizo",
      rotulo: "Granizo começando: recolha e cubra agora",
      acao: "Recolha o carro para área coberta ou cubra com cobertor grosso, proteja a placa e a cobertura frágil se der tempo com segurança e feche as janelas. É o começo da pancada: os próximos minutos decidem o estrago.",
      margemAteForte,
      confianca,
      severidade: 2,
    };
  }
  if (amplitude >= limiares.suspeito && impactos >= 2) {
    return {
      ...base,
      estado: "suspeito",
      rotulo: "Impactos suspeitos na telha",
      acao: "Prepare o recolhimento: deixe a chave do carro e a cobertura à mão e acompanhe. Impacto forte repetido sem chegar ao limiar de granizo pode ser o começo da pedra ou chuva muito grossa.",
      margemAteForte,
      confianca,
      severidade: 1,
    };
  }
  if (amplitude >= limiares.granizo && !repetido) {
    return {
      ...base,
      estado: "suspeito",
      rotulo: "Impacto forte isolado na telha",
      acao: "Um impacto forte sozinho pode ser galho, fruta ou a primeira pedra. Prepare o recolhimento e acompanhe: se repetir na janela de 10 segundos, vira granizo.",
      margemAteForte,
      confianca,
      severidade: 1,
    };
  }
  if (chuvaPct >= 70) {
    return {
      ...base,
      estado: "chuva",
      rotulo: "Chuva forte, sem sinal de granizo",
      acao: "O sensor de chuva está encharcado, mas a telha não registra impacto forte repetido: por enquanto é só chuva. Mantenha o aparelho ligado, porque a pedra costuma vir depois da chuva grossa.",
      margemAteForte,
      confianca: "alta",
      severidade: 1,
    };
  }
  if (chuvaPct >= 25) {
    return {
      ...base,
      estado: "chuva",
      rotulo: "Chuva no telhado",
      acao: "Chuva molhando a telha, sem impacto de pedra. Nada a recolher por granizo agora; acompanhe se o barulho na telha mudar de tambor para pancada seca.",
      margemAteForte,
      confianca: "alta",
      severidade: 0,
    };
  }
  return {
    ...base,
    estado: "seco",
    rotulo: "Telhado seco e quieto",
    acao: "Sem chuva e sem impacto na telha. Mantenha os sensores limpos e a placa de impacto livre de folha e sujeira, para a leitura não nascer abafada.",
    margemAteForte,
    confianca: "alta",
    severidade: 0,
  };
}

const ORDEM_ESTADO = Object.freeze({
  seco: 0, chuva: 1, suspeito: 2, granizo: 3, "granizo-forte": 4,
});

/**
 * Histerese anti-oscilacao: subir de estado e imediato; descer do
 * granizo exige a amplitude ficar margem abaixo do limiar do estado
 * atual, para o alarme nao piscar entre uma pedra e outra.
 */
export function estadoComHisterese(estadoAnterior, entrada, margem = 6) {
  const atual = classificar(entrada);
  if (atual.estado === "sem-leitura" || !(estadoAnterior in ORDEM_ESTADO)) return atual;
  if (ORDEM_ESTADO[atual.estado] >= ORDEM_ESTADO[estadoAnterior]) return atual;
  if (estadoAnterior !== "granizo" && estadoAnterior !== "granizo-forte" && estadoAnterior !== "suspeito") {
    return atual;
  }
  const limiarDoAnterior = estadoAnterior === "granizo-forte"
    ? atual.limiares.forte
    : estadoAnterior === "granizo"
      ? atual.limiares.granizo
      : atual.limiares.suspeito;
  const margemOk = Math.max(0, Math.min(30, numeroFinito(margem, 6)));
  if (atual.amplitude >= limiarDoAnterior - margemOk) {
    const forcado = classificar({
      ...entrada,
      amplitude: limiarDoAnterior,
      impactosFortes: Math.max(atual.impactosFortes, atual.limiares.impactosMinimos),
    });
    return { ...forcado, amplitude: atual.amplitude, margemAteForte: atual.margemAteForte, seguradoPorHisterese: true };
  }
  return atual;
}

export function formatarAmplitude(amplitude) {
  const n = normalizarAmplitude(amplitude);
  const texto = Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
  return `${texto} de 100`;
}

/**
 * Indice de impacto a partir do pico do piezo no ADC de 12 bits:
 * 0 na linha de base (telha quieta) e 100 no fundo de escala
 * calibrado. Base e fundo sao da instalacao de cada um e se
 * confirmam na bancada e no primeiro temporal.
 */
export function indiceDeImpacto(picoAdc, baseAdc = 200, fundoAdc = 3600) {
  const pico = numeroFinito(picoAdc, Number.NaN);
  const base = numeroFinito(baseAdc, Number.NaN);
  const fundo = numeroFinito(fundoAdc, Number.NaN);
  if (!Number.isFinite(pico) || !Number.isFinite(base) || !Number.isFinite(fundo)) return null;
  if (base < 0 || fundo > 4095 || fundo - base < 200) return null;
  return normalizarAmplitude(((pico - base) / (fundo - base)) * 100);
}

/**
 * Supervisao do sensor de chuva no ADC de 12 bits, na ligacao
 * documentada: banda baixa e placa molhada, banda media e placa
 * seca com circuito integro, fora das bandas e curto ou cabo
 * rompido. Fora de banda e sem leitura, nunca telhado seco.
 */
export function bandaSupervisao(leituraAdc) {
  const l = numeroFinito(leituraAdc, Number.NaN);
  if (!Number.isFinite(l)) return "falha";
  const limitado = Math.max(0, Math.min(4095, l));
  if (limitado <= 300) return "falha";
  if (limitado <= 1500) return "molhado";
  if (limitado <= 3300) return "seco";
  return "falha";
}

/** Umidade da placa de chuva em %: 3300 seco (0%), 300 encharcado. */
export function umidadeChuvaPct(leituraAdc) {
  const l = numeroFinito(leituraAdc, Number.NaN);
  if (!Number.isFinite(l)) return null;
  if (bandaSupervisao(l) === "falha") return null;
  return normalizarChuva(((3300 - l) / 3000) * 100);
}

/** Maior media movel da janela (amostras de 1 segundo). */
export function mediaMaximaJanela(amostras, janelaSegundos = 10) {
  const lista = (Array.isArray(amostras) ? amostras : []).map(normalizarAmplitude);
  if (lista.length === 0) return 0;
  const janela = Math.max(1, Math.min(120, Math.trunc(numeroFinito(janelaSegundos, 10))));
  const largura = Math.min(janela, lista.length);
  let maior = 0;
  for (let i = 0; i + largura <= lista.length; i += 1) {
    const trecho = lista.slice(i, i + largura);
    const media = trecho.reduce((soma, v) => soma + v, 0) / largura;
    if (media > maior) maior = media;
  }
  return maior;
}

/** Resumo de uma pancada a partir de amplitudes de 1 segundo. */
export function resumoPancada(amostras, tipo, limiarForte) {
  const lista = (Array.isArray(amostras) ? amostras : []).map(normalizarAmplitude);
  const limiares = limiaresDe(tipo, limiarForte);
  const amplitudeMaxima = lista.length ? Math.max(...lista) : 0;
  return {
    amostras: lista.length,
    amplitudeMaxima,
    media10sMaxima: mediaMaximaJanela(lista, 10),
    segundosAcimaSuspeito: lista.filter((v) => v >= limiares.suspeito).length,
    segundosAcimaGranizo: lista.filter((v) => v >= limiares.granizo).length,
    segundosAcimaForte: lista.filter((v) => v >= limiares.forte).length,
    limiares,
  };
}

export function validarBem(bem) {
  const erros = [];
  const nome = typeof bem?.nome === "string" ? bem.nome.trim() : "";
  if (nome.length < 2) erros.push("Dê um nome ao bem protegido (pelo menos 2 letras).");
  if (nome.length > 60) erros.push("Nome do bem com no máximo 60 caracteres.");
  if (!TIPOS_BEM.includes(bem?.tipo)) erros.push("Escolha um tipo de bem válido.");
  const amplitude = numeroFinito(bem?.amplitude, Number.NaN);
  if (!Number.isFinite(amplitude) || amplitude < 0 || amplitude > 100) {
    erros.push("Amplitude de impacto entre 0 e 100.");
  }
  const impactos = numeroFinito(bem?.impactosFortes, Number.NaN);
  if (!Number.isFinite(impactos) || impactos < 0 || impactos > 600) {
    erros.push("Impactos fortes na janela de 10 segundos entre 0 e 600.");
  }
  const chuva = numeroFinito(bem?.chuvaPct, Number.NaN);
  if (!Number.isFinite(chuva) || chuva < 0 || chuva > 100) {
    erros.push("Umidade do sensor de chuva entre 0% e 100%.");
  }
  const forte = bem?.limiarForte;
  if (forte !== undefined && forte !== null && forte !== "") {
    const f = numeroFinito(forte, Number.NaN);
    if (!Number.isFinite(f) || f < 30 || f > 100) {
      erros.push("Limiar forte próprio entre 30 e 100, ou deixe vazio para usar o padrão.");
    }
  }
  return { ok: erros.length === 0, erros, nome };
}

export function resumirBens(bens) {
  const lista = Array.isArray(bens) ? bens : [];
  const resumo = {
    total: lista.length, seco: 0, chuva: 0, suspeito: 0,
    granizo: 0, granizoForte: 0, semLeitura: 0, piorSeveridade: 0,
  };
  for (const bem of lista) {
    const c = classificar(bem);
    if (c.estado === "seco") resumo.seco += 1;
    else if (c.estado === "chuva") resumo.chuva += 1;
    else if (c.estado === "suspeito") resumo.suspeito += 1;
    else if (c.estado === "granizo") resumo.granizo += 1;
    else if (c.estado === "granizo-forte") resumo.granizoForte += 1;
    else resumo.semLeitura += 1;
    resumo.piorSeveridade = Math.max(resumo.piorSeveridade, c.severidade);
  }
  return resumo;
}

export const ACOES_RESPOSTA = Object.freeze([
  "recolheu-carro",
  "cobriu-placa-ou-cobertura",
  "fechou-janelas",
  "conferiu-telhado",
]);

export function validarResposta(registro) {
  const erros = [];
  const acoes = Array.isArray(registro?.acoes) ? registro.acoes : [];
  if (acoes.length === 0) erros.push("Marque pelo menos uma ação feita na resposta à pancada.");
  for (const acao of acoes) {
    if (!ACOES_RESPOSTA.includes(acao)) erros.push(`Ação desconhecida: ${String(acao)}`);
  }
  if (!acoes.includes("conferiu-telhado")) {
    erros.push("Conferir o telhado depois da pancada é obrigatório: telha trincada e calha entupida de pedra viram vazamento na próxima chuva.");
  }
  const quando = new Date(registro?.quando ?? "");
  if (Number.isNaN(quando.getTime())) erros.push("Data e hora da resposta inválidas.");
  const pico = numeroFinito(registro?.amplitudePico, Number.NaN);
  if (!Number.isFinite(pico) || pico < 0 || pico > 100) erros.push("Amplitude de pico entre 0 e 100.");
  const impactos = numeroFinito(registro?.impactosFortes, Number.NaN);
  if (!Number.isFinite(impactos) || impactos < 0 || impactos > 600) {
    erros.push("Impactos fortes do pico entre 0 e 600.");
  }
  return { ok: erros.length === 0, erros };
}

function escaparCsv(valor) {
  const texto = String(valor ?? "");
  if (/[",\n;]/.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

export function respostasParaCsv(registros) {
  const linhas = ["quando;bem;tipo;acoes;amplitude_pico;impactos_fortes_janela"];
  for (const r of Array.isArray(registros) ? registros : []) {
    linhas.push([
      escaparCsv(r.quando),
      escaparCsv(r.bemNome),
      escaparCsv(rotuloBem(r.tipo)),
      escaparCsv((r.acoes ?? []).join("+")),
      escaparCsv(normalizarAmplitude(r.amplitudePico)),
      escaparCsv(normalizarImpactos(r.impactosFortes)),
    ].join(";"));
  }
  return linhas.join("\n") + "\n";
}

export function gerarRelatorioTexto(bens, registros, geradoEmIso) {
  const resumo = resumirBens(bens);
  const linhas = [
    "Telha que Avisa - relatório dos bens protegidos",
    `Gerado em: ${geradoEmIso}`,
    `Bens monitorados: ${resumo.total} (seco ${resumo.seco}, chuva ${resumo.chuva}, suspeito ${resumo.suspeito}, granizo ${resumo.granizo}, granizo forte ${resumo.granizoForte}, sem leitura ${resumo.semLeitura})`,
    "",
    "Bens:",
  ];
  for (const bem of Array.isArray(bens) ? bens : []) {
    const c = classificar(bem);
    linhas.push(`- ${bem.nome} (${rotuloBem(bem.tipo)}): ${c.rotulo}; amplitude de ${formatarAmplitude(c.amplitude)}, ${c.impactosFortes} impactos fortes na janela, chuva em ${Math.round(c.chuvaPct)}%. ${c.acao}`);
  }
  linhas.push("", `Respostas registradas: ${(registros ?? []).length}`);
  for (const r of registros ?? []) {
    linhas.push(`- ${r.quando} ${r.bemNome}: ${(r.acoes ?? []).join(", ")} (pico de ${formatarAmplitude(r.amplitudePico)}, ${normalizarImpactos(r.impactosFortes)} impactos fortes)`);
  }
  linhas.push("", "Simulador sem hardware: os valores acima são os informados na tela, não medição em tempo real. Limiares padrão são valores de projeto ajustáveis na calibração, não garantia de detecção.");
  return linhas.join("\n") + "\n";
}

/** Frescor: dado datado vence; vencido nao pode parecer atual. */
export function dadoVencido(validoAteIso, hojeIso) {
  const validade = Date.parse(`${validoAteIso}T23:59:59Z`);
  const hoje = Date.parse(hojeIso);
  if (!Number.isFinite(validade) || !Number.isFinite(hoje)) return true;
  return hoje > validade;
}

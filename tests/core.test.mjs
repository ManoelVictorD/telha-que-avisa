import assert from "node:assert/strict";
import test from "node:test";
import {
  BENS, bandaSupervisao, classificar, dadoVencido, estadoComHisterese,
  formatarAmplitude, gerarRelatorioTexto, indiceDeImpacto, limiaresDe,
  mediaMaximaJanela, normalizarAmplitude, respostasParaCsv, resumirBens,
  resumoPancada, rotuloBem, umidadeChuvaPct, validarBem, validarResposta,
} from "../web/src/core.js";
import { CENARIOS, CONTEXTO_INMET, LEITURA_DO_ALERTA } from "../web/src/dados.js";

test("limiares padrao por bem em ordem crescente", () => {
  assert.deepEqual({ ...BENS["carro-na-rua"] }, {
    rotulo: "Carro na rua ou na garagem aberta",
    suspeito: 45, granizo: 60, forte: 78, impactosMinimos: 3,
  });
  for (const bem of Object.values(BENS)) {
    assert.ok(bem.suspeito < bem.granizo);
    assert.ok(bem.granizo < bem.forte);
    assert.ok(bem.impactosMinimos >= 2);
  }
});

test("seco sem chuva e sem impacto", () => {
  const c = classificar({ tipo: "carro-na-rua", amplitude: 6, impactosFortes: 0, chuvaPct: 4 });
  assert.equal(c.estado, "seco"); assert.equal(c.severidade, 0);
  assert.equal(c.margemAteForte, 72);
});

test("chuva forte sem impacto forte nao vira granizo", () => {
  const c = classificar({ tipo: "carro-na-rua", amplitude: 28, impactosFortes: 1, chuvaPct: 92 });
  assert.equal(c.estado, "chuva");
  assert.match(c.rotulo, /sem sinal de granizo/);
  const leve = classificar({ tipo: "carro-na-rua", amplitude: 10, impactosFortes: 0, chuvaPct: 40 });
  assert.equal(leve.estado, "chuva"); assert.equal(leve.severidade, 0);
});

test("suspeito a partir do limiar exato com repeticao", () => {
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 45, impactosFortes: 2, chuvaPct: 60 }).estado, "suspeito");
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 59, impactosFortes: 5, chuvaPct: 60 }).estado, "suspeito");
});

test("impacto forte isolado e suspeito, nunca granizo", () => {
  const c = classificar({ tipo: "carro-na-rua", amplitude: 90, impactosFortes: 1, chuvaPct: 80 });
  assert.equal(c.estado, "suspeito");
  assert.match(c.rotulo, /isolado/);
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 90, impactosFortes: 2, chuvaPct: 80 }).estado, "suspeito");
});

test("granizo a partir do limiar exato com impactos minimos", () => {
  const c = classificar({ tipo: "carro-na-rua", amplitude: 60, impactosFortes: 3, chuvaPct: 78 });
  assert.equal(c.estado, "granizo"); assert.equal(c.severidade, 2);
  assert.match(c.acao, /Recolha o carro/);
  assert.equal(c.confianca, "alta");
});

test("granizo forte a partir do limiar exato e nao volta", () => {
  for (const amplitude of [78, 88, 100]) {
    const c = classificar({ tipo: "carro-na-rua", amplitude, impactosFortes: 26, chuvaPct: 85 });
    assert.equal(c.estado, "granizo-forte"); assert.equal(c.margemAteForte, 0);
    assert.equal(c.severidade, 3);
    assert.match(c.acao, /Não saia no meio da pancada/);
  }
});

test("granizo sem sensor de chuva molhado tem confianca media", () => {
  const c = classificar({ tipo: "placa-solar", amplitude: 60, impactosFortes: 5, chuvaPct: 5 });
  assert.equal(c.estado, "granizo"); assert.equal(c.confianca, "media");
});

test("mesma pancada, bens diferentes, estados diferentes", () => {
  const pancada = { amplitude: 70, impactosFortes: 6, chuvaPct: 80 };
  assert.equal(classificar({ tipo: "estufa-e-horta", ...pancada }).estado, "granizo-forte");
  assert.equal(classificar({ tipo: "carro-na-rua", ...pancada }).estado, "granizo");
  assert.equal(classificar({ tipo: "desconhecido", amplitude: 10 }).limiares.forte, 78);
  assert.equal(rotuloBem("placa-solar"), "Placa solar no telhado");
  assert.equal(rotuloBem("desconhecido"), "Outro bem no quintal");
});

test("sem leitura vence qualquer pancada e nunca e seco", () => {
  const c = classificar({ tipo: "carro-na-rua", amplitude: 0, impactosFortes: 0, chuvaPct: 0, leituraOk: false });
  assert.equal(c.estado, "sem-leitura"); assert.equal(c.margemAteForte, null);
  assert.match(c.acao, /não é céu seco/);
  assert.equal(c.confianca, "nenhuma");
});

test("limiar forte proprio deriva suspeito e granizo", () => {
  assert.deepEqual(limiaresDe("carro-na-rua", 90), {
    suspeito: 54, granizo: 72, forte: 90, impactosMinimos: 3, proprio: true,
  });
  assert.equal(limiaresDe("carro-na-rua", 10).proprio, false);
  assert.equal(limiaresDe("carro-na-rua", "abc").forte, 78);
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 80, impactosFortes: 5, chuvaPct: 80, limiarForte: 90 }).estado, "granizo");
});

test("entradas hostis nao quebram nem inventam", () => {
  assert.equal(classificar(null).estado, "seco");
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: "abc" }).amplitude, 0);
  assert.equal(classificar({ amplitude: -4 }).amplitude, 0);
  assert.equal(normalizarAmplitude(Number.POSITIVE_INFINITY), 0);
  assert.equal(normalizarAmplitude(99999), 100);
});

test("histerese segura a descida na borda e solta abaixo da margem", () => {
  const entrada = { tipo: "carro-na-rua", amplitude: 56, impactosFortes: 4, chuvaPct: 70 };
  const segurado = estadoComHisterese("granizo", entrada);
  assert.equal(segurado.estado, "granizo");
  assert.equal(segurado.seguradoPorHisterese, true);
  assert.equal(segurado.amplitude, 56);
  assert.equal(estadoComHisterese("granizo", { ...entrada, amplitude: 50 }).estado, "suspeito");
  assert.equal(estadoComHisterese("granizo-forte", { ...entrada, amplitude: 74, impactosFortes: 9 }).estado, "granizo-forte");
  assert.equal(estadoComHisterese("suspeito", { ...entrada, amplitude: 41, impactosFortes: 2 }).estado, "suspeito");
  assert.equal(estadoComHisterese("seco", { ...entrada, amplitude: 90, impactosFortes: 9 }).estado, "granizo-forte");
  assert.equal(estadoComHisterese("chuva", { ...entrada, amplitude: 10, impactosFortes: 0, chuvaPct: 90 }).estado, "chuva");
  assert.equal(estadoComHisterese("chuva", { ...entrada, amplitude: 5, impactosFortes: 0, chuvaPct: 5 }).estado, "seco");
  assert.equal(estadoComHisterese("lixo", entrada).estado, "suspeito");
  assert.equal(estadoComHisterese("granizo", { ...entrada, leituraOk: false }).estado, "sem-leitura");
});

test("formatar amplitude", () => {
  assert.equal(formatarAmplitude(66), "66 de 100");
  assert.equal(formatarAmplitude(66.25), "66,3 de 100");
});

test("indice de impacto a partir do pico do piezo", () => {
  assert.equal(indiceDeImpacto(200, 200, 3600), 0);
  assert.equal(indiceDeImpacto(3600, 200, 3600), 100);
  assert.ok(Math.abs(indiceDeImpacto(1900, 200, 3600) - 50) < 1e-9);
  assert.equal(indiceDeImpacto(100, 200, 3600), 0);
  assert.equal(indiceDeImpacto(4095, 200, 3600), 100);
  assert.equal(indiceDeImpacto("x", 200, 3600), null);
  assert.equal(indiceDeImpacto(1000, 3500, 3600), null);
  assert.equal(indiceDeImpacto(1000, -1, 3600), null);
  assert.equal(indiceDeImpacto(1000, 200, 5000), null);
});

test("bandas de supervisao do sensor de chuva e umidade", () => {
  assert.equal(bandaSupervisao(0), "falha");
  assert.equal(bandaSupervisao(300), "falha");
  assert.equal(bandaSupervisao(301), "molhado");
  assert.equal(bandaSupervisao(1500), "molhado");
  assert.equal(bandaSupervisao(1501), "seco");
  assert.equal(bandaSupervisao(3300), "seco");
  assert.equal(bandaSupervisao(3301), "falha");
  assert.equal(bandaSupervisao(4095), "falha");
  assert.equal(bandaSupervisao("x"), "falha");
  assert.equal(umidadeChuvaPct(3300), 0);
  assert.ok(Math.abs(umidadeChuvaPct(1800) - 50) < 1e-9);
  assert.equal(umidadeChuvaPct(100), null);
  assert.equal(umidadeChuvaPct("x"), null);
});

test("media maxima de janela e resumo da pancada", () => {
  assert.equal(mediaMaximaJanela([], 10), 0);
  assert.equal(mediaMaximaJanela([10, 20, 60, 60, 60, 10], 3), 60);
  assert.equal(mediaMaximaJanela([30, 60], 10), 45);
  const r = resumoPancada([10, 48, 62, 85, 64, 30], "carro-na-rua");
  assert.equal(r.amostras, 6);
  assert.equal(r.amplitudeMaxima, 85);
  assert.equal(r.segundosAcimaSuspeito, 4);
  assert.equal(r.segundosAcimaGranizo, 3);
  assert.equal(r.segundosAcimaForte, 1);
  assert.equal(resumoPancada(null, "carro-na-rua").amplitudeMaxima, 0);
});

test("validar bem", () => {
  const base = { nome: "Carro na rua", tipo: "carro-na-rua", amplitude: 66, impactosFortes: 9, chuvaPct: 78 };
  assert.equal(validarBem(base).ok, true);
  assert.equal(validarBem({ ...base, nome: "x" }).ok, false);
  assert.equal(validarBem({ ...base, nome: "a".repeat(61) }).ok, false);
  assert.equal(validarBem({ ...base, tipo: "castelo" }).ok, false);
  assert.equal(validarBem({ ...base, amplitude: 400 }).ok, false);
  assert.equal(validarBem({ ...base, impactosFortes: -1 }).ok, false);
  assert.equal(validarBem({ ...base, chuvaPct: 140 }).ok, false);
  assert.equal(validarBem({ ...base, limiarForte: 10 }).ok, false);
  assert.equal(validarBem({ ...base, limiarForte: "" }).ok, true);
});

test("resumo conta estados e pior severidade", () => {
  const r = resumirBens([
    { tipo: "carro-na-rua", amplitude: 6, impactosFortes: 0, chuvaPct: 4 },
    { tipo: "carro-na-rua", amplitude: 28, impactosFortes: 1, chuvaPct: 92 },
    { tipo: "carro-na-rua", amplitude: 52, impactosFortes: 4, chuvaPct: 64 },
    { tipo: "carro-na-rua", amplitude: 66, impactosFortes: 9, chuvaPct: 78 },
    { tipo: "carro-na-rua", amplitude: 88, impactosFortes: 26, chuvaPct: 85 },
    { tipo: "carro-na-rua", amplitude: 30, impactosFortes: 0, chuvaPct: 40, leituraOk: false },
  ]);
  assert.deepEqual(r, {
    total: 6, seco: 1, chuva: 1, suspeito: 1, granizo: 1,
    granizoForte: 1, semLeitura: 1, piorSeveridade: 3,
  });
  assert.equal(resumirBens(null).total, 0);
});

test("resposta exige conferir o telhado", () => {
  const base = { quando: "2026-12-22T10:00:00-03:00", amplitudePico: 88, impactosFortes: 26 };
  assert.equal(validarResposta({ ...base, acoes: ["recolheu-carro", "conferiu-telhado"] }).ok, true);
  const semConferir = validarResposta({ ...base, acoes: ["recolheu-carro"] });
  assert.equal(semConferir.ok, false); assert.match(semConferir.erros.join(" "), /telhado/);
  assert.equal(validarResposta({ ...base, acoes: [] }).ok, false);
  assert.equal(validarResposta({ quando: "nunca", acoes: ["conferiu-telhado"], amplitudePico: 10, impactosFortes: 3 }).ok, false);
  assert.equal(validarResposta({ ...base, acoes: ["rezou", "conferiu-telhado"] }).ok, false);
  assert.equal(validarResposta({ ...base, acoes: ["conferiu-telhado"], amplitudePico: 999 }).ok, false);
  assert.equal(validarResposta({ ...base, acoes: ["conferiu-telhado"], impactosFortes: 9999 }).ok, false);
});

test("csv escapa separador e aspas", () => {
  const csv = respostasParaCsv([{ quando: "2026-12-22", bemNome: 'Carro; "fundo"', tipo: "carro-na-rua", acoes: ["recolheu-carro", "conferiu-telhado"], amplitudePico: 88, impactosFortes: 26 }]);
  assert.match(csv, /"Carro; ""fundo"""/);
  assert.match(csv, /recolheu-carro\+conferiu-telhado/);
  assert.equal(respostasParaCsv(null).trim().split("\n").length, 1);
});

test("relatorio declara simulador e limiar sem fingir garantia", () => {
  const txt = gerarRelatorioTexto(
    [{ nome: "Placa solar", tipo: "placa-solar", amplitude: 88, impactosFortes: 26, chuvaPct: 85 }],
    [{ quando: "2026-12-22T09:00:00-03:00", bemNome: "Carro", tipo: "carro-na-rua", acoes: ["conferiu-telhado"], amplitudePico: 88, impactosFortes: 26 }],
    "2026-12-22T12:00:00-03:00");
  assert.match(txt, /Granizo forte/);
  assert.match(txt, /não medição em tempo real/);
  assert.match(txt, /não garantia de detecção/);
});

test("frescor vence depois da validade", () => {
  assert.equal(dadoVencido("2027-01-31", "2027-01-31T12:00:00Z"), false);
  assert.equal(dadoVencido("2027-01-31", "2027-02-01T00:00:00Z"), true);
  assert.equal(dadoVencido("lixo", "2027-01-01"), true);
});

test("dados datados com fonte e cenario completo", () => {
  assert.equal(CONTEXTO_INMET.dataPublicacao, "2026-12-20");
  assert.match(CONTEXTO_INMET.fatos.join(" "), /3\.245 municípios de 16 estados/);
  assert.match(CONTEXTO_INMET.fatos.join(" "), /20 a 30 mm por hora/);
  assert.match(LEITURA_DO_ALERTA.texto, /Defesa Civil/);
  assert.equal(CENARIOS.length, 6);
  const estados = CENARIOS.map((c) => classificar(c).estado);
  assert.deepEqual(estados, ["seco", "chuva", "suspeito", "granizo", "granizo-forte", "sem-leitura"]);
});

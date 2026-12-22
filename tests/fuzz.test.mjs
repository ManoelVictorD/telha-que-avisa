import assert from "node:assert/strict";
import test from "node:test";
import { bandaSupervisao, classificar, indiceDeImpacto, resumirBens, umidadeChuvaPct, validarBem } from "../web/src/core.js";

// Fuzz deterministico (semente fixa): 10000 entradas hostis.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

test("fuzz: classificar nunca quebra e severidade e coerente", () => {
  const rand = rng(20261222);
  const estados = new Set(["seco", "chuva", "suspeito", "granizo", "granizo-forte", "sem-leitura"]);
  const tipos = ["carro-na-rua", "placa-solar", "cobertura-fragil", "estufa-e-horta", "outro", "lixo"];
  for (let i = 0; i < 10000; i += 1) {
    const c = classificar({
      tipo: tipos[Math.floor(rand() * tipos.length)],
      amplitude: (rand() - 0.1) * 140,
      impactosFortes: Math.floor(rand() * 60) - 2,
      chuvaPct: (rand() - 0.1) * 130,
      leituraOk: rand() > 0.1,
      limiarForte: rand() > 0.5 ? 30 + rand() * 70 : undefined,
    });
    assert.ok(estados.has(c.estado));
    assert.ok(c.severidade >= 0 && c.severidade <= 3);
    assert.ok(Number.isFinite(c.amplitude) && c.amplitude >= 0 && c.amplitude <= 100);
    assert.ok(c.limiares.suspeito < c.limiares.granizo);
    assert.ok(c.limiares.granizo < c.limiares.forte);
    // Granizo exige repeticao: sem impactos minimos, nunca granizo.
    if (c.impactosFortes < c.limiares.impactosMinimos) {
      assert.ok(c.estado !== "granizo" && c.estado !== "granizo-forte");
    }
  }
  // Monotonicidade: amplitude maior nunca reduz a severidade com
  // repeticao e chuva fixas.
  let anterior = -1;
  for (let amplitude = 0; amplitude <= 100; amplitude += 2) {
    const c = classificar({ tipo: "carro-na-rua", amplitude, impactosFortes: 9, chuvaPct: 80 });
    assert.ok(c.severidade >= anterior, `amplitude ${amplitude}`);
    anterior = c.severidade;
  }
});

test("fuzz: resumo soma o total, bandas e indice nao quebram", () => {
  const rand = rng(42);
  const bens = Array.from({ length: 500 }, (_, i) => ({
    nome: `Bem ${i}`, tipo: "carro-na-rua",
    amplitude: rand() * 110, impactosFortes: Math.floor(rand() * 40),
    chuvaPct: rand() * 110, leituraOk: rand() > 0.2,
  }));
  const r = resumirBens(bens);
  assert.equal(r.seco + r.chuva + r.suspeito + r.granizo + r.granizoForte + r.semLeitura, 500);
  for (const b of bens) assert.equal(typeof validarBem(b).ok, "boolean");
  for (let i = 0; i < 2000; i += 1) {
    assert.ok(["falha", "molhado", "seco"].includes(bandaSupervisao(rand() * 6000 - 500)));
    const umidade = umidadeChuvaPct(rand() * 6000 - 500);
    assert.ok(umidade === null || (umidade >= 0 && umidade <= 100));
    const indice = indiceDeImpacto(rand() * 5000, rand() * 500, 3000 + rand() * 1000);
    assert.ok(indice === null || (indice >= 0 && indice <= 100));
  }
});

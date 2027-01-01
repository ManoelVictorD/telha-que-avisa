// A204 (2027-01-01): ESP-09 privilegio minimo do firmware conferido
// no codigo e ESP-14 cobertura de ramificacoes de classificar e
// limiaresDe (ISTQB CTFL v4.0). Ramificacoes de classificar:
// sem-leitura, granizo-forte, granizo, suspeito repetido, suspeito
// isolado, chuva forte, chuva e seco; confianca alta e media.
// limiaresDe: padrao, tipo desconhecido, limiar proprio valido e
// limiar proprio fora da faixa.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { classificar, limiaresDe } from "../web/src/core.js";

test("A204 ESP-09 firmware com privilegio minimo declarado", () => {
  const main = readFileSync(new URL("../firmware/src/main.cpp", import.meta.url), "utf8");
  assert.ok(main.includes("pinMode(kPinoBotao, INPUT_PULLUP)"));
  assert.ok(main.includes("WiFi.mode(WIFI_STA)"));
  assert.ok(!main.includes("softAP"), "aparelho nao abre ponto de acesso");
  assert.ok(!main.includes("WiFi.mode(WIFI_AP"), "sem modo AP");
});

test("A204 ESP-14 ramificacoes de classificar", () => {
  const c = (e) => classificar({ tipo: "carro-na-rua", ...e }).estado;
  assert.equal(c({ amplitude: 90, impactosFortes: 9, leituraOk: false }), "sem-leitura");
  assert.equal(c({ amplitude: 85, impactosFortes: 4, chuvaPct: 80 }), "granizo-forte");
  assert.equal(c({ amplitude: 65, impactosFortes: 3, chuvaPct: 10 }), "granizo");
  assert.equal(c({ amplitude: 50, impactosFortes: 2, chuvaPct: 30 }), "suspeito");
  assert.equal(c({ amplitude: 62, impactosFortes: 1, chuvaPct: 30 }), "suspeito");
  assert.equal(c({ amplitude: 10, impactosFortes: 0, chuvaPct: 85 }), "chuva");
  assert.equal(c({ amplitude: 10, impactosFortes: 0, chuvaPct: 40 }), "chuva");
  assert.equal(c({ amplitude: 5, impactosFortes: 0, chuvaPct: 5 }), "seco");
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 85,
    impactosFortes: 4, chuvaPct: 5 }).confianca, "media");
  assert.equal(classificar({ tipo: "carro-na-rua", amplitude: 85,
    impactosFortes: 4, chuvaPct: 50 }).confianca, "alta");
});

test("A204 ESP-14 ramificacoes de limiaresDe", () => {
  assert.equal(limiaresDe("carro-na-rua").proprio, false);
  assert.equal(limiaresDe("desconhecido").forte, 78);
  const proprio = limiaresDe("carro-na-rua", 90);
  assert.equal(proprio.proprio, true);
  assert.equal(proprio.suspeito, 54); assert.equal(proprio.granizo, 72);
  assert.equal(limiaresDe("carro-na-rua", 20).proprio, false);
  assert.equal(limiaresDe("carro-na-rua", 101).proprio, false);
  assert.equal(limiaresDe("carro-na-rua", "abc").proprio, false);
});

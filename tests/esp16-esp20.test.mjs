import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Gate ESP-16/ESP-20 (23/12/2026).
const ler = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("ESP-16: CSS da UI com forced-colors e foco visivel", () => {
  const css = ler("web/styles.css");
  assert.ok(css.includes("@media (forced-colors: active)"));
  const bloco = css.slice(css.indexOf("@media (forced-colors: active)"));
  for (const trecho of ["CanvasText", "Highlight", "ButtonText", "Field", ":focus-visible"]) {
    assert.ok(bloco.includes(trecho), trecho);
  }
  assert.ok(!css.includes("forced-color-adjust: none"));
});

test("ESP-20: RUNBOOK com subida, incidente, rollback e escalacao", () => {
  const runbook = ler("docs/RUNBOOK.md");
  assert.ok(runbook.length > 1500);
  assert.ok(/Rollback|Recupera/.test(runbook));
  assert.ok(/Escala|Contatos|Incidente/.test(runbook));
});

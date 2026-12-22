// Mutacao dirigida do nucleo: cada mutante precisa ser morto pelos
// testes. Restaura o arquivo original sempre, mesmo em falha.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const caminho = new URL("../web/src/core.js", import.meta.url);
const original = readFileSync(caminho, "utf8");
const mutantes = [
  ["suspeito do carro 45 vira 50", "suspeito: 45, granizo: 60, forte: 78", "suspeito: 50, granizo: 60, forte: 78"],
  ["granizo do carro 60 vira 65", "suspeito: 45, granizo: 60, forte: 78", "suspeito: 45, granizo: 65, forte: 78"],
  ["forte do carro 78 vira 83", "suspeito: 45, granizo: 60, forte: 78", "suspeito: 45, granizo: 60, forte: 83"],
  ["granizo forte estrito", "amplitude >= limiares.forte && repetido", "amplitude > limiares.forte && repetido"],
  ["repeticao deixa de ser exigida", "const repetido = impactos >= limiares.impactosMinimos;", "const repetido = true;"],
  ["sem leitura vira seco", 'estado: "sem-leitura"', 'estado: "seco"'],
  ["conferir o telhado deixa de ser obrigatorio", 'if (!acoes.includes("conferiu-telhado"))', "if (false)"],
  ["banda de falha some", 'if (limitado <= 300) return "falha";', 'if (limitado <= 30) return "falha";'],
  ["histerese some", "if (atual.amplitude >= limiarDoAnterior - margemOk)", "if (false)"],
];

let mortos = 0;
try {
  for (const [nome, de, para] of mutantes) {
    if (!original.includes(de)) {
      console.error(`mutante nao aplicavel (trecho sumiu): ${nome}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(caminho, original.replace(de, para));
    try {
      execFileSync(process.execPath, ["--test", "tests/core.test.mjs"], { stdio: "pipe" });
      console.error(`MUTANTE SOBREVIVEU: ${nome}`);
      process.exitCode = 1;
    } catch {
      mortos += 1;
      console.log(`mutante morto: ${nome}`);
    } finally {
      writeFileSync(caminho, original);
    }
  }
} finally {
  writeFileSync(caminho, original);
}
console.log(`mutacao: ${mortos}/${mutantes.length} mortos (break: 100%)`);
if (mortos !== mutantes.length) process.exit(1);

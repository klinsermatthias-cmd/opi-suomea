// Lint aller App-Skripte (E-1207-14): node tools/lint.mjs
// Die Skripte teilen sich einen globalen Bereich (kein Build) – daher werden sie in der Reihenfolge aus index.html
// zu einem Text zusammengesetzt und gemeinsam geprüft; Meldungen zeigen Datei und Zeile.
// Nur Fehlerregeln: unbekannter Name (Tippfehler), doppelt deklariert, unbenutzte Variable, doppelte Schlüssel/Fälle.
// Braucht ESLint: npm install --no-save --no-package-lock eslint@9.15.0 globals@15.12.0
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let ESLint, globals;
try {
  ({ ESLint } = await import("eslint"));
  globals = (await import("globals")).default;
} catch (e) {
  console.log("ESLint fehlt – einmal installieren: npm install --no-save --no-package-lock eslint@9.15.0 globals@15.12.0");
  process.exit(process.env.CI ? 1 : 0);
}
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const files = [...html.matchAll(/<script[^>]+src="(js\/[^"?]+\.js)"/g)].map(m => m[1]);
if (files.length < 10) {
  console.log("✗ Skripte aus index.html nicht gefunden");
  process.exit(1);
}
const parts = [],
  map = [];
let line = 1;
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\n?$/, "\n");
  map.push({ f, from: line });
  parts.push(src);
  line += src.split("\n").length - 1;
}
const where = n => {
  const m = map.filter(x => x.from <= n).pop();
  return `${m.f}:${n - m.from + 1}`;
};
/* Namen, die nur eine App in ihren eigenen Dateien definiert (Engine nutzt sie nur über APP.features abgesichert) */
const APP_ONLY = {};
["PT", "PT_READING"].forEach(n => { // Einstufungstest, js/inhalte.js im Deutsch-Trainer
  if (!new RegExp(`^\\s*(const|let|var|function)\\s+${n}\\b`, "m").test(parts.join(""))) APP_ONLY[n] = "readonly";
});
const eslint = new ESLint({
  cwd: ROOT,
  overrideConfigFile: true,
  overrideConfig: [
    {
      languageOptions: { ecmaVersion: 2023, sourceType: "script", globals: { ...globals.browser, ...APP_ONLY } },
      rules: {
        "no-undef": "error",
        "no-redeclare": "error",
        "no-unused-vars": ["error", { vars: "all", args: "none", caughtErrors: "none", ignoreRestSiblings: true }],
        "no-dupe-keys": "error",
        "no-duplicate-case": "error",
        "no-dupe-else-if": "error",
        "no-unreachable": "error",
        "no-self-assign": "error"
      }
    }
  ]
});
const [res] = await eslint.lintText(parts.join(""), { filePath: path.join(ROOT, "alle-skripte.js") });
const msgs = res.messages;
msgs.forEach(m => console.log(`✗ ${m.line ? where(m.line) : "?"} ${m.message} (${m.ruleId || "Syntax"})`));
console.log(msgs.length ? `Lint: ${msgs.length} Fehler` : `Lint: ${files.length} Skripte ohne Fehler`);
process.exit(msgs.length ? 1 : 0);

/* Contrôle du site : fichiers, imports, actions et absence de service génératif. */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("sw.js liste tous les fichiers du site", () => {
  const listed = [
    ...read("sw.js")
      .match(/const FILES = \[([^\]]*)\]/)[1]
      .matchAll(/"([^"]+)"/g),
  ].map((m) => m[1]);
  const present = ["css", "data", "fonts", "icons", "js"].flatMap((dir) =>
    readdirSync(new URL(dir, root))
      .filter((f) => !f.endsWith(".txt"))
      .map((f) => dir + "/" + f),
  );
  assert.deepEqual(listed.filter((f) => f.includes("/") && f !== "./").sort(), present.sort());
});

test("chaque import local pointe vers un fichier présent", () => {
  for (const f of readdirSync(new URL("js", root))) {
    const source = read("js/" + f);
    for (const m of source.matchAll(/from\s+["']\.\/([^"']+)["']/g))
      assert.ok(existsSync(new URL("js/" + m[1], root)), `${f} importe ${m[1]}, absent`);
  }
});

test("chaque data-act écrit dans le HTML a son action", () => {
  const sources = [read("index.html"), ...readdirSync(new URL("js", root)).map((f) => read("js/" + f))].join("\n");
  const used = new Set([...sources.matchAll(/data-act="([a-z0-9]+)"/g)].map((m) => m[1]));
  const table = read("js/actions.js").split("const ACTIONS = {")[1].split("\n};")[0];
  const defined = new Set([...table.matchAll(/^ {2}([a-z0-9]+): /gm)].map((m) => m[1]));
  for (const name of used) assert.ok(defined.has(name), "action absente : " + name);
});

test("le code et la documentation ne contiennent aucun service génératif", () => {
  const files = [
    "index.html",
    "sw.js",
    "README.md",
    ...readdirSync(new URL("js", root)).map((f) => "js/" + f),
    ...readdirSync(new URL("docs", root)).map((f) => "docs/" + f),
  ];
  const forbidden = /\b(?:claude|anthropic|mistral|openai)\b|sk-ant-|jsonObjs/i;
  for (const f of files) assert.ok(!forbidden.test(read(f)), `${f} contient une référence interdite`);
});

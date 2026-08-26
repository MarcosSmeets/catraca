// Lists the Portuguese UI strings still hardcoded in a file, using the same
// parser and heuristics as the guard. A migration aid:
//
//   node scripts/i18n-extract.mjs src/app/checkout/page.tsx
//   node scripts/i18n-extract.mjs --json src/components/profile/*.tsx
import { readFile } from "node:fs/promises";
import ts from "typescript";
import { looksPortuguese } from "./i18n-lint.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const files = args.filter((a) => !a.startsWith("--"));

if (files.length === 0) {
  console.error("usage: node scripts/i18n-extract.mjs [--json] <file...>");
  process.exit(2);
}

const result = {};

for (const file of files) {
  const source = await readFile(file, "utf8");
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = new Map(); // text -> first line number

  const visit = (node) => {
    const isLiteral =
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node);
    if (ts.isJsxText(node) || isLiteral) {
      const isModulePath =
        node.parent && (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent));
      const value = node.text.trim();
      if (!isModulePath && looksPortuguese(value) && !found.has(value)) {
        found.set(value, sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1);
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  result[file] = [...found].map(([text, line]) => ({ line, text }));
}

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const [file, hits] of Object.entries(result)) {
    console.log(`\n${file}  (${hits.length})`);
    for (const { line, text } of hits) console.log(`  ${String(line).padStart(4)}  ${JSON.stringify(text)}`);
  }
}

// Replaces hardcoded strings with catalog references, using the TypeScript AST
// so each site gets the right wrapping for its context.
//
//   node scripts/i18n-codemod.mjs <file> <map.json>
//
// map.json is { "<exact source text>": "<replacement expression>" }, e.g.
//   { "Finalizar compra": "m.checkout.title" }
//
// Context handling:
//   JSX text            Finalizar compra      ->  {m.checkout.title}
//   JSX attribute       title="Remover"       ->  title={m.common.remove}
//   expression          toast.error("Erro")   ->  toast.error(m.errors.X)
//
// Replacements are applied back-to-front so earlier offsets stay valid.
// Anything in the map that matched nothing is reported, so a typo in the map is
// never mistaken for a finished file.
import { readFile, writeFile } from "node:fs/promises";
import ts from "typescript";

const [file, mapPath] = process.argv.slice(2);
if (!file || !mapPath) {
  console.error("usage: node scripts/i18n-codemod.mjs <file> <map.json>");
  process.exit(2);
}

const source = await readFile(file, "utf8");
const map = JSON.parse(await readFile(mapPath, "utf8"));
const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

// JSX text wraps across lines, so the source rarely matches the catalog string
// character for character. Match on collapsed whitespace instead, and treat the
// HTML entities the source uses for quotes as the characters they render as.
const normalize = (value) =>
  value
    .replace(/&ldquo;|&rdquo;/g, "“")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const byNormalized = new Map(
  Object.entries(map).map(([key, value]) => [normalize(key).replace(/”/g, "“"), value])
);
const lookup = (text) => {
  if (Object.hasOwn(map, text)) return map[text];
  return byNormalized.get(normalize(text).replace(/”/g, "“"));
};

const edits = [];
const used = new Set();

const visit = (node) => {
  const isLiteral =
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node);

  if (ts.isJsxText(node)) {
    const raw = node.getText();
    const trimmed = node.text.trim();
    const replacement = trimmed ? lookup(trimmed) : undefined;
    if (replacement) {
      // Keep the surrounding whitespace so JSX spacing is unchanged.
      const leading = raw.slice(0, raw.indexOf(trimmed));
      const trailing = raw.slice(raw.indexOf(trimmed) + trimmed.length);
      edits.push({ start: node.getStart(), end: node.getEnd(), text: `${leading}{${replacement}}${trailing}` });
      used.add(replacement);
    }
  } else if (isLiteral) {
    const value = node.text;
    const target = lookup(value);
    if (target) {
      const inJsxAttribute = node.parent && ts.isJsxAttribute(node.parent);
      edits.push({ start: node.getStart(), end: node.getEnd(), text: inJsxAttribute ? `{${target}}` : target });
      used.add(target);
    }
  }

  ts.forEachChild(node, visit);
};

visit(sourceFile);

let out = source;
for (const edit of edits.sort((a, b) => b.start - a.start)) {
  out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
}
await writeFile(file, out);

const unmatched = Object.entries(map).filter(([, value]) => !used.has(value)).map(([key]) => key);
console.log(`${file}: ${edits.length} replacement(s)`);
if (unmatched.length > 0) {
  console.error(`  unmatched (${unmatched.length}):`);
  for (const key of unmatched) console.error(`    ${JSON.stringify(key)}`);
  process.exit(1);
}

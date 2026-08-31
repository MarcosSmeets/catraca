// i18n guard.
//
// Three checks, in the order they catch real mistakes:
//   1. No Portuguese text outside the catalog, except in files still listed in
//      the migration baseline. New hardcoded copy fails the build immediately.
//   2. The baseline stays honest: a file listed there that is already clean must
//      be removed, so the list only ever shrinks.
//   3. No English catalog value identical to its Portuguese source — the usual
//      shape of a translation forgotten mid copy-paste.
//
// Key parity between the two catalogs is enforced by TypeScript itself, via
// `Mirror<Messages>` in src/messages/index.ts; it is not repeated here.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
import { looksPortuguese, stripComments } from "./i18n-lint.mjs";

const SRC = path.resolve("src");
const CATALOG = path.join(SRC, "messages");
const BASELINE_FILE = path.resolve("scripts/i18n-baseline.json");
const WRITE_BASELINE = process.argv.includes("--write-baseline");

// Files that legitimately hold Portuguese that is not UI copy: route slugs used
// as identifiers, sport-name aliases matched against API values, seed fixtures.
const ALWAYS_ALLOWED = new Set([
  "src/lib/sports.ts",
  // Place and league names offered as filters: source data, never translated.
  "src/lib/public-discovery-filters.ts",
  // Generated mirror of the Go error registry; its keys are server messages.
  "src/lib/api-error-codes.ts",
  // The language picker names each language in its own language, by design.
  "src/components/i18n/LocaleSwitcher.tsx",
]);

// Values allowed to read the same in both locales: proper nouns, formats and
// loanwords that are genuinely identical, not forgotten translations.
const IDENTICAL_OK = new Set([
  "Catraca", "Futsal", "PIX", "QR", "CPF", "CNPJ", "E-mail", "Email", "—", "Status",
  "Total", "Subtotal", "Arena", "Blog", "FAQ", "— Catraca", "A12",
  // Proper nouns, sample data and international abbreviations.
  "Checkout", "São Paulo", "Rafael Souza", "RAFAEL SOUZA", "CVV", "PIX", "WhatsApp",
  // Place, person, club and league names, plus loanwords English also uses.
  "Franca × São Paulo", "× São Paulo", "Marcos.", "Série C/D", "LNF / Futsal",
  "+ Liga Ouro / Dev", "Dashboard", "Leads", "Manifesto", "Upgrade",
  // Format strings and version markers that carry no language.
  "← Home", "4 min", "v0.1 · pre-launch", "Premium", "Total:",
  // Contact addresses are the same wherever you read them.
  "suporte@catraca.com.br", "privacidade@catraca.com.br", "dpo@catraca.com.br",
]);

// Values that are identical by nature rather than by oversight: prices are
// always quoted in Brazilian reais, and bare punctuation carries no language.
const IDENTICAL_OK_PATTERNS = [/^R\$\s*[\d.,]+$/, /^[^\p{L}]+$/u];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(absolute);
      return /\.(tsx?|mjs)$/.test(entry.name) ? [absolute] : [];
    })
  );
  return nested.flat();
}

const rel = (absolute) => path.relative(process.cwd(), absolute).replaceAll("\\", "/");

/**
 * Pulls every string a person could read out of a source file.
 *
 * Uses the TypeScript parser rather than regular expressions: quote pairing in
 * TSX defeats a regex lexer — one stray quote inside JSX text shifts every
 * subsequent pair, so half the literals in a file get read as the gaps between
 * them and silently pass the scan.
 */
function extractUserFacingStrings(source, fileName) {
  const sourceFile = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];

  const visit = (node) => {
    if (ts.isJsxText(node)) {
      found.push(node.text);
    } else if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      // Import specifiers are module paths, never copy.
      const isModulePath =
        node.parent &&
        (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent));
      if (!isModulePath) found.push(node.text);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return found;
}

/** Reads a catalog namespace file. These are pure data, so evaluating is safe. */
async function loadNamespace(file) {
  const source = stripComments(await readFile(file, "utf8"));
  const start = source.indexOf("{", source.indexOf("="));
  const end = source.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error(`cannot parse catalog file ${rel(file)}`);
  return new Function(`return ${source.slice(start, end + 1)}`)();
}

function flatten(value, prefix = "") {
  if (typeof value === "string") return [[prefix, value]];
  if (Array.isArray(value)) return value.flatMap((item, index) => flatten(item, `${prefix}[${index}]`));
  return Object.entries(value).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key)
  );
}

const problems = [];

// ---- Check 1 & 2: Portuguese outside the catalog -----------------------------
const files = (await walk(SRC)).filter((file) => !file.startsWith(CATALOG));
const baseline = new Set(JSON.parse(await readFile(BASELINE_FILE, "utf8").catch(() => "[]")));
const dirty = new Set();
const hits = new Map();

for (const file of files) {
  const name = rel(file);
  if (ALWAYS_ALLOWED.has(name)) continue;
  const matches = extractUserFacingStrings(await readFile(file, "utf8"), name).filter(looksPortuguese);
  if (matches.length > 0) {
    dirty.add(name);
    hits.set(name, [...new Set(matches.map((s) => s.trim()))]);
  }
}

if (WRITE_BASELINE) {
  const { writeFile } = await import("node:fs/promises");
  await writeFile(BASELINE_FILE, `${JSON.stringify([...dirty].sort(), null, 2)}\n`);
  console.log(`baseline written: ${dirty.size} files still holding Portuguese UI text`);
  process.exit(0);
}

for (const name of dirty) {
  if (!baseline.has(name)) {
    const sample = hits.get(name).slice(0, 4).map((s) => `      ${JSON.stringify(s)}`).join("\n");
    problems.push(`hardcoded Portuguese in ${name} (not in baseline):\n${sample}`);
  }
}
for (const name of baseline) {
  if (!dirty.has(name)) {
    problems.push(`${name} is clean — remove it from scripts/i18n-baseline.json so the baseline keeps shrinking`);
  }
}

// ---- Check 3: English values identical to Portuguese -------------------------
const namespaceFiles = (await readdir(path.join(CATALOG, "pt-BR"))).filter((f) => f.endsWith(".ts"));
for (const namespace of namespaceFiles) {
  const pt = flatten(await loadNamespace(path.join(CATALOG, "pt-BR", namespace)));
  const en = new Map(flatten(await loadNamespace(path.join(CATALOG, "en", namespace))));
  for (const [key, value] of pt) {
    const trimmed = value.trim();
    // Placeholders carry no language, so a string that is only punctuation plus
    // `{tokens}` is identical by construction, not by oversight.
    const withoutPlaceholders = trimmed.replace(/{\w+}/g, "");
    const excused =
      IDENTICAL_OK.has(trimmed) ||
      IDENTICAL_OK_PATTERNS.some((re) => re.test(trimmed) || re.test(withoutPlaceholders));
    if (en.get(key) === value && !excused) {
      problems.push(`untranslated: ${namespace.replace(".ts", "")}.${key} is identical in both locales (${JSON.stringify(value)})`);
    }
  }
}

// ---- Check 4: every backend error code has a translation ---------------------
// The Go registry is the source of truth for which codes exist. A code with no
// entry here would surface as a raw English message from the API.
const CODES_GO = path.resolve("..", "backend", "internal", "domain", "errcode", "codes.go");
const GENERIC_CODES = ["BAD_REQUEST", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "INTERNAL"];
// Frontend-only codes: conditions the client detects without ever reaching the API.
const CLIENT_ONLY_CODES = ["NETWORK"];

const goSource = await readFile(CODES_GO, "utf8").catch(() => null);
if (goSource === null) {
  problems.push(`cannot read ${rel(CODES_GO)} — the backend error registry is the source of truth for error translations`);
} else {
  const declared = new Set([
    ...[...goSource.matchAll(/^\t\S+\s+Code = "([A-Z0-9_]+)"$/gm)].map((m) => m[1]),
    ...GENERIC_CODES,
  ]);
  const translated = new Set(Object.keys(await loadNamespace(path.join(CATALOG, "pt-BR", "errors.ts"))));
  for (const code of declared) {
    if (!translated.has(code)) problems.push(`error code ${code} has no translation in src/messages/*/errors.ts`);
  }
  for (const code of translated) {
    if (!declared.has(code) && !CLIENT_ONLY_CODES.includes(code)) {
      problems.push(`error code ${code} is translated but no longer exists in the backend registry — remove it`);
    }
  }
}

// ---- Report ------------------------------------------------------------------
const remaining = [...dirty].length;
if (problems.length > 0) {
  console.error(`i18n validation failed (${problems.length} problems):\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`i18n ok — ${remaining} file(s) left in the migration baseline`);

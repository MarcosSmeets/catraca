// Drops every file from the migration baseline that no longer holds Portuguese
// UI text. Run after finishing a batch of screens:
//   node scripts/i18n-baseline-prune.mjs
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const BASELINE = "scripts/i18n-baseline.json";
const before = JSON.parse(await readFile(BASELINE, "utf8"));

// The validator's own scan is the source of truth; --write-baseline recomputes it.
execFileSync(process.execPath, ["scripts/validate-i18n.mjs", "--write-baseline"], { stdio: "pipe" });

const after = JSON.parse(await readFile(BASELINE, "utf8"));
const cleaned = before.filter((f) => !after.includes(f));
const added = after.filter((f) => !before.includes(f));

if (added.length > 0) {
  // A file that newly holds Portuguese is a regression, not progress: put the
  // baseline back and let the validator report it.
  await writeFile(BASELINE, `${JSON.stringify(before, null, 2)}\n`);
  console.error(`refusing to widen the baseline — new Portuguese in:\n${added.map((f) => `  - ${f}`).join("\n")}`);
  process.exit(1);
}

console.log(`baseline ${before.length} -> ${after.length}`);
for (const file of cleaned) console.log(`  cleaned: ${file}`);

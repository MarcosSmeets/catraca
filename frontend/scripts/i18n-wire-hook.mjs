// Adds `useTranslations()` wherever a file now references `m` (or `locale`)
// without having them in scope.
//
//   node scripts/i18n-wire-hook.mjs <file...>
//
// For each React component function whose body uses `m.` / `locale` and has no
// binding for it, the hook call is inserted as the first statement, and the
// import is added if missing. Components are detected by returning JSX, so
// plain helpers are left alone — those need the value passed in instead.
import { readFile, writeFile } from "node:fs/promises";
import ts from "typescript";

const IMPORT_LINE = 'import { useTranslations } from "@/components/i18n/LocaleProvider";';

function bodyUses(node, names) {
  let found = new Set();
  const visit = (n) => {
    if (ts.isIdentifier(n) && names.includes(n.text)) {
      // `m` in `x.m` or `{ m: ... }` is a property, not a reference.
      const isProperty =
        (ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) ||
        (ts.isPropertyAssignment(n.parent) && n.parent.name === n) ||
        (ts.isBindingElement(n.parent) && n.parent.propertyName === n);
      if (!isProperty) found.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return found;
}

function declaresLocally(fn, names) {
  const declared = new Set();
  const visit = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isObjectBindingPattern(n.name)) {
      for (const el of n.name.elements) {
        if (ts.isIdentifier(el.name)) declared.add(el.name.text);
      }
    } else if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) {
      declared.add(n.name.text);
    } else if (ts.isParameter(n) && ts.isIdentifier(n.name)) {
      declared.add(n.name.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(fn);
  return names.filter((name) => declared.has(name));
}

/**
 * A React component for our purposes: it renders JSX, or it calls hooks (some
 * components render nothing and exist only for their effects).
 */
function isComponent(fn) {
  let match = false;
  const visit = (n) => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n)) match = true;
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      /^use[A-Z]/.test(n.expression.text)
    ) {
      match = true;
    }
    ts.forEachChild(n, visit);
  };
  visit(fn);
  return match;
}

for (const file of process.argv.slice(2)) {
  const source = await readFile(file, "utf8");
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const inserts = [];

  // A function passed straight to a call — `items.map(n => ...)` — is a render
  // callback, not a component: hooks may not be called there.
  const isRenderCallback = (node) =>
    node.parent && ts.isCallExpression(node.parent) && node.parent.arguments.includes(node);

  const visit = (node) => {
    const isFn =
      ts.isFunctionDeclaration(node) ||
      (ts.isArrowFunction(node) && node.body && ts.isBlock(node.body)) ||
      ts.isFunctionExpression(node);
    if (isFn && node.body && ts.isBlock(node.body) && isComponent(node) && !isRenderCallback(node)) {
      const used = [...bodyUses(node.body, ["m", "locale"])];
      const alreadyBound = declaresLocally(node, used);
      const needed = used.filter((name) => !alreadyBound.includes(name));
      if (needed.length > 0) {
        const destructure = needed.includes("locale") && needed.includes("m")
          ? "{ locale, m }"
          : needed.includes("locale")
            ? "{ locale }"
            : "{ m }";
        inserts.push({
          pos: node.body.getStart() + 1,
          text: `\n  const ${destructure} = useTranslations();`,
        });
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  if (inserts.length === 0) {
    console.log(`${file}: nothing to wire`);
    continue;
  }

  let out = source;
  for (const insert of inserts.sort((a, b) => b.pos - a.pos)) {
    out = out.slice(0, insert.pos) + insert.text + out.slice(insert.pos);
  }
  if (!out.includes(IMPORT_LINE)) {
    const firstImport = out.indexOf("import ");
    out = out.slice(0, firstImport) + IMPORT_LINE + "\n" + out.slice(firstImport);
  }
  await writeFile(file, out);
  console.log(`${file}: wired ${inserts.length} component(s)`);
}

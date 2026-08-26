// Renders the public routes with the English cookie set and fails if any
// Portuguese copy reaches the page. Complements the static guard: this one
// catches strings that only appear at runtime.
//
// Needs a dev server:  npm run dev -- --port 3001
//   node scripts/validate-i18n-routes.mjs
import { PT_DIACRITICS, looksPortuguese } from "./i18n-lint.mjs";
const ROUTES = ["/", "/revenda", "/search", "/ajuda", "/ajuda/como-comprar", "/sobre", "/termos", "/privacidade", "/roadmap", "/institucional", "/para-organizadores", "/packages", "/calendario", "/login", "/cadastro", "/esqueci-senha", "/admin/login", "/favoritos", "/notificacoes"];
// Place, club and league names are source data; they read the same everywhere.
const PROPER = /(São Paulo|Franca|Pedrocão|Série|Superliga|Catraca|Marcos|Sympla|TicketSports|Asaas|LNF|NBB|LBB|LBF|Liga Ouro|Liga Nacional|Brasileirão|CBF|CBB|CBV|Flamengo|Palmeiras|Rio de Janeiro|Belo Horizonte|Curitiba|Fortaleza)/;
const base = process.env.I18N_ROUTES_BASE_URL || "http://127.0.0.1:3001";
let bad = 0;
for (const route of ROUTES) {
  const res = await fetch(base + route, { headers: { Cookie: "catraca_locale=en" } });
  const html = await res.text();
  const text = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, "\n").replace(/&[a-z]+;/g, " ");
  const hits = [...new Set(
    text.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => {
      if (s.length < 3 || s.length > 300) return false;
      if (PROPER.test(s)) return false;
      if (/@/.test(s)) return false; // email addresses carry no language
      // Long strings are sentences: only Portuguese spelling proves the language.
      // Short strings are labels, where the keyword heuristic is reliable.
      return s.length > 45 ? PT_DIACRITICS.test(s) : looksPortuguese(s);
    })
  )];
  if (hits.length) { bad++; console.log(`\n${route} (${res.status}) — ${hits.length}:`); for (const h of hits.slice(0, 8)) console.log("   " + JSON.stringify(h)); }
  else console.log(`${route} (${res.status}) — clean`);
}
console.log(bad === 0 ? "\nEvery route renders English-only." : `\n${bad} route(s) still show Portuguese.`);

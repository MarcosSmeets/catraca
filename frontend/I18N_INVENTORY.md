# Internationalization inventory

The product ships in Brazilian Portuguese and English. `pt-BR` is the source of
truth for every string; English is a full mirror.

## How it works

- **Detection.** `detectLocale` in `src/lib/i18n.ts`: a persisted `catraca_locale`
  cookie always wins, then country (`BR` → pt-BR), then `Accept-Language`.
- **Catalog.** `src/messages/{pt-BR,en}/*.ts`, one module per namespace, assembled
  in `src/messages/index.ts`. English is typed as `Mirror<typeof ptBR>`, so a
  missing or stray key is a compile error, not a blank label in production.
- **Client components** read `const { locale, m } = useTranslations()`.
- **Server components and `generateMetadata`** call `await getTranslations()` from
  `src/lib/i18n-server.ts`.
- **Interpolation.** `t(template, params)` fills `{placeholders}`;
  `plural(forms, count)` picks `one` / `other`.
- **Dates, times, numbers and money** go through `formatDateLocale`,
  `formatDateOnlyLocale`, `formatTimeLocale`, `formatNumberLocale` and
  `formatCurrencyLocale`. No `Intl` call hardcodes a locale.

## Namespaces

`common` · `nav` · `sports` · `meta` · `errors` · `discovery` · `event` ·
`tickets` · `checkout` · `resale` · `auth` · `account` · `organizers` · `home` ·
`content` · `roadmap` · `institutional` · `admin` · `ui`

## API errors

The Go backend returns a stable `code` alongside the English `error` message
(`backend/internal/domain/errcode/`). `resolveApiError` in `src/lib/api-error.ts`
translates the code; it never shows the server's English text. For responses
produced before the coded backend is deployed, `src/lib/api-error-codes.ts` — a
generated mirror of the Go registry — maps the message to the same code.
Regenerate it with `node scripts/sync-error-codes.mjs` after changing `codes.go`.

## What is never translated

Event, team, league, venue, city and organization names are source data and
render verbatim in both languages. Help-article slugs stay in Portuguese because
they are URL identifiers.

## Legal note

`/termos` and `/privacidade` carry a courtesy English translation. The Portuguese
version prevails (`content.legalPrevailing`), and the English text has not had a
legal review.

## Guards

| Command | Checks |
|---|---|
| `npx tsc --noEmit` | Every key exists in both catalogs |
| `npm run test:i18n` | No hardcoded Portuguese in `src/`; no English value identical to its Portuguese source; every backend error code has a translation |
| `node scripts/validate-i18n-routes.mjs` | Public routes render English-only (needs a dev server on :3001) |

`scripts/i18n-baseline.json` is empty and must stay that way: it exists so the
guard can distinguish a known-unmigrated file from a regression.

### Migration aids

`scripts/i18n-extract.mjs` lists the Portuguese left in a file,
`scripts/i18n-codemod.mjs` rewrites strings to catalog references via the AST,
`scripts/i18n-wire-hook.mjs` adds `useTranslations()` where a file needs it, and
`scripts/i18n-baseline-prune.mjs` shrinks the baseline and refuses to widen it.

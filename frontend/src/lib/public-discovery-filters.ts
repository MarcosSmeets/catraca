import type { SportType } from "@/lib/mock-data";
import { sportLabelLocale, type Locale, type Messages } from "@/lib/i18n";

export type PublicSportFilterOption = { value: SportType | ""; label: string };

/**
 * Sports offered in the public filters before the catalog loads, and the order
 * they appear in. Slugs only: the readable name comes from the message catalog,
 * so the list never has to be duplicated per language.
 *
 * The live catalog from `GET /catalog/sports` supersedes this — see
 * `buildSportFilters` — so an organizer adding a sport does not need a release.
 */
export const PUBLIC_SPORT_SLUGS = [
  "futebol",
  "basquete",
  "volei",
  "futsal",
  "tenis",
  "natacao",
  "corrida-de-rua",
  "automobilismo",
] as const;

/**
 * Builds the sport filter options for a locale.
 *
 * `catalog` is the live list from the API. When present it drives the options,
 * so newly published sports appear without a frontend change; a catalog entry
 * the message catalog does not know keeps its own label rather than rendering
 * as a raw slug.
 */
export function buildSportFilters(
  m: Messages,
  locale: Locale,
  catalog?: ReadonlyArray<{ slug: string; label: string }>
): PublicSportFilterOption[] {
  const source =
    catalog && catalog.length > 0
      ? catalog.map((sport) => ({ slug: sport.slug, fallback: sport.label }))
      : PUBLIC_SPORT_SLUGS.map((slug) => ({ slug, fallback: undefined }));

  return [
    { value: "", label: m.sports.allSports },
    ...source.map(({ slug, fallback }) => ({
      value: slug as SportType,
      label: sportLabelLocale(slug, locale, fallback),
    })),
  ];
}

/**
 * Cities offered in the public event search. Place names are source data and
 * render verbatim in every locale; the empty entry is the "all cities" option.
 */
export const PUBLIC_CITY_FILTERS = [
  "",
  "São Paulo",
  "Rio de Janeiro",
  "Belo Horizonte",
  "Curitiba",
  "Fortaleza",
] as const;

/** League filters shown in the public event search. League names are source data. */
export const PUBLIC_LEAGUE_FILTERS = [
  "",
  "Série B",
  "Série C",
  "Série D",
  "LBB",
  "Superliga B",
  "Liga Nacional de Futsal",
] as const;

export type PublicLeagueFilterValue = (typeof PUBLIC_LEAGUE_FILTERS)[number];

/** Non-empty league labels from `PUBLIC_LEAGUE_FILTERS` (for marketing / highlights). */
export const PUBLIC_LEAGUE_HIGHLIGHTS = PUBLIC_LEAGUE_FILTERS.filter(
  (l): l is Exclude<PublicLeagueFilterValue, ""> => l !== ""
);

/**
 * Phrase fragment for marketing copy listing the highlighted leagues. League
 * names themselves are source data and stay verbatim; only the connectives are
 * translated.
 */
export function formatMarketingNonFootballLeaguesSpan(m: Messages): string {
  if (PUBLIC_LEAGUE_HIGHLIGHTS.length === 0) return "";
  if (PUBLIC_LEAGUE_HIGHLIGHTS.length === 1) {
    return `${m.discovery.leagueListPrefixSingle} ${PUBLIC_LEAGUE_HIGHLIGHTS[0]}`;
  }
  const allButLast = PUBLIC_LEAGUE_HIGHLIGHTS.slice(0, -1);
  const last = PUBLIC_LEAGUE_HIGHLIGHTS[PUBLIC_LEAGUE_HIGHLIGHTS.length - 1];
  return `${m.discovery.leagueListPrefix} ${allButLast.join(", ")} ${m.discovery.leagueListAnd} ${last}`;
}

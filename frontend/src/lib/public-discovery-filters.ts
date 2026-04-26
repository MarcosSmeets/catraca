import type { SportType } from "@/lib/mock-data";

export type PublicSportFilterOption = { value: SportType | ""; label: string };

// Static fallback used until the dynamic catalog loads. Values match the
// lowercase slugs returned by GET /catalog/sports.
export const PUBLIC_SPORT_FILTERS: PublicSportFilterOption[] = [
  { value: "", label: "Todos os esportes" },
  { value: "futebol", label: "Futebol" },
  { value: "basquete", label: "Basquete" },
  { value: "volei", label: "Vôlei" },
  { value: "futsal", label: "Futsal" },
  { value: "tenis", label: "Tênis" },
  { value: "natacao", label: "Natação" },
];

/** League filters shown in the public event search. */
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
 * Phrase fragment for marketing copy. Catraca's beta highlights smaller leagues,
 * so this builds a human-readable list ("de Série B, Série C e Liga Nacional…").
 */
export function formatMarketingNonFootballLeaguesSpan(): string {
  if (PUBLIC_LEAGUE_HIGHLIGHTS.length === 0) return "";
  if (PUBLIC_LEAGUE_HIGHLIGHTS.length === 1) return `do ${PUBLIC_LEAGUE_HIGHLIGHTS[0]}`;
  const allButLast = PUBLIC_LEAGUE_HIGHLIGHTS.slice(0, -1);
  const last = PUBLIC_LEAGUE_HIGHLIGHTS[PUBLIC_LEAGUE_HIGHLIGHTS.length - 1];
  return `de ${allButLast.join(", ")} e ${last}`;
}

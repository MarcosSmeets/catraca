import type { IconName } from "@/components/ui/Icon";

// Built-in sport keys with curated visuals. The catalog (DB) may add new
// sports — `getSportKey` falls back to the slug verbatim and the resolver
// returns a sensible default visual.
export type SportKey = string;

export interface SportMeta {
  label: string;
  color: string;
  soft: string;
  icon: IconName;
}

export const SPORTS: Record<string, SportMeta> = {
  futebol: {
    label: "Futebol",
    color: "var(--sport-futebol)",
    soft: "var(--sport-futebol-soft)",
    icon: "football",
  },
  basquete: {
    label: "Basquete",
    color: "var(--sport-basquete)",
    soft: "var(--sport-basquete-soft)",
    icon: "basketball",
  },
  volei: {
    label: "Vôlei",
    color: "var(--sport-volei)",
    soft: "var(--sport-volei-soft)",
    icon: "volleyball",
  },
  futsal: {
    label: "Futsal",
    color: "var(--sport-futsal)",
    soft: "var(--sport-futsal-soft)",
    icon: "futsal",
  },
  tenis: {
    label: "Tênis",
    color: "var(--sport-tenis, var(--brand-magenta))",
    soft: "var(--sport-tenis-soft, var(--bg-3))",
    icon: "tennis",
  },
  natacao: {
    label: "Natação",
    color: "var(--sport-natacao, var(--brand-magenta))",
    soft: "var(--sport-natacao-soft, var(--bg-3))",
    icon: "swim",
  },
};

const SPORT_ALIASES: Record<string, SportKey> = {
  futebol: "futebol",
  football: "futebol",
  soccer: "futebol",
  basquete: "basquete",
  basketball: "basquete",
  volei: "volei",
  "vôlei": "volei",
  volleyball: "volei",
  futsal: "futsal",
  tenis: "tenis",
  "tênis": "tenis",
  tennis: "tenis",
  natacao: "natacao",
  "natação": "natacao",
  swim: "natacao",
  swimming: "natacao",
};

// getSportKey normalizes incoming sport names. Returns a registered SportKey
// when one matches; otherwise returns the lowercased slug verbatim so dynamic
// catalog sports still render. Returns null only for empty/null input.
export function getSportKey(sport: string | null | undefined): SportKey | null {
  if (!sport) return null;
  const lc = sport.toLowerCase();
  return SPORT_ALIASES[lc] ?? lc;
}

const FALLBACK_META: SportMeta = {
  label: "Esporte",
  color: "var(--brand-magenta)",
  soft: "var(--bg-3)",
  icon: "spark",
};

export function getSportMeta(sport: string | null | undefined): SportMeta | null {
  const key = getSportKey(sport);
  if (!key) return null;
  return SPORTS[key] ?? { ...FALLBACK_META, label: prettifyLabel(key) };
}

function prettifyLabel(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1);
}

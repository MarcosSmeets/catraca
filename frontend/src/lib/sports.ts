import type { IconName } from "@/components/ui/Icon";

// Built-in sport keys with curated visuals. The catalog (DB) may add new
// sports — `getSportKey` falls back to the slug verbatim and the resolver
// returns a sensible default visual.
export type SportKey = string;

// Visual metadata only. The readable name comes from the message catalog via
// `sportLabelLocale`, so a sport is never labelled in one fixed language.
export interface SportMeta {
  color: string;
  soft: string;
  icon: IconName;
}

export const SPORTS: Record<string, SportMeta> = {
  futebol: {
    color: "var(--sport-futebol)",
    soft: "var(--sport-futebol-soft)",
    icon: "football",
  },
  basquete: {
    color: "var(--sport-basquete)",
    soft: "var(--sport-basquete-soft)",
    icon: "basketball",
  },
  volei: {
    color: "var(--sport-volei)",
    soft: "var(--sport-volei-soft)",
    icon: "volleyball",
  },
  futsal: {
    color: "var(--sport-futsal)",
    soft: "var(--sport-futsal-soft)",
    icon: "futsal",
  },
  tenis: {
    color: "var(--sport-tenis)",
    soft: "var(--sport-tenis-soft)",
    icon: "tennis",
  },
  natacao: {
    color: "var(--sport-natacao)",
    soft: "var(--sport-natacao-soft)",
    icon: "swim",
  },
  "corrida-de-rua": {
    color: "var(--sport-corrida-de-rua)",
    soft: "var(--sport-corrida-de-rua-soft)",
    icon: "running",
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
  "corrida-de-rua": "corrida-de-rua",
  "corrida de rua": "corrida-de-rua",
  corrida: "corrida-de-rua",
  running: "corrida-de-rua",
  "road-running": "corrida-de-rua",
};

// getSportKey normalizes incoming sport names. Returns a registered SportKey
// when one matches; otherwise returns the lowercased slug verbatim so dynamic
// catalog sports still render. Returns null only for empty/null input.
export function getSportKey(sport: string | null | undefined): SportKey | null {
  if (!sport) return null;
  const lc = sport.toLowerCase();
  return SPORT_ALIASES[lc] ?? lc;
}

// Visual fallback for a catalog sport with no curated palette or glyph. A new
// sport must degrade to a neutral look, never crash the page that renders it.
export const FALLBACK_SPORT_META: SportMeta = {
  color: "var(--brand-magenta)",
  soft: "var(--bg-3)",
  icon: "spark",
};

export function getSportMeta(sport: string | null | undefined): SportMeta | null {
  const key = getSportKey(sport);
  if (!key) return null;
  return SPORTS[key] ?? FALLBACK_SPORT_META;
}

// PitchKind picks which playing-surface SVG to render for a given sport.
// "generic" is the safe fallback for unknown sports — a neutral rectangle
// that still anchors the ring layout without misrepresenting the venue.
export type PitchKind =
  | "futebol"
  | "basquete"
  | "volei"
  | "futsal"
  | "tenis"
  | "natacao"
  | "generic";

export function getPitchKind(sport: string | null | undefined): PitchKind {
  const key = getSportKey(sport);
  switch (key) {
    case "futebol":
    case "basquete":
    case "volei":
    case "futsal":
    case "tenis":
    case "natacao":
      return key;
    default:
      return "generic";
  }
}

// Playing-surface label: see `pitchLabelLocale` in @/lib/i18n, which owns the
// translated strings. Kept here only as the sport -> surface mapping.

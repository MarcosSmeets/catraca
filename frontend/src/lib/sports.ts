import type { IconName } from "@/components/ui/Icon";

export type SportKey = "futebol" | "basquete" | "volei" | "futsal";

export interface SportMeta {
  label: string;
  color: string;
  soft: string;
  icon: IconName;
}

export const SPORTS: Record<SportKey, SportMeta> = {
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
};

export function getSportKey(sport: string | null | undefined): SportKey | null {
  if (!sport) return null;
  return SPORT_ALIASES[sport.toLowerCase()] ?? null;
}

export function getSportMeta(sport: string | null | undefined): SportMeta | null {
  const key = getSportKey(sport);
  return key ? SPORTS[key] : null;
}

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

export function getSportMeta(sport: string | null | undefined): SportMeta | null {
  if (!sport) return null;
  const key = sport.toLowerCase() as SportKey;
  return SPORTS[key] ?? null;
}

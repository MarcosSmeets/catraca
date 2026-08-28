import { messages, type Messages } from "@/messages";

export const LOCALES = ["pt-BR", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "catraca_locale";

export { messages, t, plural } from "@/messages";
export type { Messages } from "@/messages";

export function isLocale(value: unknown): value is Locale {
  return value === "pt-BR" || value === "en";
}

/**
 * Resolves the request locale. A persisted manual choice always wins; otherwise
 * Brazil gets pt-BR and everyone else English, falling back to Accept-Language.
 */
export function detectLocale(input: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.cookie)) return input.cookie;
  const country = input.country?.trim().toUpperCase();
  if (country) return country === "BR" ? "pt-BR" : "en";
  return input.acceptLanguage?.toLowerCase().split(",").some((part) => part.trim().startsWith("pt"))
    ? "pt-BR"
    : "en";
}

export interface Money {
  amountMinor: number;
  currency: string;
  minorUnit: 0 | 2 | 3;
}

export function formatMoneyLocale(money: Money, locale: Locale) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: money.currency }).format(
    money.amountMinor / 10 ** money.minorUnit
  );
}

export function formatCurrencyLocale(valueMinor: number, locale: Locale, currency = "BRL", minorUnit = 2) {
  return formatMoneyLocale({ amountMinor: valueMinor, currency, minorUnit: minorUnit as 0 | 2 | 3 }, locale);
}

export function formatDateLocale(value: string | Date, locale: Locale, timeZone = "America/Sao_Paulo") {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(value));
}

/** Time of day, e.g. "19:30" / "7:30 PM". */
export function formatTimeLocale(value: string | Date, locale: Locale, timeZone = "America/Sao_Paulo") {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(value));
}

/** Thousands separators follow the reader's locale, not the venue's country. */
export function formatNumberLocale(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale).format(value);
}

/** Long form with weekday, for event headers. */
export function formatDateLongLocale(value: string | Date, locale: Locale, timeZone = "America/Sao_Paulo") {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone,
  }).format(new Date(value));
}

export function formatDateOnlyLocale(value: string | Date, locale: Locale, timeZone = "America/Sao_Paulo") {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone }).format(
    new Date(value)
  );
}

type SportLabelKey = keyof Messages["sports"]["labels"];

/**
 * Translates a sport slug.
 *
 * The sport catalog lives in the database and may contain entries the UI has
 * never seen, so an unknown slug falls back to `fallback` when the caller has
 * the catalog's own label at hand, and to the slug itself otherwise. Catalog
 * labels are source data and are never translated.
 */
export function sportLabelLocale(slug: string, locale: Locale, fallback?: string): string {
  const key = slug.toLowerCase() as SportLabelKey;
  return messages[locale].sports.labels[key] ?? fallback ?? slug;
}

/** Playing-surface label for the seat map, by sport. */
export function pitchLabelLocale(pitchKind: string, locale: Locale): string {
  const pitch = messages[locale].sports.pitch;
  switch (pitchKind) {
    case "futebol":
      return pitch.futebol;
    case "natacao":
      return pitch.natacao;
    case "basquete":
    case "volei":
    case "futsal":
    case "tenis":
      return pitch.court;
    default:
      return pitch.generic;
  }
}

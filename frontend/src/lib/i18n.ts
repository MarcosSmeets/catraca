export const LOCALES = ["pt-BR", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "catraca_locale";

export function isLocale(value: unknown): value is Locale { return value === "pt-BR" || value === "en"; }
export function detectLocale(input: { cookie?: string | null; country?: string | null; acceptLanguage?: string | null }): Locale {
  if (isLocale(input.cookie)) return input.cookie;
  const country = input.country?.trim().toUpperCase();
  if (country) return country === "BR" ? "pt-BR" : "en";
  return input.acceptLanguage?.toLowerCase().split(",").some((part) => part.trim().startsWith("pt")) ? "pt-BR" : "en";
}

export const messages = {
  "pt-BR": { nav: { buy: "Comprar", resell: "Revender", organizations: "Para organizações", help: "Ajuda", tickets: "Ingressos", signIn: "Entrar", signUp: "Criar conta", signOut: "Sair", profile: "Perfil", cart: "Carrinho" }, common: { loading: "Carregando…", retry: "Tentar novamente", clear: "Limpar", filters: "Filtros" }, sports: { automobilismo: "Automobilismo", futebol: "Futebol", basquete: "Basquete", volei: "Vôlei", futsal: "Futsal", tenis: "Tênis", natacao: "Natação" } },
  en: { nav: { buy: "Buy", resell: "Resell", organizations: "For organizations", help: "Help", tickets: "Tickets", signIn: "Sign in", signUp: "Create account", signOut: "Sign out", profile: "Profile", cart: "Cart" }, common: { loading: "Loading…", retry: "Try again", clear: "Clear", filters: "Filters" }, sports: { automobilismo: "Motorsport", futebol: "Football", basquete: "Basketball", volei: "Volleyball", futsal: "Futsal", tenis: "Tennis", natacao: "Swimming" } },
} as const;
export type Messages = (typeof messages)["pt-BR"];
export function formatCurrencyLocale(valueCents: number, locale: Locale) { return new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" }).format(valueCents / 100); }
export function formatDateLocale(value: string | Date, locale: Locale) { return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)); }
export function sportLabelLocale(slug: string, locale: Locale) { return (messages[locale].sports as Record<string,string>)[slug.toLowerCase()] ?? slug; }

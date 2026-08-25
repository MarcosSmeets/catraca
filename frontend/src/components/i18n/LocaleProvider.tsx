"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, messages, type Locale } from "@/lib/i18n";

type LocaleContextValue = { locale: Locale; m: (typeof messages)[Locale]; setLocale: (locale: Locale) => void };
const LocaleContext = createContext<LocaleContextValue | null>(null);
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter();
  const value = useMemo(() => ({ locale, m: messages[locale], setLocale(next: Locale) { document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`; document.documentElement.lang = next; router.refresh(); } }), [locale, router]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
export function useTranslations() { const value = useContext(LocaleContext); if (!value) throw new Error("useTranslations must be used inside LocaleProvider"); return value; }

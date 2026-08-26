// Server-only: uses next/headers. Never import from a "use client" module.
import { cookies, headers } from "next/headers";
import { detectLocale, messages, LOCALE_COOKIE, type Locale, type Messages } from "@/lib/i18n";

/**
 * Resolves the locale for the current request. Client components read the same
 * value from `LocaleProvider`; server components and `generateMetadata` use this.
 */
export async function getRequestLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return detectLocale({
    cookie: cookieStore.get(LOCALE_COOKIE)?.value,
    country: headerStore.get("x-vercel-ip-country") ?? headerStore.get("cf-ipcountry"),
    acceptLanguage: headerStore.get("accept-language"),
  });
}

/** Server-side counterpart of `useTranslations()`. */
export async function getTranslations(): Promise<{ locale: Locale; m: Messages }> {
  const locale = await getRequestLocale();
  return { locale, m: messages[locale] };
}

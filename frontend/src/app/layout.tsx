import type { Metadata, Viewport } from "next";
import { Oswald, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { BottomNav } from "@/components/features/nav/BottomNav";
import { cookies, headers } from "next/headers";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { detectLocale } from "@/lib/i18n";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> { const locale = await getRequestLocale(); return { title: locale === "pt-BR" ? "Catraca — Ingressos Esportivos" : "Catraca — Sports Tickets", description: locale === "pt-BR" ? "Marketplace brasileiro de ingressos esportivos verificados." : "Brazilian marketplace for verified sports tickets.", manifest: "/manifest.json" }; }

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0a0a0b",
};

async function getRequestLocale() { const cookieStore=await cookies(), headerStore=await headers(); return detectLocale({ cookie: cookieStore.get("catraca_locale")?.value, country: headerStore.get("x-vercel-ip-country") ?? headerStore.get("cf-ipcountry"), acceptLanguage: headerStore.get("accept-language") }); }

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale(); return (
    <html
      lang={locale}
      className={`${oswald.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        {/*
          DIRECTION CONTRACT — Revezamento da Catraca
          THESIS: tornar visível e seguro o caminho completo do ingresso até o novo QR.
          OWN-WORLD: noite de estádio, preto quase absoluto, branco de refletores e magenta operacional.
          STORY: promessa → seleção → preço → anúncio verificado → novo QR → destinos para fãs e organizações.
          FIRST VIEWPORT: headline direta, duas ações e o trilho do produto começando imediatamente.
          FORM: linha magenta contínua, módulos escuros de produto, regras finas e valores tabulares.
        */}
        <LocaleProvider locale={locale}><Providers>{children}<BottomNav /></Providers></LocaleProvider>
      </body>
    </html>
  );
}

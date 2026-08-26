import type { Metadata, Viewport } from "next";
import { Oswald, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { BottomNav } from "@/components/features/nav/BottomNav";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { getRequestLocale, getTranslations } from "@/lib/i18n-server";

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

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getTranslations();
  return { title: m.meta.siteTitle, description: m.meta.siteDescription, manifest: "/manifest.json" };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0a0a0b",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();
  return (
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

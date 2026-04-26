import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catraca — Bilheteria decente pro esporte médio brasileiro",
  description:
    "Plataforma de bilheteria feita pra NBB, Superliga, Série C/D, estaduais e LNF — o esporte brasileiro que os grandes não atendem bem. Construída por um engenheiro, pronta pra rodar.",
  openGraph: {
    title: "Catraca — Bilheteria decente pro esporte médio brasileiro",
    description:
      "Fundador solo, plataforma construída, primeiros 3 pilotos gratuitos. Buscando clubes, federações e investidores pré-seed.",
    url: "https://catraca.io/institucional",
    siteName: "Catraca",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Catraca — Bilheteria decente pro esporte médio brasileiro",
    description:
      "Fundador solo, plataforma construída, primeiros 3 pilotos gratuitos. Buscando clubes, federações e investidores pré-seed.",
  },
};

export default function InstitucionalLayout({ children }: { children: React.ReactNode }) {
  return children;
}

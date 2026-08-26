import type { Metadata } from "next";
import { getTranslations } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getTranslations();
  return {
    title: m.content.institutionalTitle,
    description: m.content.institutionalDescription,
    openGraph: {
      title: m.content.institutionalTitle,
      description: m.content.institutionalSummary,
      url: "https://catraca.io/institucional",
      siteName: "Catraca",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: m.content.institutionalTitle,
      description: m.content.institutionalSummary,
    },
  };
}

export default function InstitucionalLayout({ children }: { children: React.ReactNode }) {
  return children;
}

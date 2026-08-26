"use client";

import Link from "next/link";
import Navbar from "@/components/features/Navbar";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { m } = useTranslations();
  return (
    <>
      <Navbar />
      <main style={{ minHeight: "100vh", background: "var(--bg-0)" }}>{children}</main>
      <footer
        style={{
          borderTop: "1px solid var(--line)",
          background: "var(--bg-0)",
          marginTop: "auto",
        }}
      >
        <div
          className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-6 sm:flex-row sm:px-8"
          style={{ padding: "32px 28px" }}
        >
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--fg-3)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            {t(m.common.copyright, { year: new Date().getFullYear() })}
          </p>
          <nav
            className="flex items-center gap-6"
            aria-label={m.common.legalLinks}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <Link href="/termos" style={{ color: "var(--fg-2)" }}>
              {m.common.terms}
            </Link>
            <Link href="/privacidade" style={{ color: "var(--fg-2)" }}>
              {m.common.privacy}
            </Link>
            <a href="mailto:suporte@catraca.com.br" style={{ color: "var(--fg-2)" }}>
              {m.common.support}
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}

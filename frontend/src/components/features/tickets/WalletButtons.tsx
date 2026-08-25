"use client";

import { useMemo } from "react";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { applePassUrl, googlePassUrl, detectPlatform } from "@/lib/wallet-pass-api";

export function WalletButtons({ ticketId }: { ticketId: string }) {
  const { locale } = useTranslations(); const en = locale === "en";
  const platform = useMemo(() => detectPlatform(), []);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <a
        href={applePassUrl(ticketId)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 18px",
          background: "#000",
          color: "#fff",
          borderRadius: 10,
          textDecoration: "none",
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          fontSize: 13,
          justifyContent: "center",
          order: platform === "apple" ? 0 : 1,
        }}
        download
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.05 12.04c.02 2.97 2.59 3.96 2.62 3.97-.02.07-.41 1.39-1.35 2.75-.81 1.17-1.64 2.33-2.96 2.35-1.3.03-1.71-.77-3.19-.77-1.48 0-1.94.74-3.17.8-1.27.05-2.24-1.26-3.05-2.43-1.67-2.4-2.94-6.79-1.23-9.75.85-1.47 2.37-2.4 4.02-2.42 1.25-.03 2.43.84 3.19.84.76 0 2.2-1.04 3.7-.89.63.03 2.4.25 3.54 1.92-.09.06-2.11 1.23-2.12 3.63ZM14.59 5.09c.7-.85 1.16-2.03 1.03-3.21-1 .04-2.21.66-2.93 1.51-.65.75-1.21 1.95-1.06 3.1 1.11.09 2.25-.56 2.96-1.4Z" />
        </svg>
        {en ? "Add to Apple Wallet" : "Adicionar à Apple Wallet"}
      </a>
      <a
        href={googlePassUrl(ticketId)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 18px",
          background: "#fff",
          color: "#202124",
          borderRadius: 10,
          textDecoration: "none",
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          fontSize: 13,
          justifyContent: "center",
          border: "1px solid #dadce0",
          order: platform === "google" ? 0 : 1,
        }}
        target="_blank"
        rel="noopener"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
          <path d="M22.5 12.25c0-.7-.06-1.38-.18-2.04H12v3.87h5.91c-.26 1.38-1.02 2.55-2.18 3.33v2.77h3.52c2.06-1.9 3.25-4.7 3.25-7.93Z" fill="#4285F4" />
          <path d="M12 22.5c2.93 0 5.39-.97 7.19-2.63l-3.52-2.73c-.97.65-2.22 1.04-3.67 1.04-2.82 0-5.2-1.9-6.05-4.46H2.33v2.8C4.12 20.03 7.79 22.5 12 22.5Z" fill="#34A853" />
          <path d="M5.95 13.72a6.3 6.3 0 0 1 0-3.94V6.98H2.33a10.5 10.5 0 0 0 0 9.54l3.62-2.8Z" fill="#FBBC05" />
          <path d="M12 6.16c1.6 0 3.03.55 4.16 1.63l3.12-3.12C17.38 2.96 14.92 2 12 2 7.79 2 4.12 4.47 2.33 7.98l3.62 2.8C6.8 8.06 9.18 6.16 12 6.16Z" fill="#EA4335" />
        </svg>
        {en ? "Add to Google Wallet" : "Adicionar ao Google Wallet"}
      </a>
    </div>
  );
}

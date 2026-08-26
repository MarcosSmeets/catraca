import { getTranslations } from "@/lib/i18n-server";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";

export default async function SobrePage() {
  const { m } = await getTranslations();
  return (
    <MainLayout>
      <div style={{ maxWidth: 840, margin: "0 auto", padding: "64px 24px 96px" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          {m.content.aboutEyebrow}
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(48px, 8vw, 96px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "12px 0 28px",
            lineHeight: 0.9,
          }}
        >
          O marketplace do<br />
          <span style={{ color: "var(--brand-magenta)" }}>{m.content.aboutTitleLine2}</span>
        </h1>
        <p style={{ fontSize: 17, color: "var(--fg-1)", lineHeight: 1.6, marginBottom: 20 }}>
          {m.content.aboutBody}
        </p>
        <p style={{ fontSize: 15, color: "var(--fg-2)", lineHeight: 1.6, marginBottom: 40 }}>
          {m.content.aboutFounded}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
            marginBottom: 40,
          }}
        >
          {[
            ["4 esportes", m.content.aboutSports],
            ["100% online", m.content.aboutFlow],
            [m.ui.meiaEntrada, m.content.aboutValidation],
            [m.ui.suporteHumano, m.ui.k24h7Dias],
          ].map(([title, sub]) => (
            <div
              key={title}
              style={{
                padding: 18,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
              <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4 }}>{sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/para-organizadores" className="btn btn-primary">
            {m.content.aboutSellCta}
          </Link>
          <Link href="/ajuda" className="btn btn-secondary">
            {m.ui.falarComSuporte}
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}

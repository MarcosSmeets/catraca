"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import type { Messages } from "@/lib/i18n";
import Link from "next/link";
import LogoMark from "@/components/brand/LogoMark";

const MAX = 1320;
const EMAIL = "marcossmeets@catraca.io";

type Status = "shipped" | "in_progress" | "planned";

type Milestone = {
  id: string;
  range: string;
  tag: string;
  title: string;
  intent: string;
  items: { status: Status; label: string; detail?: string }[];
};

function milestones(m: Messages): Milestone[] {
  return [
    {
      id: "agora",
      range: m.ui.agora,
      tag: m.roadmap.sprint0Label,
      title: m.roadmap.sprint0Title,
      intent:
        m.roadmap.sprint0Body,
      items: [
        { status: "shipped", label: m.roadmap.sprint0Item1, detail: m.roadmap.sprint0Item1Detail },
        { status: "shipped", label: m.roadmap.sprint0Item2, detail: m.roadmap.sprint0Item2Detail },
        { status: "shipped", label: m.roadmap.sprint0Item3, detail: m.roadmap.sprint0Item3Detail },
        { status: "shipped", label: m.roadmap.sprint0Item4, detail: "Asaas, login, /orders, webhook." },
        { status: "shipped", label: m.roadmap.sprint0Item5 },
        { status: "in_progress", label: m.roadmap.sprint0Item6 },
        { status: "in_progress", label: m.roadmap.sprint0Item7 },
      ],
    },
    {
      id: "30",
      range: "30 dias",
      tag: m.roadmap.phase30Label,
      title: m.roadmap.phase30Title,
      intent:
        m.roadmap.phase30Body,
      items: [
        { status: "planned", label: "Sentry no backend e no frontend" },
        { status: "planned", label: "Request ID propagado ponta a ponta nos logs" },
        { status: "planned", label: "/ready separado de /health (DB + Redis ping)" },
        { status: "planned", label: m.roadmap.phase30Item1, detail: "Dashboard simples em /admin/metrics." },
        { status: "planned", label: m.roadmap.phase30Item2 },
        { status: "planned", label: "Testes E2E (Playwright) cobrindo o golden path" },
        { status: "planned", label: m.roadmap.phase30Item3 },
      ],
    },
    {
      id: "60",
      range: "60 dias",
      tag: m.roadmap.phase60Label,
      title: m.roadmap.phase60Title,
      intent:
        m.roadmap.phase60Body,
      items: [
        { status: "planned", label: m.ui.onboardingSelfServiceDeOrganizador, detail: "KYC simples + subaccount Asaas." },
        { status: "planned", label: m.roadmap.phase60Item1, detail: m.ui.walletDoOrganizadorRecebeDireto },
        { status: "planned", label: m.ui.painelFinanceiroDoOrganizador, detail: m.roadmap.phase60Item1Detail },
        { status: "planned", label: m.roadmap.phase60Item2, detail: m.roadmap.phase60Item2Detail },
        { status: "planned", label: m.ui.k2faTotpPraAdminE },
        { status: "planned", label: "E-mails transacionais", detail: m.roadmap.phase60Item3Detail },
        { status: "planned", label: m.roadmap.phase60Item4 },
      ],
    },
    {
      id: "90",
      range: "90 dias",
      tag: m.ui.crescimento,
      title: m.roadmap.phase90Title,
      intent:
        m.roadmap.phase90Body,
      items: [
        { status: "planned", label: m.roadmap.phase90Item1, detail: m.roadmap.phase90Item1Detail },
        { status: "planned", label: m.roadmap.phase90Item2 },
        { status: "planned", label: "Web Push transacional", detail: m.roadmap.phase90Item3 },
        { status: "planned", label: m.roadmap.phase90Item4, detail: "Sitemap, OG, schema.org Event." },
        { status: "planned", label: m.roadmap.phase90Item5 },
        { status: "planned", label: m.roadmap.phase90Item6 },
        { status: "planned", label: m.roadmap.phase90Item7 },
      ],
    },
    {
      id: "ano",
      range: "1 ano",
      tag: m.ui.escala,
      title: m.roadmap.yearTitle,
      intent:
        m.roadmap.yearBody,
      items: [
        { status: "planned", label: "App mobile nativo (iOS + Android)", detail: m.roadmap.yearItem1Detail },
        { status: "planned", label: m.roadmap.yearItem2, detail: m.ui.incluiModalidadesMenoresQuePediram },
        { status: "planned", label: m.roadmap.yearItem3 },
        { status: "planned", label: m.roadmap.yearItem4, detail: m.roadmap.yearItem4Detail },
        { status: "planned", label: m.roadmap.yearItem5, detail: m.roadmap.yearItem5Detail },
        { status: "planned", label: m.roadmap.yearItem6, detail: m.roadmap.yearItem6Detail },
        { status: "planned", label: m.roadmap.yearItem7 },
      ],
    },
  ];
}

export default function RoadmapPage() {
  return (
    <div style={{ background: "oklch(0.08 0.008 300)", color: "var(--fg-0)", overflow: "hidden", minHeight: "100vh" }}>
      <Nav />
      <Hero />
      <Timeline />
      <Disclaimer />
      <CTA />
      <Footer />
    </div>
  );
}

/* ---------- NAV ---------- */
function Nav() {
  const { m } = useTranslations();
  const MILESTONES = milestones(m);
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "oklch(0.10 0.008 300 / 0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div
        style={{
          maxWidth: MAX,
          margin: "0 auto",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark size={28} />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Catraca
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "var(--brand-magenta)",
              letterSpacing: "0.16em",
              padding: "3px 6px",
              border: "1px solid var(--brand-magenta-border)",
              borderRadius: 4,
              textTransform: "uppercase",
            }}
          >
            roadmap
          </span>
        </Link>
        <nav
          className="nav-links"
          style={{ display: "flex", gap: 18, marginLeft: 20, fontSize: 13, color: "var(--fg-1)" }}
        >
          {MILESTONES.map((milestone) => (
            <a key={milestone.id} href={`#${milestone.id}`} style={{ color: "inherit" }}>
              {milestone.range}
            </a>
          ))}
        </nav>
        <div style={{ flex: 1 }} />
        <Link
          href="/institucional"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid var(--line-strong)",
            color: "var(--fg-0)",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          {m.ui.institucional}
        </Link>
      </div>
      <style>{`
        @media (max-width: 720px) { .nav-links { display: none !important; } }
      `}</style>
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "120px 24px 80px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 22 }}>
          Roadmap · vivo
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            fontSize: "clamp(64px, 9vw, 120px)",
            lineHeight: 0.88,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            margin: 0,
            maxWidth: 1100,
          }}
        >
          O que vem
          <br />
          pela frente.
        </h1>
        <p
          style={{
            marginTop: 28,
            fontSize: 18,
            lineHeight: 1.5,
            color: "var(--fg-1)",
            maxWidth: 720,
          }}
        >
          {m.roadmap.intro}
        </p>
        <div
          style={{
            marginTop: 40,
            display: "flex",
            gap: 18,
            flexWrap: "wrap",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            color: "var(--fg-2)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          <LegendDot color="var(--brand-magenta)" label={m.ui.entregue} />
          <LegendDot color="var(--warn)" label={m.ui.emAndamento} />
          <LegendDot color="var(--fg-2)" label={m.ui.planejado} />
        </div>
      </div>
    </section>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />
      {label}
    </span>
  );
}

/* ---------- TIMELINE ---------- */
function Timeline() {
  const { m } = useTranslations();
  const MILESTONES = milestones(m);
  return (
    <section style={{ padding: "40px 24px 120px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
        {MILESTONES.map((milestone, i) => (
          <MilestoneCard key={milestone.id} milestone={milestone} index={i} />
        ))}
      </div>
    </section>
  );
}

function MilestoneCard({ milestone, index }: { milestone: Milestone; index: number }) {
  return (
    <article
      id={milestone.id}
      style={{
        scrollMarginTop: 80,
        position: "relative",
        padding: "44px 40px",
        borderRadius: 20,
        background: "oklch(0.13 0.008 300)",
        border: "1px solid var(--line)",
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          right: 24,
          top: 16,
          fontFamily: "var(--font-display)",
          fontSize: "clamp(120px, 18vw, 220px)",
          color: "oklch(0.18 0.008 300)",
          letterSpacing: "-0.04em",
          lineHeight: 0.85,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index).padStart(2, "0")}
      </div>

      <div className="ms-grid" style={{ display: "grid", gridTemplateColumns: "minmax(260px, 360px) 1fr", gap: 56, position: "relative" }}>
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--brand-magenta)",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            {milestone.range} · {milestone.tag}
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 500,
              fontSize: "clamp(32px, 4vw, 44px)",
              lineHeight: 1.0,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              margin: 0,
              marginBottom: 18,
            }}
          >
            {milestone.title}
          </h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--fg-1)", margin: 0 }}>{milestone.intent}</p>
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {milestone.items.map((it, idx) => (
            <li
              key={idx}
              style={{
                display: "grid",
                gridTemplateColumns: "28px 1fr",
                gap: 14,
                alignItems: "start",
                padding: "14px 0",
                borderTop: idx === 0 ? "none" : "1px solid var(--line)",
              }}
            >
              <StatusGlyph status={it.status} />
              <div>
                <div
                  style={{
                    fontSize: 15,
                    color: it.status === "planned" ? "var(--fg-1)" : "var(--fg-0)",
                    lineHeight: 1.4,
                    textDecoration: it.status === "shipped" ? "none" : "none",
                  }}
                >
                  {it.label}
                </div>
                {it.detail && (
                  <div style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.5, marginTop: 4 }}>
                    {it.detail}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        @media (max-width: 880px) {
          .ms-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
        }
      `}</style>
    </article>
  );
}

function StatusGlyph({ status }: { status: Status }) {
  const map = {
    shipped: { color: "var(--brand-magenta)", char: "✓", border: "var(--brand-magenta-border)" },
    in_progress: { color: "var(--warn)", char: "◐", border: "oklch(0.78 0.16 80 / 0.4)" },
    planned: { color: "var(--fg-2)", char: "○", border: "var(--line-strong)" },
  } as const;
  const s = map[status];
  return (
    <span
      style={{
        width: 24,
        height: 24,
        borderRadius: 999,
        border: `1px solid ${s.border}`,
        color: s.color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 13,
        fontFamily: "var(--font-mono)",
        marginTop: 2,
      }}
    >
      {s.char}
    </span>
  );
}

/* ---------- DISCLAIMER ---------- */
function Disclaimer() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "0 24px 80px" }}>
      <div
        style={{
          maxWidth: MAX,
          margin: "0 auto",
          padding: "28px 32px",
          background: "oklch(0.11 0.008 300)",
          border: "1px dashed var(--line-strong)",
          borderRadius: 16,
          fontSize: 13.5,
          color: "var(--fg-1)",
          lineHeight: 1.6,
        }}
      >
        <strong style={{ color: "var(--fg-0)", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 11 }}>
          Como este roadmap funciona ·
        </strong>{" "}
        {m.roadmap.prioritization}
      </div>
    </section>
  );
}

/* ---------- CTA ---------- */
function CTA() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "80px 24px 120px" }}>
      <div
        style={{
          maxWidth: MAX,
          margin: "0 auto",
          padding: "64px 48px",
          borderRadius: 24,
          background: "linear-gradient(135deg, oklch(0.16 0.008 300), oklch(0.12 0.008 300))",
          border: "1px solid var(--line-strong)",
          textAlign: "center",
        }}
      >
        <div
          className="t-eyebrow"
          style={{ color: "var(--brand-magenta)", marginBottom: 18 }}
        >
          {m.ui.querInfluenciarORoadmap}
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            fontSize: "clamp(40px, 6vw, 64px)",
            lineHeight: 0.95,
            letterSpacing: "-0.01em",
            textTransform: "uppercase",
            margin: 0,
            marginBottom: 18,
          }}
        >
          {m.ui.dizOQueFalta}
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.5, color: "var(--fg-1)", margin: "0 auto 32px", maxWidth: 560 }}>
          {m.roadmap.contactInvite}
        </p>
        <a
          href={`mailto:${EMAIL}?subject=${encodeURIComponent("Catraca · feedback de roadmap")}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 28px",
            borderRadius: 999,
            background: "var(--brand-magenta)",
            color: "oklch(0.08 0.008 300)",
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          {EMAIL}
        </a>
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */
function Footer() {
  const { m } = useTranslations();
  return (
    <footer
      style={{
        padding: "32px 24px",
        borderTop: "1px solid var(--line)",
        background: "oklch(0.08 0.008 300)",
      }}
    >
      <div
        style={{
          maxWidth: MAX,
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 11,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          letterSpacing: "0.08em",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>{m.roadmap.footer}</div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <Link href="/" style={{ color: "inherit" }}>
            Home
          </Link>
          <Link href="/institucional" style={{ color: "inherit" }}>
            {m.ui.institucional}
          </Link>
          <span>roadmap · v0.1</span>
        </div>
      </div>
    </footer>
  );
}

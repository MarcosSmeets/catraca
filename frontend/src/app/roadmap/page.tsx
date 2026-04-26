"use client";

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

const MILESTONES: Milestone[] = [
  {
    id: "agora",
    range: "Agora",
    tag: "Sprint 0 · Pré-lançamento",
    title: "Beta pronto pra abrir.",
    intent:
      "Trabalhamos a base mínima pra liberar o beta público com tudo grátis. Posicionamento bem definido (ligas menores), pagamento blindado e operações reproduzíveis.",
    items: [
      { status: "shipped", label: "Catálogo enxuto pro beta", detail: "Futebol B/C/D, Basquete LBB+NBB, Vôlei Superliga B, Tênis ATP Challenger." },
      { status: "shipped", label: "Eventos de teste a R$ 0", detail: "Usuário real consegue rodar o fluxo inteiro sem custo." },
      { status: "shipped", label: "PIX com QR de 5 min e botão regenerar", detail: "Reserva do assento (10 min) sobrevive a um QR vencido." },
      { status: "shipped", label: "Idempotência e rate limit nas rotas críticas", detail: "Asaas, login, /orders, webhook." },
      { status: "shipped", label: "Endpoints /dev fechados em produção" },
      { status: "in_progress", label: "Configurar expiração do QR PIX no painel Asaas (5 min)" },
      { status: "in_progress", label: "Smoke test em staging com pagamento real de R$ 0,01" },
    ],
  },
  {
    id: "30",
    range: "30 dias",
    tag: "Estabilização",
    title: "Aguentar tráfego real.",
    intent:
      "Beta na rua, instrumentado. A meta é enxergar onde o usuário trava antes do reclame chegar pelo WhatsApp.",
    items: [
      { status: "planned", label: "Sentry no backend e no frontend" },
      { status: "planned", label: "Request ID propagado ponta a ponta nos logs" },
      { status: "planned", label: "/ready separado de /health (DB + Redis ping)" },
      { status: "planned", label: "Funil de conversão: view → seat → checkout → pago", detail: "Dashboard simples em /admin/metrics." },
      { status: "planned", label: "Audit log de ações do admin" },
      { status: "planned", label: "Testes E2E (Playwright) cobrindo o golden path" },
      { status: "planned", label: "Hardening do worker de expiração de assento" },
    ],
  },
  {
    id: "60",
    range: "60 dias",
    tag: "Monetização",
    title: "Sair do tudo-grátis.",
    intent:
      "Primeiros eventos pagos com organizadores reais. Catraca começa a faturar e o organizador começa a confiar — porque vê dinheiro caindo na conta dele, não na nossa.",
    items: [
      { status: "planned", label: "Onboarding self-service de organizador", detail: "KYC simples + subaccount Asaas." },
      { status: "planned", label: "Split de pagamento real", detail: "Wallet do organizador recebe direto." },
      { status: "planned", label: "Painel financeiro do organizador", detail: "Vendas, taxa, repasse, exportação CSV." },
      { status: "planned", label: "Reembolso self-service no admin", detail: "Janela configurável e auditada." },
      { status: "planned", label: "2FA (TOTP) pra admin e organizador" },
      { status: "planned", label: "E-mails transacionais", detail: "Confirmação de compra, lembrete D-1, ingresso em PDF." },
      { status: "planned", label: "Página pública 'seja organizador'" },
    ],
  },
  {
    id: "90",
    range: "90 dias",
    tag: "Crescimento",
    title: "Revenda + canais de aquisição.",
    intent:
      "Ativar o diferencial competitivo (mercado secundário) e abrir as torneiras de aquisição que não dependem de paid media.",
    items: [
      { status: "planned", label: "Revenda em produção", detail: "Marketplace secundário com taxa configurável." },
      { status: "planned", label: "Programa de afiliados / cupom de indicação" },
      { status: "planned", label: "Web Push transacional", detail: "Lembrete D-1 e confirmação de ingresso." },
      { status: "planned", label: "SEO técnico das páginas de evento", detail: "Sitemap, OG, schema.org Event." },
      { status: "planned", label: "Métricas de cohort por modalidade" },
      { status: "planned", label: "Lighthouse ≥ 90 nas páginas críticas" },
      { status: "planned", label: "Decisão go/no-go do app mobile" },
    ],
  },
  {
    id: "ano",
    range: "1 ano",
    tag: "Escala",
    title: "Catraca como infra do esporte brasileiro.",
    intent:
      "Tirar o foco da SP e virar a opção default pra clubes que hoje vendem ingresso por planilha de Excel ou Sympla. Crescer em modalidade, em geografia, e em quem confia na nossa API.",
    items: [
      { status: "planned", label: "App mobile nativo (iOS + Android)", detail: "Carteira de ingressos, validação offline, push." },
      { status: "planned", label: "Expansão nacional pra todas as modalidades", detail: "Inclui modalidades menores que pediram beta." },
      { status: "planned", label: "Programa de embaixadores em clubes" },
      { status: "planned", label: "API pública pra clubes, imprensa e parceiros", detail: "Bilheteria, feed de eventos, validação de ingresso." },
      { status: "planned", label: "Integração com calendários federativos", detail: "CBF, CBB, CBV — eventos sincronizados sem trabalho do clube." },
      { status: "planned", label: "Programa de fidelidade do torcedor", detail: "Histórico, ranking, benefícios em jogos seguintes." },
      { status: "planned", label: "Painel de pricing dinâmico opcional pro organizador" },
    ],
  },
];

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
          {MILESTONES.map((m) => (
            <a key={m.id} href={`#${m.id}`} style={{ color: "inherit" }}>
              {m.range}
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
          Institucional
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
          O Catraca é construído por uma pessoa só, então a gente prioriza no claro. Aqui está o que
          está em produção, o que vai entrar nos próximos 30, 60 e 90 dias, e onde queremos chegar
          em um ano. Datas são alvos, não promessas — atualizamos esta página quando algo muda.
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
          <LegendDot color="var(--brand-magenta)" label="✓ Entregue" />
          <LegendDot color="var(--warn)" label="◐ Em andamento" />
          <LegendDot color="var(--fg-2)" label="○ Planejado" />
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
  return (
    <section style={{ padding: "40px 24px 120px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
        {MILESTONES.map((m, i) => (
          <MilestoneCard key={m.id} m={m} index={i} />
        ))}
      </div>
    </section>
  );
}

function MilestoneCard({ m, index }: { m: Milestone; index: number }) {
  return (
    <article
      id={m.id}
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
            {m.range} · {m.tag}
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
            {m.title}
          </h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--fg-1)", margin: 0 }}>{m.intent}</p>
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {m.items.map((it, idx) => (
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
        priorização é dirigida por feedback dos primeiros clubes e por bug que doer. Se um item de
        90 dias virar urgente, ele sobe. Se um item de 30 dias deixar de fazer sentido, ele cai.
        Esta página reflete o estado atual — sem release notes inflados.
      </div>
    </section>
  );
}

/* ---------- CTA ---------- */
function CTA() {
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
          Quer influenciar o roadmap?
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
          Diz o que falta.
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.5, color: "var(--fg-1)", margin: "0 auto 32px", maxWidth: 560 }}>
          Se você é clube, organizador, torcedor ou investidor e tem um caso real que muda nossa
          ordem de prioridade — manda. Eu leio tudo.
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
        <div>© 2026 Catraca · São Paulo, BR</div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <Link href="/" style={{ color: "inherit" }}>
            Home
          </Link>
          <Link href="/institucional" style={{ color: "inherit" }}>
            Institucional
          </Link>
          <span>roadmap · v0.1</span>
        </div>
      </div>
    </footer>
  );
}

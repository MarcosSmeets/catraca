"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { Icon } from "@/components/ui/Icon";
import { useAddFavoriteTeam } from "@/lib/favorite-teams-api";
import { listPublicTeams, type CatalogTeam } from "@/lib/admin-api";
import { useAuthStore } from "@/store/auth";
import { getSportMeta } from "@/lib/sports";
import { sportLabelLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";

export default function ClubesPage() {
  return (
    <Suspense fallback={null}>
      <ClubesInner />
    </Suspense>
  );
}

function ClubesInner() {
  const { locale, m } = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const addFavoriteTeam = useAddFavoriteTeam();

  const sportSlugs = useMemo(() => {
    const raw = searchParams.get("sports") ?? "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) router.replace("/cadastro");
  }, [user, router]);

  useEffect(() => {
    if (user && sportSlugs.length === 0) router.replace("/");
  }, [user, sportSlugs.length, router]);

  const teamQueries = useQueries({
    queries: sportSlugs.map((slug) => ({
      queryKey: ["public-teams", slug],
      queryFn: () => listPublicTeams({ sport: slug }),
      staleTime: 60_000,
    })),
  });

  const isLoading = teamQueries.some((q) => q.isLoading);
  const teamsBySport = sportSlugs.map((slug, i) => ({
    slug,
    teams: (teamQueries[i].data ?? []).filter((t) => t.active),
  }));

  function toggle(teamId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(teamId)) next.delete(teamId);
      else next.add(teamId);
      return next;
    });
  }

  async function handleFinish() {
    setError(null);
    if (selected.size === 0) {
      router.push("/");
      return;
    }
    setSaving(true);
    try {
      const ids = Array.from(selected);
      const results = await Promise.allSettled(
        ids.map((id) => addFavoriteTeam.mutateAsync(id)),
      );
      const failed = results.filter((r) => r.status === "rejected").length;
      if (failed > 0 && failed === ids.length) {
        setError(m.auth.clubsSaveFailed);
        return;
      }
      router.push("/");
    } finally {
      setSaving(false);
    }
  }

  function skip() {
    router.push("/");
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingSignup />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Passo 3 de 3
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "10px 0 8px",
              lineHeight: 0.95,
            }}
          >
            {m.auth.clubsStepTitle}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 24px", lineHeight: 1.5 }}>
            {m.auth.clubsStepIntro}
          </p>

          <div style={{ display: "grid", gap: 24 }}>
            {isLoading && (
              <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>{m.auth.clubsLoading}</p>
            )}

            {!isLoading &&
              teamsBySport.map(({ slug, teams }) => {
                const meta = getSportMeta(slug);
                if (teams.length === 0) {
                  return (
                    <section key={slug}>
                      <SportHeader slug={slug} />
                      <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
                        {m.auth.clubsEmpty}
                      </p>
                    </section>
                  );
                }
                return (
                  <section key={slug}>
                    <SportHeader slug={slug} />
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                        gap: 8,
                      }}
                    >
                      {teams.map((t) => (
                        <TeamCard
                          key={t.id}
                          team={t}
                          active={selected.has(t.id)}
                          accent={meta?.color ?? "var(--brand-magenta)"}
                          soft={meta?.soft ?? "var(--bg-3)"}
                          onToggle={() => toggle(t.id)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}

            {error && (
              <p
                role="alert"
                style={{
                  fontSize: 13,
                  color: "var(--danger)",
                  background: "var(--danger-soft)",
                  border: "1px solid oklch(0.66 0.21 25 / 0.3)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  margin: 0,
                }}
              >
                {error}
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              onClick={handleFinish}
              disabled={saving}
            >
              {saving ? m.ui.salvando : "Concluir"}
              {!saving && <Icon.arrow size={16} />}
            </button>

            <button
              type="button"
              onClick={skip}
              className="btn btn-ghost"
              style={{ fontSize: 13, color: "var(--fg-2)" }}
            >
              {m.auth.skipForNow}
            </button>
          </div>
        </AuthFormInner>
      }
    />
  );
}

function SportHeader({ slug }: { slug: string }) {
  const { locale } = useTranslations();
  const meta = getSportMeta(slug);
  const SportIcon = meta ? Icon[meta.icon] ?? Icon.spark : Icon.spark;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
      <SportIcon size={16} style={{ color: meta?.color ?? "var(--fg-2)" }} />
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: meta?.color ?? "var(--fg-1)",
        }}
      >
        {sportLabelLocale(slug, locale)}
      </span>
    </div>
  );
}

function TeamCard({
  team,
  active,
  accent,
  soft,
  onToggle,
}: {
  team: CatalogTeam;
  active: boolean;
  accent: string;
  soft: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      style={{
        position: "relative",
        padding: "12px 10px",
        background: active ? soft : "var(--bg-1)",
        border: `1px solid ${active ? "transparent" : "var(--line)"}`,
        borderRadius: 10,
        cursor: "pointer",
        textAlign: "left",
        color: "inherit",
        display: "grid",
        gridTemplateColumns: "32px 1fr",
        gap: 10,
        alignItems: "center",
        transition: "background .15s, border-color .15s",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 6,
          background: "var(--bg-2)",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        {team.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={team.logoUrl}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <Icon.spark size={14} style={{ color: "var(--fg-2)" }} />
        )}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: active ? accent : "var(--fg-0)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {team.shortName ?? team.name}
        </div>
        {team.city && (
          <div
            style={{
              fontSize: 11,
              color: "var(--fg-2)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {team.city}
          </div>
        )}
      </div>
      {active && (
        <span
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: accent,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon.check size={9} stroke={3} style={{ color: "oklch(0.15 0 0)" }} />
        </span>
      )}
    </button>
  );
}

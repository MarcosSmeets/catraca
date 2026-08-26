"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useFavorites, useRemoveFavorite, type FavoriteEntityKind } from "@/lib/favorites-api";
import type { Messages } from "@/lib/i18n";

function kindLabels(m: Messages): Record<FavoriteEntityKind, string> {
  return {
    event: m.discovery.kindEvent,
    team: m.discovery.kindTeam,
    venue: m.discovery.kindVenue,
  };
}

export default function FavoritosPage() {
  const { m } = useTranslations();
  const KIND_LABEL = kindLabels(m);
  const { data: favorites = [], isLoading } = useFavorites();
  const remove = useRemoveFavorite();

  const grouped = favorites.reduce<Record<FavoriteEntityKind, typeof favorites>>(
    (acc, f) => {
      acc[f.entityKind] = [...(acc[f.entityKind] ?? []), f];
      return acc;
    },
    { event: [], team: [], venue: [] },
  );

  return (
    <MainLayout>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px 96px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "0 0 8px",
            lineHeight: 0.95,
          }}
        >
          {m.discovery.favoritesTitle}
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32 }}>
          {m.discovery.favoritesIntro}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : favorites.length === 0 ? (
          <div
            style={{
              padding: 48,
              textAlign: "center",
              background: "var(--bg-2)",
              border: "1px dashed var(--line)",
              borderRadius: 14,
              color: "var(--fg-2)",
            }}
          >
            {m.discovery.favoritesEmpty}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 32 }}>
            {(["event", "team", "venue"] as FavoriteEntityKind[]).map((k) =>
              grouped[k].length === 0 ? null : (
                <section key={k}>
                  <h2
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 20,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                      fontWeight: 500,
                      margin: "0 0 14px",
                    }}
                  >
                    {KIND_LABEL[k]}s
                  </h2>
                  <div style={{ display: "grid", gap: 10 }}>
                    {grouped[k].map((f) => (
                      <div
                        key={f.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          alignItems: "center",
                          padding: "14px 18px",
                          background: "var(--bg-2)",
                          border: "1px solid var(--line)",
                          borderRadius: 12,
                          gap: 12,
                        }}
                      >
                        <Link
                          href={
                            k === "event"
                              ? `/events/${f.entityId}`
                              : k === "venue"
                                ? `/arenas/${f.entityId}`
                                : `/clubes/${f.entityId}`
                          }
                          style={{
                            color: "var(--fg-0)",
                            textDecoration: "none",
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{f.label}</div>
                          {f.subtitle && (
                            <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
                              {f.subtitle}
                            </div>
                          )}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          aria-label={m.discovery.removeFavorite}
                          onClick={async () => {
                            try {
                              await remove.mutateAsync(f.id);
                              toast.success(m.discovery.favoriteRemoved);
                            } catch {
                              toast.error(m.discovery.favoriteRemoveFailed);
                            }
                          }}
                        >
                          <Icon.heart size={16} style={{ fill: "currentColor" }} stroke={0} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ),
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

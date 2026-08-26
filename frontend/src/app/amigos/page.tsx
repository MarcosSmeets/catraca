"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/features/MainLayout";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

interface Friend {
  id: string;
  name: string;
  avatarUrl?: string;
  city?: string;
  upcoming?: Array<{ eventId: string; homeTeam: string; awayTeam: string; startsAt: string }>;
}

function fetchFriends(): Promise<Friend[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Friend[]>("/me/friends", { accessToken: token });
}

export default function AmigosPage() {
  const { m } = useTranslations();
  const { data: friends = [], isLoading } = useQuery({
    queryKey: ["friends"],
    queryFn: fetchFriends,
  });

  return (
    <MainLayout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px 96px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 60px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "0 0 8px",
            lineHeight: 0.95,
          }}
        >
          Amigos
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          {m.account.friendsIntro}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : friends.length === 0 ? (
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
            {m.account.friendsEmpty}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
            {friends.map((f) => (
              <div
                key={f.id}
                style={{
                  padding: 16,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "var(--brand-magenta)",
                      color: "white",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 600,
                    }}
                  >
                    {f.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{f.name}</div>
                    {f.city && (
                      <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2 }}>{f.city}</div>
                    )}
                  </div>
                </div>
                {f.upcoming && f.upcoming.length > 0 && (
                  <div style={{ marginTop: 12, fontSize: 11, color: "var(--fg-2)" }}>
                    {m.account.nextLabel} <b style={{ color: "var(--fg-0)" }}>{f.upcoming[0].homeTeam} × {f.upcoming[0].awayTeam}</b>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

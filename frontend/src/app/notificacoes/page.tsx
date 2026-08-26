"use client";

import { formatDateLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

interface InboxItem {
  id: string;
  kind: "price_drop" | "sale_open" | "reminder" | "generic";
  title: string;
  body?: string;
  link?: string;
  readAt?: string;
  createdAt: string;
}

function listInbox(): Promise<InboxItem[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<InboxItem[]>("/me/notifications", { accessToken: token });
}

function markRead(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/me/notifications/${id}/read`, { method: "POST", accessToken: token });
}

export default function NotificacoesPage() {
  const { locale, m } = useTranslations();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["inbox"],
    queryFn: listInbox,
  });
  const qc = useQueryClient();
  const markReadMutation = useMutation({
    mutationFn: markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["inbox"] }),
  });

  return (
    <MainLayout>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px 96px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 56px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "0 0 8px",
            lineHeight: 0.95,
          }}
        >
          {m.ui.caixaDeEntrada}
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32 }}>
          {m.account.notificationsIntro}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : items.length === 0 ? (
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
            {m.account.notificationsEmpty}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {items.map((n) => {
              const unread = !n.readAt;
              const style: React.CSSProperties = {
                display: "grid",
                gridTemplateColumns: "8px 1fr",
                gap: 12,
                padding: "14px 18px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderLeft: unread
                  ? "3px solid var(--brand-magenta)"
                  : "1px solid var(--line)",
                borderRadius: 12,
                textDecoration: "none",
                color: "inherit",
              };
              const body = (
                <>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      marginTop: 6,
                      background: unread ? "var(--brand-magenta)" : "transparent",
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{n.title}</div>
                    {n.body && (
                      <div style={{ fontSize: 13, color: "var(--fg-1)", marginTop: 3 }}>{n.body}</div>
                    )}
                    <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 6 }}>
                      {formatDateLocale(n.createdAt, locale)}
                      {n.link && (
                        <>
                          {" · "}
                          <span style={{ color: "var(--brand-magenta)" }}>
                            {m.account.open} <Icon.arrow size={10} />
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </>
              );
              const handleClick = () => {
                if (unread) markReadMutation.mutate(n.id);
              };
              return n.link ? (
                <Link key={n.id} href={n.link} onClick={handleClick} style={style}>
                  {body}
                </Link>
              ) : (
                <div key={n.id} onClick={handleClick} style={style}>
                  {body}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

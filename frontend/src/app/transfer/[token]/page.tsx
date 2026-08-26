"use client";

import { formatDateLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useTransferByToken, useAcceptTransfer } from "@/lib/transfer-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

interface Props {
  params: Promise<{ token: string }>;
}

export default function TransferAcceptPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const { token } = React.use(params);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: transfer, isLoading, error } = useTransferByToken(token);
  const accept = useAcceptTransfer();
  const [accepted, setAccepted] = useState(false);

  async function handleAccept() {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/transfer/${token}`)}`);
      return;
    }
    try {
      await accept.mutateAsync(token);
      setAccepted(true);
      toast.success(m.tickets.transferReceived);
      setTimeout(() => router.push("/tickets"), 1200);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.tickets.transferAcceptFailed);
    }
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "48px 24px 96px" }}>
        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregandoConvite}</div>
        ) : error || !transfer ? (
          <div style={{ textAlign: "center", padding: 48 }}>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 32,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 500,
                margin: "0 0 12px",
              }}
            >
              {m.tickets.inviteInvalid}
            </h1>
            <p style={{ color: "var(--fg-2)" }}>
              {m.tickets.inviteInvalidBody}
            </p>
            <Link href="/" className="btn btn-primary" style={{ marginTop: 16 }}>
              {m.discovery.backHome}
            </Link>
          </div>
        ) : (
          <div
            style={{
              padding: 36,
              background: "linear-gradient(135deg, var(--brand-magenta-soft) 0%, var(--bg-1) 60%)",
              border: "1px solid var(--brand-magenta-border)",
              borderRadius: "var(--r-5)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "var(--brand-magenta)",
                margin: "0 auto 18px",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Icon.ticket size={32} style={{ color: "white" }} />
            </div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              {m.tickets.youReceivedTicket}
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 36,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 500,
                margin: "10px 0",
                lineHeight: 0.95,
              }}
            >
              {transfer.event?.homeTeam} × {transfer.event?.awayTeam}
            </h1>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 6px" }}>
              {m.ui.enviadoPor} <b style={{ color: "var(--fg-0)" }}>{transfer.senderName}</b>
            </p>
            {transfer.event && (
              <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "0 0 28px" }}>
                {transfer.event.venueName}, {transfer.event.venueCity}
                {" · "}
                {formatDateLocale(transfer.event.startsAt, locale)}
              </p>
            )}

            {transfer.status !== "pending" ? (
              <p style={{ color: "var(--fg-2)", fontSize: 13 }}>
                {m.tickets.inviteAlready}{" "}
                {transfer.status === "accepted" ? "aceito" : transfer.status === "cancelled" ? "cancelado" : "finalizado"}.
              </p>
            ) : accepted ? (
              <p style={{ color: "var(--success)", fontWeight: 600 }}>
                {m.tickets.ticketAcceptedRedirecting}
              </p>
            ) : (
              <button
                type="button"
                onClick={handleAccept}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={accept.isPending}
              >
                {accept.isPending ? m.ui.confirmando : user ? m.tickets.acceptTicket : m.tickets.signInToAccept}
                {!accept.isPending && <Icon.arrow size={16} />}
              </button>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

"use client";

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
      toast.success("Ingresso recebido!");
      setTimeout(() => router.push("/tickets"), 1200);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Não foi possível aceitar.");
    }
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "48px 24px 96px" }}>
        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>Carregando convite…</div>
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
              Convite inválido
            </h1>
            <p style={{ color: "var(--fg-2)" }}>
              Este link expirou, foi cancelado ou já foi utilizado.
            </p>
            <Link href="/" className="btn btn-primary" style={{ marginTop: 16 }}>
              Voltar ao início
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
              Você recebeu um ingresso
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
              Enviado por <b style={{ color: "var(--fg-0)" }}>{transfer.senderName}</b>
            </p>
            {transfer.event && (
              <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "0 0 28px" }}>
                {transfer.event.venueName}, {transfer.event.venueCity}
                {" · "}
                {new Date(transfer.event.startsAt).toLocaleString("pt-BR")}
              </p>
            )}

            {transfer.status !== "pending" ? (
              <p style={{ color: "var(--fg-2)", fontSize: 13 }}>
                Este convite já foi{" "}
                {transfer.status === "accepted" ? "aceito" : transfer.status === "cancelled" ? "cancelado" : "finalizado"}.
              </p>
            ) : accepted ? (
              <p style={{ color: "var(--success)", fontWeight: 600 }}>
                Ingresso aceito! Redirecionando…
              </p>
            ) : (
              <button
                type="button"
                onClick={handleAccept}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={accept.isPending}
              >
                {accept.isPending ? "Confirmando…" : user ? "Aceitar ingresso" : "Entrar para aceitar"}
                {!accept.isPending && <Icon.arrow size={16} />}
              </button>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

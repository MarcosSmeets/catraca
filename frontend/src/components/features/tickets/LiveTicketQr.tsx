"use client";

import { useEffect, useState } from "react";
import { TicketQr } from "./TicketQr";
import { PUBLIC_API_BASE_URL } from "@/lib/public-api-base";
import { useAuthStore } from "@/store/auth";

type Props = {
  ticketId: string;
  fallbackValue: string;
  size: number;
  className?: string;
};

/**
 * Streams a rotating signed QR payload from the backend (/me/tickets/:id/qr/live)
 * so a screenshot becomes useless after ~30s. Falls back to the static QR when
 * the stream is unreachable (offline, server error, signer not configured).
 */
export function LiveTicketQr({ ticketId, fallbackValue, size, className }: Props) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const [payload, setPayload] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  useEffect(() => {
    if (!accessToken || !ticketId) return;
    let cancelled = false;
    let es: EventSource | null = null;

    const url = new URL(`${PUBLIC_API_BASE_URL}/me/tickets/${ticketId}/qr/live`, window.location.origin);
    url.searchParams.set("access_token", accessToken);
    es = new EventSource(url.toString(), { withCredentials: true });

    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data?.type === "qr" && typeof data.payload === "string") {
          if (!cancelled) {
            setPayload(data.payload);
            setExpiresAt(data.expiresAt ? Date.parse(data.expiresAt) : null);
          }
        }
      } catch {
        // ignore
      }
    };

    es.onerror = () => {
      // Stay on whatever payload we have; fall back to static after first failure
      // if we never got one.
      es?.close();
    };

    return () => {
      cancelled = true;
      es?.close();
    };
  }, [ticketId, accessToken]);

  const value = payload ?? fallbackValue;
  const remaining = expiresAt ? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)) : null;

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <TicketQr value={value} size={size} />
      {remaining !== null && payload && (
        <span style={{ fontSize: 11, color: "rgba(0,0,0,0.5)", fontFamily: "var(--font-sans)" }}>
          Atualiza em {remaining}s
        </span>
      )}
    </div>
  );
}

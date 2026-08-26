"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { useCreateTransfer } from "@/lib/transfer-api";
import { ApiError } from "@/lib/api";

export function TransferModal({
  ticketId,
  open,
  onClose,
}: {
  ticketId: string;
  open: boolean;
  onClose: () => void;
}) {
  const { m } = useTranslations();
  const create = useCreateTransfer();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [linkResult, setLinkResult] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const t = await create.mutateAsync({
        ticketId,
        recipientEmail: mode === "email" ? email.trim() : undefined,
        recipientPhone: mode === "phone" ? phone.replace(/\D/g, "") : undefined,
        message: message.trim() || undefined,
      });
      const url =
        typeof window !== "undefined"
          ? `${window.location.origin}/transfer/${t.token}`
          : `/transfer/${t.token}`;
      setLinkResult(url);
      toast.success(m.ui.conviteEnviadoCompartilheOLink);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.tickets.transferFailed);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "oklch(0 0 0 / 0.6)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: 24,
        zIndex: 100,
      }}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        style={{
          background: "var(--bg-1)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-5)",
          padding: 28,
          width: "100%",
          maxWidth: 460,
          display: "grid",
          gap: 16,
        }}
      >
        <div>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            {m.tickets.transferTitle}
          </div>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "8px 0 4px",
              lineHeight: 1,
            }}
          >
            {m.tickets.sendToAFriend}
          </h3>
          <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
            {m.tickets.transferHintLong}
          </p>
        </div>

        {linkResult ? (
          <div style={{ display: "grid", gap: 12 }}>
            <div
              style={{
                padding: 14,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 10,
                wordBreak: "break-all",
                fontSize: 12,
                fontFamily: "var(--font-mono)",
              }}
            >
              {linkResult}
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  navigator.clipboard.writeText(linkResult).then(() => toast.success("Link copiado."));
                }}
              >
                {m.ui.copiarLink}
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                {m.common.close}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              role="tablist"
              style={{
                display: "flex",
                gap: 4,
                padding: 4,
                background: "var(--bg-2)",
                borderRadius: 999,
                border: "1px solid var(--line)",
              }}
            >
              {(["email", "phone"] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  role="tab"
                  aria-selected={mode === method}
                  onClick={() => setMode(method)}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: 999,
                    background: mode === method ? "var(--brand-magenta)" : "transparent",
                    color: mode === method ? "white" : "var(--fg-2)",
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {method === "email" ? m.auth.emailLabel : m.common.phone}
                </button>
              ))}
            </div>

            {mode === "email" ? (
              <div>
                <label className="field-label">E-mail do amigo</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="amigo@email.com"
                />
              </div>
            ) : (
              <div>
                <label className="field-label">{m.common.phone}</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
            )}

            <div>
              <label className="field-label">
                Mensagem{" "}
                <span
                  style={{
                    color: "var(--fg-3)",
                    fontWeight: 400,
                    textTransform: "none",
                    letterSpacing: 0,
                  }}
                >
                  {m.ui.opcional}
                </span>
              </label>
              <textarea
                className="input"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Vai comigo!"
                style={{ resize: "vertical", minHeight: 60 }}
              />
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                {m.common.cancel}
              </button>
              <button type="submit" className="btn btn-primary" disabled={create.isPending}>
                {create.isPending ? m.ui.enviando : m.tickets.sendInvite}
                {!create.isPending && <Icon.arrow size={14} />}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

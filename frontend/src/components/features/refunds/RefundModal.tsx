"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { useCreateRefund, type RefundReason } from "@/lib/refund-api";
import { ApiError } from "@/lib/api";

const REASONS: Array<{ value: RefundReason; label: string }> = [
  { value: "event_cancelled", label: "Evento cancelado" },
  { value: "event_postponed", label: "Evento adiado" },
  { value: "wrong_ticket", label: "Comprei o ingresso errado" },
  { value: "duplicate_purchase", label: "Comprei em duplicidade" },
  { value: "cannot_attend", label: "Não vou conseguir ir" },
  { value: "other", label: "Outro motivo" },
];

export function RefundModal({
  orderId,
  open,
  onClose,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
}) {
  const createRefund = useCreateRefund();
  const [reason, setReason] = useState<RefundReason>("cannot_attend");
  const [notes, setNotes] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createRefund.mutateAsync({
        orderId,
        reason,
        notes: notes.trim() || undefined,
      });
      toast.success("Solicitação enviada. Você receberá atualizações por e-mail.");
      onClose();
      setReason("cannot_attend");
      setNotes("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Falha ao enviar a solicitação.");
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
        display: "grid",
        placeItems: "center",
        padding: 24,
        zIndex: 100,
        backdropFilter: "blur(4px)",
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
          maxWidth: 480,
          display: "grid",
          gap: 16,
        }}
      >
        <div>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Reembolso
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
            Solicitar reembolso
          </h3>
          <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
            Análise em até 72h úteis. Se aprovado, o estorno aparece no cartão em até 10 dias.
          </p>
        </div>

        <div>
          <label className="field-label">Motivo</label>
          <select
            className="input"
            value={reason}
            onChange={(e) => setReason(e.target.value as RefundReason)}
          >
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Comentário (opcional)</label>
          <textarea
            className="input"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Nos ajude a entender o que aconteceu."
            style={{ resize: "vertical", minHeight: 80 }}
          />
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={createRefund.isPending}
          >
            {createRefund.isPending ? "Enviando…" : "Solicitar"}
            {!createRefund.isPending && <Icon.arrow size={14} />}
          </button>
        </div>
      </form>
    </div>
  );
}

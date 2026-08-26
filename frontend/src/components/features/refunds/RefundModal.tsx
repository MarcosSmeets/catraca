"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { useCreateRefund, type RefundReason } from "@/lib/refund-api";
import { ApiError } from "@/lib/api";
import type { Messages } from "@/lib/i18n";

function refundReasons(m: Messages): Array<{ value: RefundReason; label: string }> {
  return [
    { value: "event_cancelled", label: m.tickets.refundReasonCancelled },
    { value: "event_postponed", label: m.tickets.refundReasonPostponed },
    { value: "wrong_ticket", label: m.tickets.refundReasonWrongTicket },
    { value: "duplicate_purchase", label: m.tickets.refundReasonDuplicate },
    { value: "cannot_attend", label: m.tickets.refundReasonCannotAttend },
    { value: "other", label: m.tickets.refundReasonOther },
  ];
}

export function RefundModal({
  orderId,
  open,
  onClose,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
}) {
  const { m } = useTranslations();
  const REASONS = refundReasons(m);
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
      toast.success(m.tickets.refundSubmitted);
      onClose();
      setReason("cannot_attend");
      setNotes("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.tickets.refundSubmitFailed);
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
            {m.tickets.refundTitle}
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
            {m.tickets.refund}
          </h3>
          <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
            {m.tickets.refundHint}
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
          <label className="field-label">{m.tickets.refundComment}</label>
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
            {m.common.cancel}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={createRefund.isPending}
          >
            {createRefund.isPending ? m.ui.enviando : "Solicitar"}
            {!createRefund.isPending && <Icon.arrow size={14} />}
          </button>
        </div>
      </form>
    </div>
  );
}

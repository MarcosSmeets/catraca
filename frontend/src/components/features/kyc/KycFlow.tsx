"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

type Step = "intro" | "document" | "selfie" | "review" | "approved" | "rejected";

export function KycFlow({ onComplete }: { onComplete?: () => void }) {
  const { m } = useTranslations();
  const [step, setStep] = useState<Step>("intro");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!docFile || !selfieFile) {
      toast.error(m.account.kycSendBothFiles);
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("document", docFile);
      fd.append("selfie", selfieFile);
      const token = useAuthStore.getState().accessToken;
      await apiFetch<{ status: string }>("/me/kyc", {
        method: "POST",
        body: fd,
        accessToken: token,
        headers: {},
      });
      setStep("review");
      toast.success(m.account.kycSubmitted);
      onComplete?.();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.account.kycSubmitFailed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        padding: 24,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 14,
        display: "grid",
        gap: 16,
        maxWidth: 520,
      }}
    >
      <div>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          {m.account.kycTitle}
        </div>
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "6px 0 6px",
          }}
        >
          Anti-fraude · KYC
        </h3>
        <p style={{ fontSize: 13, color: "var(--fg-2)", margin: 0, lineHeight: 1.5 }}>
          {m.account.kycIntro}
        </p>
      </div>

      {step === "intro" && (
        <button type="button" className="btn btn-primary" onClick={() => setStep("document")}>
          <Icon.shield size={14} /> {m.account.kycStart}
        </button>
      )}

      {step === "document" && (
        <div style={{ display: "grid", gap: 10 }}>
          <label className="field-label">Documento (RG ou CNH)</label>
          <input
            type="file"
            accept="image/*,.pdf"
            className="input"
            onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={!docFile}
            onClick={() => setStep("selfie")}
          >
            {m.account.kycNext}
          </button>
        </div>
      )}

      {step === "selfie" && (
        <div style={{ display: "grid", gap: 10 }}>
          <label className="field-label">Selfie segurando o documento</label>
          <input
            type="file"
            accept="image/*"
            capture="user"
            className="input"
            onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep("document")}>
              {m.account.goBack}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!selfieFile || submitting}
              onClick={submit}
            >
              {submitting ? m.ui.enviando : m.account.kycSubmit}
            </button>
          </div>
        </div>
      )}

      {step === "review" && (
        <div
          style={{
            padding: 16,
            background: "var(--warn-soft, oklch(0.78 0.16 80 / 0.1))",
            border: "1px solid oklch(0.78 0.16 80 / 0.3)",
            borderRadius: 10,
            fontSize: 13,
          }}
        >
          {m.account.kycPending}
        </div>
      )}
    </div>
  );
}

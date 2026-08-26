"use client";

import { formatDateLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  useDataExport,
  useRequestDataExport,
  useDeleteAccount,
} from "@/lib/privacy-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

export function PerfilPrivacidade() {
  const { locale, m } = useTranslations();
  const CONFIRM_PHRASE = m.account.deleteAccountPhrase;
  const { data: job, isLoading } = useDataExport();
  const requestExport = useRequestDataExport();
  const deleteAccount = useDeleteAccount();
  const clearAuth = useAuthStore((s) => s.clear);

  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2>(0);
  const [typedConfirm, setTypedConfirm] = useState("");

  async function handleExport() {
    try {
      await requestExport.mutateAsync();
      toast.success(m.account.exportRequested);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.account.exportFailed);
    }
  }

  async function handleDelete() {
    if (typedConfirm !== CONFIRM_PHRASE) {
      toast.error(m.account.confirmPhraseExactly);
      return;
    }
    try {
      await deleteAccount.mutateAsync(typedConfirm);
      toast.success(m.account.accountDeleted);
      clearAuth();
      window.location.href = "/";
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.account.accountDeleteFailed);
    }
  }

  return (
    <div style={{ display: "grid", gap: 32 }}>
      <section>
        <h3 style={sectionTitle}>{m.account.exportMyData}</h3>
        <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "0 0 14px", maxWidth: 600 }}>
          {m.account.lgpdExplain}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)", fontSize: 13 }}>{m.ui.carregando}</div>
        ) : job && job.status !== "ready" && job.status !== "failed" ? (
          <div
            style={{
              padding: 14,
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: 10,
              fontSize: 13,
              color: "var(--fg-1)",
              maxWidth: 600,
            }}
          >
            <Icon.clock size={14} /> {m.ui.preparandoSeuArquivoDesde}{" "}
            {formatDateLocale(job.requestedAt, locale)}…
          </div>
        ) : job?.status === "ready" && job.downloadUrl ? (
          <a
            href={job.downloadUrl}
            download
            className="btn btn-primary"
            style={{ width: "fit-content" }}
          >
            <Icon.arrow size={16} /> {m.ui.baixarArquivo}
          </a>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
            disabled={requestExport.isPending}
          >
            {requestExport.isPending ? "Solicitando…" : m.account.requestExport}
          </button>
        )}
      </section>

      <section
        style={{
          padding: 24,
          background: "oklch(0.66 0.21 25 / 0.05)",
          border: "1px solid oklch(0.66 0.21 25 / 0.3)",
          borderRadius: 12,
        }}
      >
        <h3 style={{ ...sectionTitle, color: "var(--danger)" }}>{m.account.deleteAccount}</h3>
        <p style={{ color: "var(--fg-1)", fontSize: 13, margin: "0 0 16px", maxWidth: 600 }}>
          {m.account.deleteExplain}
        </p>

        {confirmStep === 0 && (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
            onClick={() => setConfirmStep(1)}
          >
            <Icon.trash size={16} /> {m.account.deleteMyAccount}
          </button>
        )}

        {confirmStep === 1 && (
          <div style={{ display: "grid", gap: 10 }}>
            <p style={{ fontSize: 13, color: "var(--fg-0)", margin: 0, fontWeight: 600 }}>
              {m.account.areYouSure}
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmStep(0)}>
                {m.account.goBack}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: "var(--danger)" }}
                onClick={() => setConfirmStep(2)}
              >
                Tenho certeza
              </button>
            </div>
          </div>
        )}

        {confirmStep === 2 && (
          <div style={{ display: "grid", gap: 10 }}>
            <div>
              <label className="field-label">
                {m.account.typeWord} <b style={{ color: "var(--danger)" }}>{CONFIRM_PHRASE}</b> {m.account.toConfirm}
              </label>
              <input
                className="input"
                value={typedConfirm}
                onChange={(e) => setTypedConfirm(e.target.value)}
                placeholder={CONFIRM_PHRASE}
                style={{ fontFamily: "var(--font-mono)" }}
              />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => { setConfirmStep(0); setTypedConfirm(""); }}>
                {m.common.cancel}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: "var(--danger)" }}
                onClick={handleDelete}
                disabled={deleteAccount.isPending || typedConfirm !== CONFIRM_PHRASE}
              >
                {deleteAccount.isPending ? "Excluindo…" : m.account.deletePermanently}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

const sectionTitle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: 20,
  textTransform: "uppercase",
  letterSpacing: "0.02em",
  fontWeight: 500,
  margin: "0 0 12px",
};

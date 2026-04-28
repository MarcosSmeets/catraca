"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { useChangePassword } from "@/lib/profile-api";
import {
  useSessions,
  useRevokeSession,
  useRevokeAllSessions,
} from "@/lib/security-api";
import { ApiError } from "@/lib/api";

function formatRelative(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 2) return "agora";
  if (mins < 60) return `há ${mins} min`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `há ${hrs} h`;
  const days = Math.round(hrs / 24);
  return `há ${days} d`;
}

export function PerfilSeguranca() {
  const changePassword = useChangePassword();
  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const revokeOne = useRevokeSession();
  const revokeAll = useRevokeAllSessions();

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.next.length < 8) {
      toast.error("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (pw.next !== pw.confirm) {
      toast.error("As senhas não coincidem.");
      return;
    }
    try {
      await changePassword.mutateAsync({ currentPassword: pw.current, newPassword: pw.next });
      toast.success("Senha atualizada.");
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao trocar a senha.");
    }
  }

  return (
    <div style={{ display: "grid", gap: 32 }}>
      {/* Password */}
      <section>
        <h3 style={sectionTitle}>Trocar senha</h3>
        <form onSubmit={submitPassword} style={{ display: "grid", gap: 12, maxWidth: 480 }}>
          <div>
            <label className="field-label">Senha atual</label>
            <input
              type="password"
              className="input"
              autoComplete="current-password"
              value={pw.current}
              onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label className="field-label">Nova senha</label>
              <input
                type="password"
                className="input"
                autoComplete="new-password"
                value={pw.next}
                onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
              />
            </div>
            <div>
              <label className="field-label">Confirmar</label>
              <input
                type="password"
                className="input"
                autoComplete="new-password"
                value={pw.confirm}
                onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Salvando…" : "Atualizar senha"}
          </button>
        </form>
      </section>

      {/* Sessions */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <h3 style={{ ...sectionTitle, marginBottom: 0 }}>Sessões ativas</h3>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={async () => {
              try {
                await revokeAll.mutateAsync();
                toast.success("Desconectado de todos os dispositivos.");
              } catch {
                toast.error("Falha ao encerrar sessões.");
              }
            }}
            disabled={revokeAll.isPending || sessions.length <= 1}
            style={{ fontSize: 13 }}
          >
            Sair de todos
          </button>
        </div>
        {sessionsLoading ? (
          <div style={{ color: "var(--fg-2)", fontSize: 13 }}>Carregando…</div>
        ) : sessions.length === 0 ? (
          <div style={{ color: "var(--fg-2)", fontSize: 13 }}>Nenhuma sessão ativa encontrada.</div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {s.device}
                    {s.current && (
                      <span
                        style={{
                          marginLeft: 10,
                          padding: "2px 6px",
                          background: "var(--brand-magenta)",
                          color: "white",
                          fontSize: 10,
                          fontFamily: "var(--font-mono)",
                          borderRadius: 4,
                          letterSpacing: "0.06em",
                        }}
                      >
                        ATUAL
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                    {s.location ?? "Local desconhecido"} · {s.ip ?? "—"} · {formatRelative(s.lastSeenAt)}
                  </div>
                </div>
                {!s.current && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={async () => {
                      try {
                        await revokeOne.mutateAsync(s.id);
                        toast.success("Sessão encerrada.");
                      } catch {
                        toast.error("Falha.");
                      }
                    }}
                    aria-label="Encerrar sessão"
                  >
                    <Icon.close size={16} />
                  </button>
                )}
              </div>
            ))}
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
  margin: "0 0 14px",
};

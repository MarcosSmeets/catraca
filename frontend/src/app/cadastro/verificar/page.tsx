"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { Icon } from "@/components/ui/Icon";
import { OtpInput } from "@/components/ui/OtpInput";
import { sendOtp, verifyOtp } from "@/lib/otp-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

const COUNTDOWN_SECONDS = 60;

export default function VerificarPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [code, setCode] = useState("");
  const [masked, setMasked] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Redirect unauthenticated users back to signup.
  useEffect(() => {
    if (!user) router.replace("/cadastro");
  }, [user, router]);

  // Initial OTP send on mount (best-effort — backend may not be ready yet).
  useEffect(() => {
    if (!user) return;
    void requestCode(true);
  }, [user]);

  // Countdown timer for resend.
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  async function requestCode(initial = false) {
    setError(null);
    setSending(true);
    try {
      const res = await sendOtp({ channel: "email", purpose: "signup" });
      setMasked(res.maskedDestination);
      setCooldown(COUNTDOWN_SECONDS);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Não foi possível enviar o código (${err.message}). Tente reenviar.`
          : "Falha ao enviar o código.";
      setError(message);
      if (initial) setCooldown(COUNTDOWN_SECONDS);
    } finally {
      setSending(false);
    }
  }

  async function handleVerify(fullCode: string) {
    if (fullCode.length !== 6 || verifying) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await verifyOtp({ code: fullCode, purpose: "signup" });
      if (res.verified) {
        setSuccess(true);
        setTimeout(() => router.push("/cadastro/onboarding"), 600);
      } else {
        setError("Código inválido. Tente novamente.");
        setCode("");
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Erro ao validar o código.";
      setError(message);
      setCode("");
    } finally {
      setVerifying(false);
    }
  }

  function skip() {
    router.push("/cadastro/onboarding");
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingSignup />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Verificação
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "10px 0 8px",
              lineHeight: 0.95,
            }}
          >
            Confirme seu e-mail
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.5 }}>
            Enviamos um código de 6 dígitos para{" "}
            <b style={{ color: "var(--fg-0)" }}>{masked ?? user?.email ?? "seu e-mail"}</b>. Digite
            abaixo para ativar sua conta.
          </p>

          <div style={{ display: "grid", gap: 24 }}>
            <OtpInput
              value={code}
              onChange={setCode}
              disabled={verifying || success}
              error={Boolean(error)}
              onComplete={handleVerify}
            />

            {error && (
              <p
                role="alert"
                style={{
                  fontSize: 13,
                  color: "var(--danger)",
                  background: "var(--danger-soft)",
                  border: "1px solid oklch(0.66 0.21 25 / 0.3)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  margin: 0,
                }}
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                style={{
                  fontSize: 13,
                  color: "var(--success)",
                  background: "oklch(0.72 0.17 150 / 0.1)",
                  border: "1px solid oklch(0.72 0.17 150 / 0.3)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  margin: 0,
                }}
              >
                Conta verificada! Redirecionando…
              </p>
            )}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <button
                type="button"
                onClick={() => requestCode(false)}
                disabled={cooldown > 0 || sending || success}
                className="btn btn-ghost"
                style={{ fontSize: 13 }}
              >
                {sending
                  ? "Enviando…"
                  : cooldown > 0
                    ? `Reenviar em ${cooldown}s`
                    : "Reenviar código"}
              </button>
              <button
                type="button"
                onClick={skip}
                className="btn btn-ghost"
                style={{ fontSize: 13, color: "var(--fg-2)" }}
              >
                Verificar depois →
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              onClick={() => handleVerify(code)}
              disabled={code.length !== 6 || verifying || success}
            >
              {verifying ? "Verificando…" : "Confirmar"}
              {!verifying && <Icon.arrow size={16} />}
            </button>
          </div>
        </AuthFormInner>
      }
    />
  );
}

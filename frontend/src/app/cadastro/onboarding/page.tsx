"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { Icon } from "@/components/ui/Icon";
import { useUpdatePreferences } from "@/lib/profile-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

export default function OnboardingPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updatePreferences = useUpdatePreferences();

  const [team, setTeam] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) router.replace("/cadastro");
  }, [user, router]);

  function formatPhone(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10)
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updatePreferences.mutateAsync({
        favoriteTeamId: team.trim() || null,
        city: city.trim() || null,
        phone: phone ? phone.replace(/\D/g, "") : null,
      });
      router.push("/");
    } catch (err) {
      // Preferences are non-critical — soft-fail and continue.
      const message =
        err instanceof ApiError
          ? `Não foi possível salvar suas preferências (${err.message}). Você pode ajustar no perfil depois.`
          : "Falha ao salvar preferências.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  function skip() {
    router.push("/");
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingSignup />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Quase lá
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
            Personalize sua experiência
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.5 }}>
            Use essas preferências pra destacar jogos do seu time e ligas favoritas.
            Você pode mudar tudo depois no perfil.
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">Time do coração</label>
              <input
                className="input"
                type="text"
                placeholder="Ex: Flamengo, Palmeiras, Sada Cruzeiro…"
                autoComplete="off"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label className="field-label">Cidade</label>
                <input
                  className="input"
                  type="text"
                  placeholder="Ex: Rio de Janeiro"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">
                  Celular{" "}
                  <span style={{ color: "var(--fg-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>
                    (opcional)
                  </span>
                </label>
                <input
                  className="input"
                  type="tel"
                  inputMode="numeric"
                  placeholder="(11) 99999-9999"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
            </div>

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

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={saving}
            >
              {saving ? "Salvando…" : "Continuar"}
              {!saving && <Icon.arrow size={16} />}
            </button>

            <button
              type="button"
              onClick={skip}
              className="btn btn-ghost"
              style={{ fontSize: 13, color: "var(--fg-2)" }}
            >
              Pular por enquanto
            </button>
          </form>
        </AuthFormInner>
      }
    />
  );
}

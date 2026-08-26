"use client";

import { resolveApiError } from "@/lib/api-error";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { SportFavoriteGrid } from "@/components/auth/SportFavoriteGrid";
import { Icon } from "@/components/ui/Icon";
import { useSaveFavoriteSports } from "@/lib/favorite-sports-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";
import type { SportKey } from "@/lib/sports";

export default function EsportesPage() {
  const { m } = useTranslations();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const saveFavorites = useSaveFavoriteSports();

  const [selected, setSelected] = useState<SportKey[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) router.replace("/cadastro");
  }, [user, router]);

  function toggle(sp: SportKey) {
    setSelected((prev) => (prev.includes(sp) ? prev.filter((s) => s !== sp) : [...prev, sp]));
  }

  async function handleContinue() {
    setError(null);
    if (selected.length === 0) {
      router.push("/cadastro/clubes");
      return;
    }
    setSaving(true);
    try {
      await saveFavorites.mutateAsync(selected);
      const qs = new URLSearchParams({ sports: selected.join(",") }).toString();
      router.push(`/cadastro/clubes?${qs}`);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${resolveApiError(err, m)} ${m.auth.sportsRetryOrSkip}`
          : m.auth.sportsSaveFailed;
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
            Passo 2 de 3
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
            {m.auth.sportsStepTitle}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.5 }}>
            {m.auth.sportsStepIntro}
          </p>

          <div style={{ display: "grid", gap: 24 }}>
            <SportFavoriteGrid selected={selected} onToggle={toggle} />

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
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              onClick={handleContinue}
              disabled={saving}
            >
              {saving ? m.ui.salvando : selected.length === 0 ? "Continuar" : "Continuar"}
              {!saving && <Icon.arrow size={16} />}
            </button>

            <button
              type="button"
              onClick={skip}
              className="btn btn-ghost"
              style={{ fontSize: 13, color: "var(--fg-2)" }}
            >
              {m.auth.skipForNow}
            </button>
          </div>
        </AuthFormInner>
      }
    />
  );
}

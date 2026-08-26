"use client";

import { useEffect } from "react";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import { useTranslations } from "@/components/i18n/LocaleProvider";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { m } = useTranslations();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MainLayout>
      <div
        style={{
          minHeight: "calc(100vh - 4rem)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 24px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <p className="t-display" style={{ fontSize: 120, color: "var(--danger-soft)", margin: "0 0 16px" }}>
            500
          </p>
          <h1 className="t-display" style={{ fontSize: 28, margin: "0 0 12px" }}>
            {m.common.errorPageTitle}
          </h1>
          <p style={{ color: "var(--fg-2)", marginBottom: 32 }}>
            {m.common.errorPageBody}
          </p>
          {error.digest ? (
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--t-xs)",
                color: "var(--fg-3)",
                marginBottom: 24,
              }}
            >
              ID: {error.digest}
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Button onClick={reset}>{m.common.retry}</Button>
            <Button variant="secondary" onClick={() => (window.location.href = "/")}>
              {m.common.goHome}
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

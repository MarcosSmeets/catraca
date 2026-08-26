"use client";

import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import { useTranslations } from "@/components/i18n/LocaleProvider";

export default function NotFound() {
  const { m } = useTranslations();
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
          <p className="t-display" style={{ fontSize: 120, color: "var(--bg-4)", margin: "0 0 16px" }}>
            404
          </p>
          <h1 className="t-display" style={{ fontSize: 28, margin: "0 0 12px" }}>
            {m.common.notFoundPageTitle}
          </h1>
          <p style={{ color: "var(--fg-2)", marginBottom: 32 }}>
            {m.common.notFoundPageBody}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/">
              <Button>{m.common.goHome}</Button>
            </Link>
            <Link href="/search">
              <Button variant="secondary">{m.common.exploreEvents}</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

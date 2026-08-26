import { getTranslations } from "@/lib/i18n-server";

export default async function Loading() {
  const { m } = await getTranslations();
  return (
    <div
      style={{
        minHeight: "calc(100vh - 4rem)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 32,
            height: 32,
            border: "2px solid var(--brand-magenta)",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--t-xs)",
            color: "var(--fg-2)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          {m.ui.carregando}
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
import { useTranslations } from "@/components/i18n/LocaleProvider";


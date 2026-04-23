export default function Loading() {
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
          Carregando…
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

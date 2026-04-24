/* Visual-only Google + Apple buttons; wiring lives in a future iteration. */
export function SocialAuthButtons() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      <button type="button" className="btn btn-secondary" aria-label="Continuar com Google">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9c-.3 1.4-1 2.5-2.2 3.3v2.8h3.5c2.1-1.9 3.3-4.7 3.3-8.1z" />
          <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.8c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.9C3.8 20.5 7.6 23 12 23z" />
          <path fill="#FBBC05" d="M5.7 14c-.2-.7-.4-1.4-.4-2s.1-1.3.4-2V7h-3.7C1.3 8.5 1 10.2 1 12s.3 3.5 1 5l3.7-3z" />
          <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.1-3.1C17.5 2.1 15 1 12 1 7.6 1 3.8 3.5 2 7.1l3.7 2.9C6.6 7.4 9.1 5.4 12 5.4z" />
        </svg>
        Google
      </button>
      <button type="button" className="btn btn-secondary" aria-label="Continuar com Apple">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.05 12.04c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.56-2.74-1.78-3.34-1.8-1.42-.14-2.77.84-3.5.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.22.77 1.12 1.69 2.37 2.88 2.33 1.16-.05 1.6-.75 2.99-.75 1.39 0 1.78.75 3 .72 1.24-.02 2.03-1.13 2.79-2.26.88-1.3 1.25-2.56 1.27-2.63-.03-.01-2.43-.93-2.45-3.7zM14.78 5.4c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.71 1.4-.59.69-1.11 1.8-.97 2.86 1.04.08 2.09-.53 2.72-1.32z" />
        </svg>
        Apple
      </button>
    </div>
  );
}

export function AuthDivider({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        color: "var(--fg-3)",
        fontSize: 10,
        fontFamily: "var(--font-mono)",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        margin: "6px 0",
      }}
    >
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
      {children}
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
    </div>
  );
}

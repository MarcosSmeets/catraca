"use client";

import { t, type Locale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { adminScanTicket, type ScanTicketResult } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import QrScannerModal from "@/components/features/tickets/QrScannerModal";
import { Icon } from "@/components/ui/Icon";
import { playFeedback } from "@/lib/scanner-feedback";

type ScanState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ok"; ticket: ScanTicketResult }
  | { kind: "already_used"; ticket: ScanTicketResult; usedAt: string }
  | { kind: "cancelled" }
  | { kind: "not_found" }
  | { kind: "error"; message: string };

interface RecentEntry {
  code: string;
  at: string;
  ok: boolean;
  reason?: string;
}

const TICKET_CODE_PREFIX = "CATRACA-TK-";
const RECENT_LIMIT = 8;

function prefixMatchesCaseInsensitive(value: string): boolean {
  const p = TICKET_CODE_PREFIX;
  return value.length >= p.length && value.slice(0, p.length).toUpperCase() === p.toUpperCase();
}

function normalizeTicketCodeInput(next: string): string {
  const p = TICKET_CODE_PREFIX;
  if (next.startsWith(p)) return next;
  if (next.trim().length === 0) return p;
  if (next.length < p.length) return p;
  const trimmed = next.trim();
  if (prefixMatchesCaseInsensitive(trimmed)) {
    return p + trimmed.slice(p.length);
  }
  return p + trimmed.replace(/^CATRACA-TK-/i, "");
}

function focusTicketInput(el: HTMLInputElement | null) {
  if (!el) return;
  el.focus();
  const pos = TICKET_CODE_PREFIX.length;
  requestAnimationFrame(() => {
    try {
      el.setSelectionRange(pos, pos);
    } catch {
      /* ignore */
    }
  });
}

function formatDateTime(iso: string, locale: Locale) {
  return new Date(iso).toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function timeOf(iso: string, locale: Locale) {
  return new Date(iso).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

type View = "desktop" | "mobile" | "scanner";

export default function ScanTicketPage() {
  const { locale, m } = useTranslations();
  const [view, setView] = useState<View>("desktop");
  const [qrCode, setQrCode] = useState(TICKET_CODE_PREFIX);
  const [state, setState] = useState<ScanState>({ kind: "idle" });
  const [scannerOpen, setScannerOpen] = useState(false);
  const [recents, setRecents] = useState<RecentEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => focusTicketInput(inputRef.current), 0);
    return () => window.clearTimeout(t);
  }, []);

  const pushRecent = useCallback((entry: RecentEntry) => {
    setRecents((prev) => [entry, ...prev].slice(0, RECENT_LIMIT));
  }, []);

  const handleScan = useCallback(
    async (rawCode: string) => {
      const trimmed = rawCode.trim();
      if (!trimmed) return;

      const p = TICKET_CODE_PREFIX;
      const normalized = prefixMatchesCaseInsensitive(trimmed)
        ? p + trimmed.slice(p.length).trimStart()
        : p + trimmed.replace(/^CATRACA-TK-/i, "").trim();
      const uniquePart = normalized.slice(p.length).trim();
      if (!uniquePart) return;

      setState({ kind: "loading" });

      try {
        const ticket = await adminScanTicket(normalized);
        setState({ kind: "ok", ticket });
        playFeedback("valid");
        setQrCode(TICKET_CODE_PREFIX);
        pushRecent({ code: normalized, at: new Date().toISOString(), ok: true });
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 404) {
            setState({ kind: "not_found" });
            playFeedback("invalid");
            pushRecent({ code: normalized, at: new Date().toISOString(), ok: false, reason: m.admin.naoEncontrado });
          } else if (err.status === 409) {
            const body = err.data as { error: string; ticket?: ScanTicketResult } | undefined;
            if (body?.ticket?.usedAt) {
              setState({ kind: "already_used", ticket: body.ticket, usedAt: body.ticket.usedAt });
              playFeedback("warn");
              pushRecent({ code: normalized, at: new Date().toISOString(), ok: false, reason: m.admin.jaUtilizado });
            } else {
              setState({ kind: "cancelled" });
              playFeedback("invalid");
              pushRecent({ code: normalized, at: new Date().toISOString(), ok: false, reason: m.admin.cancelado });
            }
          } else {
            setState({ kind: "error", message: err.message });
            playFeedback("invalid");
          }
        } else {
          setState({ kind: "error", message: m.admin.erroInesperadoTenteNovamente });
          playFeedback("invalid");
        }
      } finally {
        setTimeout(() => focusTicketInput(inputRef.current), 50);
      }
    },
    [pushRecent],
  );

  const handleDetected = useCallback(
    (code: string) => {
      setScannerOpen(false);
      setQrCode(code);
      void handleScan(code);
    },
    [handleScan],
  );

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") void handleScan(qrCode);
  }

  function handleReset() {
    setState({ kind: "idle" });
    setQrCode(TICKET_CODE_PREFIX);
    setTimeout(() => focusTicketInput(inputRef.current), 50);
  }

  function handleQrChange(e: ChangeEvent<HTMLInputElement>) {
    setQrCode(normalizeTicketCodeInput(e.target.value));
  }

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault();
        setScannerOpen(true);
      } else if (event.key === "F3") {
        event.preventDefault();
        focusTicketInput(inputRef.current);
      } else if (event.key === "F4") {
        event.preventDefault();
        setState({ kind: "idle" });
        setQrCode(TICKET_CODE_PREFIX);
        setTimeout(() => focusTicketInput(inputRef.current), 50);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const isLoading = state.kind === "loading";
  const validatedToday = recents.filter((r) => r.ok).length;
  const approvalRate =
    recents.length === 0 ? null : Math.round((validatedToday / recents.length) * 1000) / 10;

  return (
    <div>
      <div className="admin-page-header" style={{ marginBottom: 16 }}>
        <div>
          <p className="t-eyebrow">{m.admin.operacaoDePortaria}</p>
          <h1 className="admin-page-header__title">{m.admin.validarIngresso2}</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            {m.admin.digiteOuColeOCodigo}
          </p>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 6,
            padding: 4,
            background: "var(--bg-2)",
            borderRadius: 10,
            border: "1px solid var(--line)",
          }}
        >
          {(["desktop", "mobile", "scanner"] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              style={{
                height: 34,
                padding: "0 14px",
                borderRadius: 7,
                fontSize: 11,
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontWeight: 600,
                background: view === v ? "var(--brand-magenta)" : "transparent",
                color: view === v ? "white" : "var(--fg-2)",
                border: 0,
                cursor: "pointer",
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "desktop" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 360px",
            gap: 24,
            marginTop: 24,
          }}
        >
          <div className="card" style={{ padding: 40 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 28,
                paddingBottom: 22,
                borderBottom: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "var(--success-soft)",
                  color: "var(--success)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon.qr size={22} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                  }}
                >
                  {m.admin.portariaAtiva}
                </div>
                <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 2, fontFamily: "var(--font-mono)" }}>
                  {m.admin.prontoParaValidarIngressos}
                </div>
              </div>
              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div className="t-eyebrow" style={{ fontSize: 10 }}>
                  {m.admin.validadosNestaSessao}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 32,
                    color: "var(--brand-magenta)",
                    letterSpacing: "0.02em",
                  }}
                >
                  {String(validatedToday).padStart(3, "0")}
                </div>
              </div>
            </div>

            <label className="field-label" htmlFor="ticket-code">{m.admin.codigoDoIngresso}</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
              <div style={{ position: "relative" }}>
                <Icon.ticket
                  size={18}
                  style={{ position: "absolute", left: 16, top: 17, color: "var(--brand-magenta)", pointerEvents: "none" }}
                />
                <input
                  id="ticket-code"
                  ref={inputRef}
                  type="text"
                  className="input"
                  value={qrCode}
                  onChange={handleQrChange}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  spellCheck={false}
                  style={{
                    height: 52,
                    paddingLeft: 48,
                    fontFamily: "var(--font-mono)",
                    fontSize: 18,
                    letterSpacing: "0.08em",
                    borderColor: "var(--brand-magenta-border)",
                    boxShadow: "0 0 0 3px var(--brand-magenta-soft)",
                  }}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ minWidth: 140 }}
                onClick={() => void handleScan(qrCode)}
                disabled={isLoading || qrCode.trim().length <= TICKET_CODE_PREFIX.length}
              >
                {isLoading ? "…" : "Validar"}
                {!isLoading && <Icon.check size={18} />}
              </button>
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--fg-2)",
                marginTop: 10,
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              Pressione{" "}
              <kbd
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  background: "var(--bg-3)",
                  padding: "2px 6px",
                  borderRadius: 4,
                  border: "1px solid var(--line)",
                }}
              >
                Enter
              </kbd>{" "}
              ou clique em <strong style={{ color: "var(--fg-1)" }}>Validar</strong> {m.admin.paraConfirmarOIngresso}
            </div>

            <div
              style={{
                marginTop: 32,
                padding: 20,
                background: "var(--bg-1)",
                borderRadius: 12,
                border: "1px solid var(--line)",
              }}
            >
              <div className="t-eyebrow" style={{ marginBottom: 14 }}>
                Atalhos
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                <button
                  type="button"
                  className="scan-shortcut"
                  onClick={() => setScannerOpen(true)}
                >
                  <Icon.qr size={16} />
                  <span style={{ flex: 1 }}>{m.admin.escanearCamera}</span>
                  <kbd className="scan-shortcut__kbd">F2</kbd>
                </button>
                <button type="button" className="scan-shortcut" onClick={() => focusTicketInput(inputRef.current)}>
                  <Icon.refresh size={16} />
                  <span style={{ flex: 1 }}>Foco no campo</span>
                  <kbd className="scan-shortcut__kbd">F3</kbd>
                </button>
                <button type="button" className="scan-shortcut" onClick={handleReset}>
                  <Icon.shield size={16} />
                  <span style={{ flex: 1 }}>{m.admin.limparFeedback}</span>
                  <kbd className="scan-shortcut__kbd">F4</kbd>
                </button>
              </div>
            </div>

            {state.kind === "ok" && state.ticket && (
              <FeedbackBox
                tone="success"
                title={m.admin.ingressoValido}
                line1={
                  <>
                    {state.ticket.event ? (
                      <>
                        <strong>{state.ticket.event.homeTeam}</strong> × {state.ticket.event.awayTeam}{" "}
                      </>
                    ) : null}
                    {state.ticket.seat
                      ? `· ${state.ticket.seat.section} · F ${state.ticket.seat.row} · A ${state.ticket.seat.number}`
                      : ""}
                  </>
                }
                line2={t(m.admin.validatedAt, { code: state.ticket.qrCode, time: timeOf(new Date().toISOString(), locale) })}
                onNext={handleReset}
              />
            )}

            {state.kind === "already_used" && (
              <FeedbackBox
                tone="danger"
                title={m.admin.jaUtilizado}
                line1={m.admin.esteIngressoJaFoiValidado}
                line2={t(m.admin.usedAt, { when: formatDateTime(state.usedAt, locale) })}
                onNext={handleReset}
              />
            )}

            {state.kind === "cancelled" && (
              <FeedbackBox
                tone="danger"
                title={m.admin.ingressoCancelado}
                line1={m.admin.esteIngressoFoiCanceladoE}
                onNext={handleReset}
              />
            )}

            {state.kind === "not_found" && (
              <FeedbackBox
                tone="warn"
                title={m.admin.ingressoNaoEncontrado}
                line1={m.admin.confiraOCodigoETente}
                onNext={handleReset}
              />
            )}

            {state.kind === "error" && (
              <FeedbackBox
                tone="danger"
                title={m.admin.falhaDeConexao}
                line1={state.message}
                onNext={() => void handleScan(qrCode)}
                actionLabel={m.admin.tentarNovamente}
              />
            )}
          </div>

          <aside style={{ display: "grid", gap: 14, alignContent: "start" }}>
            <div className="card" style={{ padding: 20 }}>
              <div className="t-eyebrow" style={{ marginBottom: 14 }}>
                {m.admin.ultimasValidacoes}
              </div>
              {recents.length === 0 ? (
                <p style={{ color: "var(--fg-3)", fontSize: 12, fontFamily: "var(--font-mono)" }}>
                  {m.admin.semValidacoesNestaSessao}
                </p>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {recents.map((r, i) => (
                    <div
                      key={`${r.code}-${i}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        background: "var(--bg-1)",
                        borderRadius: 8,
                        borderLeft: `3px solid ${r.ok ? "var(--success)" : "var(--danger)"}`,
                      }}
                    >
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          background: r.ok ? "var(--success-soft)" : "var(--danger-soft)",
                          color: r.ok ? "var(--success)" : "var(--danger)",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        {r.ok ? <Icon.check size={12} stroke={3} /> : <Icon.close size={12} stroke={3} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 11,
                            color: "var(--fg-0)",
                            fontWeight: 600,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {r.code}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "var(--fg-2)",
                            marginTop: 2,
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {r.ok ? "Aprovado" : r.reason ?? "Negado"}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: "var(--fg-3)",
                          fontFamily: "var(--font-mono)",
                          flexShrink: 0,
                        }}
                      >
                        {timeOf(r.at, locale)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div className="t-eyebrow" style={{ marginBottom: 8 }}>
                {m.admin.taxaDeAprovacaoSessao}
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 40,
                    color: "var(--success)",
                    letterSpacing: "0.02em",
                  }}
                >
                  {approvalRate === null ? "—" : `${approvalRate.toFixed(1)}%`}
                </div>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 8, lineHeight: 1.5 }}>
                {recents.length} tentativas · {recents.length - validatedToday} {m.admin.rejeicoes}
              </div>
            </div>
          </aside>
        </div>
      )}

      {view === "mobile" && <MobilePreview onScan={() => setScannerOpen(true)} />}
      {view === "scanner" && <ScannerPreview onScan={() => setScannerOpen(true)} />}

      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onDetected={handleDetected} />
    </div>
  );
}

function FeedbackBox({
  tone,
  title,
  line1,
  line2,
  onNext,
  actionLabel,
}: {
  tone: "success" | "danger" | "warn";
  title: string;
  line1: React.ReactNode;
  line2?: string;
  onNext?: () => void;
  actionLabel?: string;
}) {
  const { locale, m } = useTranslations();
  const palette = {
    success: { bg: "var(--success-soft)", border: "oklch(0.72 0.17 150 / 0.3)", color: "var(--success)" },
    danger: { bg: "var(--danger-soft)", border: "oklch(0.66 0.21 25 / 0.3)", color: "var(--danger)" },
    warn: { bg: "var(--warn-soft)", border: "oklch(0.78 0.16 80 / 0.3)", color: "var(--warn)" },
  }[tone];

  return (
    <div
      role={tone === "success" ? "status" : "alert"}
      aria-live={tone === "success" ? "polite" : "assertive"}
      style={{
        marginTop: 20,
        padding: "20px 22px",
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 12,
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: palette.color,
          color: "oklch(0.1 0 0)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        {tone === "success" ? <Icon.check size={26} stroke={3} /> : <Icon.close size={22} stroke={3} />}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            color: palette.color,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 13, color: "var(--fg-0)", marginTop: 4 }}>{line1}</div>
        {line2 && (
          <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 4, fontFamily: "var(--font-mono)" }}>
            {line2}
          </div>
        )}
      </div>
      {onNext && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onNext}>
          {actionLabel ?? m.admin.proximo}
        </button>
      )}
    </div>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: 360,
        height: 720,
        borderRadius: 44,
        background: "oklch(0.08 0 0)",
        padding: 10,
        boxShadow: "0 40px 80px oklch(0 0 0 / 0.5), 0 8px 20px oklch(0 0 0 / 0.4)",
        position: "relative",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 34,
          overflow: "hidden",
          background: "var(--bg-0)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 110,
            height: 28,
            background: "black",
            borderRadius: 999,
            zIndex: 10,
          }}
        />
        {children}
      </div>
    </div>
  );
}

function MobilePreview({ onScan }: { onScan: () => void }) {
  const { locale, m } = useTranslations();
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto 1fr",
        gap: 48,
        marginTop: 32,
        alignItems: "flex-start",
      }}
    >
      <PhoneFrame>
        <div style={{ padding: "52px 22px 0", flex: 1 }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 36,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              margin: "6px 0 8px",
              lineHeight: 0.9,
              fontWeight: 500,
            }}
          >
            {m.admin.validarIngresso2}
          </h2>
          <p style={{ fontSize: 12, color: "var(--fg-2)", margin: "0 0 22px", lineHeight: 1.5 }}>
            {m.admin.digiteOuColeOCodigo}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: "100%", height: 52, fontSize: 15 }}
            onClick={onScan}
          >
            <Icon.qr size={18} /> Escanear QR Code
          </button>
        </div>
      </PhoneFrame>
      <div style={{ paddingTop: 12 }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          Mobile
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            margin: "8px 0 16px",
            lineHeight: 0.95,
            fontWeight: 500,
          }}
        >
          {m.admin.scannerPorCameraNoTopo}
        </h2>
        <p style={{ color: "var(--fg-1)", fontSize: 14, lineHeight: 1.6, maxWidth: 480 }}>
          {m.admin.noMobileOCtaPrimario}{" "}
          <strong style={{ color: "var(--brand-magenta)" }}>Escanear QR Code</strong>{m.admin.aEntradaManualContinuaDisponivel}
        </p>
      </div>
    </div>
  );
}

function ScannerPreview({ onScan }: { onScan: () => void }) {
  const { locale, m } = useTranslations();
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto 1fr",
        gap: 48,
        marginTop: 32,
        alignItems: "flex-start",
      }}
    >
      <PhoneFrame>
        <div
          style={{
            flex: 1,
            position: "relative",
            background:
              "radial-gradient(ellipse at center, oklch(0.25 0.1 5) 0%, oklch(0.08 0.04 10) 80%)",
          }}
        >
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
            <div style={{ position: "relative", width: 220, height: 220 }}>
              {[
                { top: 0, left: 0 },
                { top: 0, right: 0 },
                { bottom: 0, right: 0 },
                { bottom: 0, left: 0 },
              ].map((c, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    ...c,
                    width: 38,
                    height: 38,
                    borderTop: "3px solid white",
                    borderLeft: "3px solid white",
                    transform: `rotate(${i * 90}deg)`,
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  left: 8,
                  right: 8,
                  top: "46%",
                  height: 2,
                  background:
                    "linear-gradient(90deg, transparent 0%, var(--brand-magenta) 50%, transparent 100%)",
                  boxShadow: "0 0 16px var(--brand-magenta)",
                }}
              />
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ margin: 16, height: 44 }}
          onClick={onScan}
        >
          {m.admin.abrirScannerReal}
        </button>
      </PhoneFrame>
      <div style={{ paddingTop: 12 }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          Scanner full-screen
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            margin: "8px 0 16px",
            lineHeight: 0.95,
            fontWeight: 500,
          }}
        >
          {m.admin.cameraOcupaTodaATela}
          <br />
          {m.admin.comReticuloMagenta}
        </h2>
        <p style={{ color: "var(--fg-1)", fontSize: 14, lineHeight: 1.6, maxWidth: 480 }}>
          {m.admin.oScannerRealAbreEm}{" "}
          <em>{m.admin.escanearCamera}</em> da view Desktop) para experimentar.
        </p>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import QrScannerModal from "@/components/features/tickets/QrScannerModal";
import { adminScanTicket, useAdminEvents, type ScanTicketResult } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { playFeedback } from "@/lib/scanner-feedback";
import { classifyTicketCode, normalizeTicketCodeInput, LEGACY_PREFIX } from "@/lib/ticket-code";
import { outcomeCopy, presentOutcome, type ScanOutcome } from "@/lib/scan-outcome";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatTimeLocale, plural, t, type Locale, type Messages } from "@/lib/i18n";

/**
 * Gate validation.
 *
 * Designed for the scene, not the screenshot: an operator standing at a
 * turnstile with a queue behind them. Three rules follow from that and are load
 * bearing — change them deliberately or not at all.
 *
 *   1. The verdict is the first thing in the DOM and the largest thing on the
 *      page. The operator must learn "in / not in" without reading a sentence.
 *   2. Sound, colour, silhouette and copy all come from one map keyed by
 *      outcome (see @/lib/scan-outcome). They cannot drift apart again.
 *   3. Every refusal names a recovery. "Already used" with no next step leaves
 *      the operator improvising in front of a person whose evening it decides.
 */

/** How long after your own scan a repeat still counts as your double-tap. */
const OWN_SCAN_WINDOW_MS = 90_000;
/** Recent scans shown in the rail. The shift counter is tracked separately. */
const RECENT_LIMIT = 8;
const EVENT_STORAGE_KEY = "catraca_gate_event";
/**
 * The shift record. Without it a refresh — or a browser that reclaims a tab
 * left idle on a phone — erases the only account the operator has of what
 * they let through, including scans the server never confirmed.
 */
const SHIFT_STORAGE_KEY = "catraca_gate_shift";

type ScanState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; outcome: ScanOutcome; ticket?: ScanTicketResult; usedAt?: string; code: string };

interface RecentEntry {
  code: string;
  at: string;
  outcome: ScanOutcome;
}

/** A scan the server never answered. Held so the shift can be reconciled later. */
interface QueuedScan {
  code: string;
  at: string;
  eventId: string | null;
}

interface ShiftRecord {
  recents: RecentEntry[];
  admitted: number;
  attempts: number;
  queued: QueuedScan[];
  /** Codes this operator validated, with when, for the double-tap window. */
  own: [string, number][];
}

function readShift(): ShiftRecord | null {
  try {
    const raw = window.localStorage.getItem(SHIFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ShiftRecord>;
    return {
      recents: Array.isArray(parsed.recents) ? parsed.recents : [],
      admitted: typeof parsed.admitted === "number" ? parsed.admitted : 0,
      attempts: typeof parsed.attempts === "number" ? parsed.attempts : 0,
      queued: Array.isArray(parsed.queued) ? parsed.queued : [],
      own: Array.isArray(parsed.own) ? parsed.own : [],
    };
  } catch {
    // A corrupt record must not take the gate down; start a fresh shift.
    return null;
  }
}

function timeOf(iso: string, locale: Locale) {
  return formatTimeLocale(iso, locale);
}

function focusTicketInput(el: HTMLInputElement | null) {
  if (!el) return;
  el.focus();
  const pos = el.value.startsWith(LEGACY_PREFIX) ? LEGACY_PREFIX.length : el.value.length;
  requestAnimationFrame(() => {
    try {
      el.setSelectionRange(pos, pos);
    } catch {
      /* selection unsupported on this input type */
    }
  });
}

/** Maps an API failure to the outcome the operator needs to see. */
function outcomeFromError(err: unknown): { outcome: ScanOutcome; ticket?: ScanTicketResult; usedAt?: string } {
  if (!(err instanceof ApiError)) return { outcome: "offline" };

  if (err.code === "TICKET_WRONG_EVENT") return { outcome: "wrong_event" };
  if (err.status === 404) return { outcome: "not_found" };

  if (err.status === 409) {
    const body = err.data as { ticket?: ScanTicketResult } | undefined;
    if (body?.ticket?.usedAt) {
      return { outcome: "already_used", ticket: body.ticket, usedAt: body.ticket.usedAt };
    }
    return { outcome: "cancelled" };
  }

  // 5xx, network, anything unclassified: the gate treats it as "can't reach the
  // server", because that is the only thing the operator can act on.
  return { outcome: "offline" };
}

export default function ScanTicketPage() {
  const { locale, m } = useTranslations();
  const [qrCode, setQrCode] = useState(LEGACY_PREFIX);
  const [state, setState] = useState<ScanState>({ kind: "idle" });
  const [scannerOpen, setScannerOpen] = useState(false);
  const [recents, setRecents] = useState<RecentEntry[]>([]);
  const [admitted, setAdmitted] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [queued, setQueued] = useState<QueuedScan[]>([]);
  const [eventId, setEventId] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Codes this operator validated, with when — powers the double-tap check. */
  const ownScansRef = useRef<Map<string, number>>(new Map());

  const { data: eventsData } = useAdminEvents({ status: "ON_SALE", limit: 50 });
  const events = useMemo(() => eventsData?.events ?? [], [eventsData]);

  useEffect(() => {
    focusTicketInput(inputRef.current);
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(EVENT_STORAGE_KEY);
    if (stored) setEventId(stored);

    const shift = readShift();
    if (!shift) return;
    setRecents(shift.recents.slice(0, RECENT_LIMIT));
    setAdmitted(shift.admitted);
    setAttempts(shift.attempts);
    setQueued(shift.queued);
    ownScansRef.current = new Map(shift.own);
  }, []);

  // Persist after every settled scan. Writing the whole record keeps the
  // counters and the rail from drifting apart across a reload.
  useEffect(() => {
    const own = [...ownScansRef.current.entries()].filter(
      ([, at]) => Date.now() - at < OWN_SCAN_WINDOW_MS,
    );
    const record: ShiftRecord = { recents, admitted, attempts, queued, own };
    try {
      window.localStorage.setItem(SHIFT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      /* storage full or blocked: the shift is still correct in memory */
    }
  }, [recents, admitted, attempts, queued]);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const pushRecent = useCallback((entry: RecentEntry) => {
    setRecents((prev) => [entry, ...prev].slice(0, RECENT_LIMIT));
  }, []);

  const settle = useCallback(
    (outcome: ScanOutcome, code: string, extra?: { ticket?: ScanTicketResult; usedAt?: string }) => {
      const { sound, action } = presentOutcome(outcome);
      setState({ kind: "result", outcome, code, ...extra });
      playFeedback(sound);
      setAttempts((n) => n + 1);
      if (action === "admit") setAdmitted((n) => n + 1);
      // Prefer the instant the server recorded; the gate's own clock is a
      // fallback, and two gates with drifted clocks must not disagree on a log.
      pushRecent({
        code,
        at: extra?.ticket?.usedAt ?? extra?.usedAt ?? new Date().toISOString(),
        outcome,
      });
    },
    [pushRecent],
  );

  const handleScan = useCallback(
    async (rawCode: string) => {
      const { kind, code } = classifyTicketCode(rawCode);
      if (kind === "foreign") {
        if (rawCode.trim().length > 0) settle("foreign_qr", code);
        return;
      }

      // Your own double-tap is the most common cause of "already used". Answer
      // it before the server can shape it like fraud.
      const ownAt = ownScansRef.current.get(code);
      if (ownAt && Date.now() - ownAt < OWN_SCAN_WINDOW_MS) {
        settle("just_validated", code);
        setQrCode(LEGACY_PREFIX);
        setTimeout(() => focusTicketInput(inputRef.current), 50);
        return;
      }

      setState({ kind: "loading" });

      try {
        const ticket = await adminScanTicket(code, eventId ?? undefined);
        ownScansRef.current.set(code, Date.now());
        settle("valid", code, { ticket });
        setQrCode(LEGACY_PREFIX);
      } catch (err) {
        const mapped = outcomeFromError(err);
        settle(mapped.outcome, code, { ticket: mapped.ticket, usedAt: mapped.usedAt });
      } finally {
        setTimeout(() => focusTicketInput(inputRef.current), 50);
      }
    },
    [eventId, settle],
  );

  const handleDetected = useCallback(
    (code: string) => {
      setScannerOpen(false);
      setQrCode(code);
      void handleScan(code);
    },
    [handleScan],
  );

  const handleForeignCode = useCallback(
    (raw: string) => {
      setScannerOpen(false);
      settle("foreign_qr", raw);
    },
    [settle],
  );

  /** Re-submit the code that just failed, without making the fan present it again. */
  const handleRetry = useCallback(() => {
    if (state.kind !== "result") return;
    void handleScan(state.code);
  }, [state, handleScan]);

  const handleReset = useCallback(() => {
    setState({ kind: "idle" });
    setQrCode(LEGACY_PREFIX);
    setTimeout(() => focusTicketInput(inputRef.current), 50);
  }, []);

  /** Let the fan through and keep the scan for reconciliation. */
  const handleAdmitAndFlag = useCallback(() => {
    if (state.kind !== "result") return;
    setQueued((prev) => [...prev, { code: state.code, at: new Date().toISOString(), eventId }]);
    setAdmitted((n) => n + 1);
    handleReset();
  }, [state, eventId, handleReset]);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") void handleScan(qrCode);
  }

  function handleQrChange(e: ChangeEvent<HTMLInputElement>) {
    setQrCode(normalizeTicketCodeInput(e.target.value));
  }

  function handleEventChange(e: ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value || null;
    setEventId(next);
    if (next) window.localStorage.setItem(EVENT_STORAGE_KEY, next);
    else window.localStorage.removeItem(EVENT_STORAGE_KEY);
  }

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      // The scanner overlay owns the keyboard while it is open; resetting the
      // page behind it would discard a verdict the operator cannot see.
      if (scannerOpen) return;
      if (event.key === "F2") {
        event.preventDefault();
        setScannerOpen(true);
      } else if (event.key === "F3") {
        event.preventDefault();
        focusTicketInput(inputRef.current);
      } else if (event.key === "F4") {
        event.preventDefault();
        handleReset();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [scannerOpen, handleReset]);

  const isLoading = state.kind === "loading";
  const selectedEvent = events.find((e) => e.id === eventId);

  return (
    <div>
      <div className="admin-page-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="admin-page-header__title">{m.admin.validarIngresso2}</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>{m.admin.digiteOuColeOCodigo}</p>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <ConnectivityChip online={online} queued={queued.length} m={m} />
          <label style={{ display: "grid", gap: 4 }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--fg-2)",
              }}
            >
              {m.admin.gateEventLabel}
            </span>
            <select
              className="select"
              value={eventId ?? ""}
              onChange={handleEventChange}
              style={{ height: 44, minWidth: 220 }}
            >
              <option value="">{m.admin.gateEventNone}</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.homeTeam} × {event.awayTeam}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!selectedEvent && (
        <p
          role="status"
          style={{
            margin: "0 0 16px",
            padding: "12px 16px",
            borderRadius: "var(--r-2)",
            background: "var(--warn-soft)",
            border: "1px solid var(--warn)",
            color: "var(--fg-0)",
            fontSize: 13,
          }}
        >
          {m.admin.gateEventPick}
        </p>
      )}

      <div className="gate">
        <div className="gate__main">
          <Verdict
            state={state}
            locale={locale}
            m={m}
            onNext={handleReset}
            onAdmitAndFlag={handleAdmitAndFlag}
            onRetry={handleRetry}
          />

          <div className="gate-field">
            <div className="gate-field__input">
              <Icon.qr
                size={18}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--fg-2)",
                  pointerEvents: "none",
                }}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                className="input"
                value={qrCode}
                onChange={handleQrChange}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                spellCheck={false}
                autoComplete="off"
                aria-label={m.admin.gateCodeLabel}
                style={{ height: 52, paddingLeft: 42, fontFamily: "var(--font-mono)", fontSize: 15, width: "100%" }}
              />
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setScannerOpen(true)}
              style={{ height: 52 }}
            >
              <Icon.qr size={17} aria-hidden="true" /> {m.admin.gateScanWithCamera}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleScan(qrCode)}
              disabled={isLoading}
              style={{ height: 52, minWidth: 132 }}
            >
              {isLoading ? m.admin.carregando : m.admin.gateSubmit}
            </button>
          </div>
          <p className="gate-field__hint">{m.admin.gateHintEnter}</p>
        </div>

        <aside className="gate__aside">
          <div className="card" style={{ padding: "var(--s-5)" }}>
            <h2
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--fg-2)",
                margin: "0 0 6px",
              }}
            >
              {m.admin.gateValidatedLabel}
            </h2>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 40,
                lineHeight: 1,
                color: "var(--fg-0)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {admitted}
            </div>
            <p style={{ fontSize: 11, color: "var(--fg-2)", margin: "8px 0 0" }}>
              {plural(m.admin.gateAttempts, attempts)}
            </p>
          </div>

          <div className="card" style={{ padding: "var(--s-5)" }}>
            <h2
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--fg-2)",
                margin: "0 0 14px",
              }}
            >
              {m.admin.ultimasValidacoes}
            </h2>
            {recents.length === 0 ? (
              <p style={{ color: "var(--fg-2)", fontSize: 12, margin: 0 }}>{m.admin.semValidacoesNestaSessao}</p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {recents.map((r, i) => (
                  <RecentRow key={`${r.code}-${i}`} entry={r} locale={locale} m={m} />
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleDetected}
        onForeignCode={handleForeignCode}
      />
    </div>
  );
}

function ConnectivityChip({ online, queued, m }: { online: boolean; queued: number; m: Messages }) {
  const label = online ? m.admin.gateOnline : m.admin.gateOffline;
  return (
    <span
      role="status"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        height: 44,
        padding: "0 14px",
        borderRadius: "var(--r-pill)",
        background: online ? "var(--bg-3)" : "var(--danger-soft)",
        border: `1px solid ${online ? "var(--line)" : "var(--danger)"}`,
        color: online ? "var(--fg-1)" : "var(--fg-0)",
        fontSize: 12,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: online ? "var(--success)" : "var(--danger)",
        }}
      />
      {label}
      {queued > 0 && (
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-2)" }}>
          · {plural(m.admin.gatePending, queued)}
        </span>
      )}
    </span>
  );
}

function Verdict({
  state,
  locale,
  m,
  onNext,
  onAdmitAndFlag,
  onRetry,
}: {
  state: ScanState;
  locale: Locale;
  m: Messages;
  onNext: () => void;
  onAdmitAndFlag: () => void;
  onRetry: () => void;
}) {
  if (state.kind !== "result") {
    const waiting = state.kind === "loading";
    return (
      <div className="gate-verdict" aria-busy={waiting}>
        <span className="gate-verdict__mark" style={{ background: "var(--bg-3)", color: "var(--fg-2)" }}>
          <Icon.qr size={44} aria-hidden="true" />
        </span>
        <div>
          <h2 className="gate-verdict__headline" style={{ color: "var(--fg-2)" }}>
            {waiting ? m.admin.carregando : m.admin.prontoParaValidarIngressos}
          </h2>
        </div>
      </div>
    );
  }

  const { tone, icon, action } = presentOutcome(state.outcome);
  const copy = outcomeCopy(state.outcome, m);
  const Glyph = Icon[icon];
  const seat = state.ticket?.seat;
  const event = state.ticket?.event;

  const detail =
    state.outcome === "already_used" && state.usedAt
      ? t(copy.detail, { when: timeOf(state.usedAt, locale) })
      : copy.detail;
  const recovery = copy.recovery ? t(copy.recovery, { code: state.code }) : undefined;

  return (
    <div
      className={`gate-verdict gate-verdict--${tone}`}
      // Admitting is expected and announced politely; a refusal interrupts,
      // because the operator is about to turn a person away.
      role={action === "admit" ? "status" : "alert"}
      aria-live={action === "admit" ? "polite" : "assertive"}
    >
      <span
        className="gate-verdict__mark"
        style={{ background: `var(--${tone === "success" ? "success" : tone})`, color: "oklch(0.12 0 0)" }}
      >
        <Glyph size={46} stroke={2.4} aria-hidden="true" />
      </span>

      <div style={{ minWidth: 0 }}>
        <h2
          className="gate-verdict__headline"
          style={{ color: `var(--${tone === "success" ? "success" : tone})` }}
        >
          {copy.headline}
        </h2>
        <p className="gate-verdict__detail">{detail}</p>
        {recovery && <p className="gate-verdict__recovery">{recovery}</p>}

        {event && (
          <dl className="gate-verdict__facts">
            <div>
              <dt>{m.admin.evento}</dt>
              <dd>
                {event.homeTeam} × {event.awayTeam}
              </dd>
            </div>
            {seat && (
              <>
                <div>
                  <dt>{m.tickets.section}</dt>
                  <dd>{seat.section}</dd>
                </div>
                <div>
                  <dt>{m.tickets.row}</dt>
                  <dd>{seat.row}</dd>
                </div>
                <div>
                  <dt>{m.tickets.seat}</dt>
                  <dd>{seat.number}</dd>
                </div>
              </>
            )}
          </dl>
        )}

        <div className="gate-verdict__actions">
          {/* A network blip usually clears on the second try, so retrying the
              same code outranks re-reading it off the fan's phone. */}
          {state.outcome === "offline" && (
            <button type="button" className="btn btn-primary" onClick={onRetry} style={{ height: 44 }}>
              {m.admin.tentarNovamente}
            </button>
          )}
          <button
            type="button"
            className={`btn ${state.outcome === "offline" ? "btn-ghost" : "btn-primary"}`}
            onClick={onNext}
            style={{ height: 44 }}
          >
            {m.admin.gateScanNext}
          </button>
          {state.outcome === "offline" && (
            <button type="button" className="btn btn-secondary" onClick={onAdmitAndFlag} style={{ height: 44 }}>
              {m.admin.gateAdmitAndFlag}
            </button>
          )}
          {state.outcome === "cancelled" && (
            <Link href="/admin/tickets/venda-presencial" className="btn btn-secondary" style={{ height: 44 }}>
              {m.admin.bocaDeCaixa}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function RecentRow({ entry, locale, m }: { entry: RecentEntry; locale: Locale; m: Messages }) {
  const { tone, icon } = presentOutcome(entry.outcome);
  const Glyph = Icon[icon];
  const copy = outcomeCopy(entry.outcome, m);
  const toneVar = tone === "success" ? "success" : tone;

  return (
    <div className="gate-recent">
      <span
        className="gate-recent__mark"
        style={{ background: `var(--${toneVar}-soft)`, color: `var(--${toneVar})` }}
      >
        <Glyph size={14} stroke={2.4} aria-hidden="true" />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="gate-recent__code">{entry.code}</div>
        <div className="gate-recent__reason">{copy.short}</div>
      </div>
      <time className="gate-recent__time" dateTime={entry.at}>
        {timeOf(entry.at, locale)}
      </time>
    </div>
  );
}

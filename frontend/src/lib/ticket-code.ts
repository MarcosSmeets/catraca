/**
 * The QR payload formats the gate accepts, in one place.
 *
 * The backend takes two (see backend/internal/usecase/ticket/scan_ticket.go):
 *
 *   CATRACA-LIVE-<base64url>  a rotating signed payload — the primary format,
 *                             and what a fan's pass renders by default
 *   CATRACA-TK-<alnum>        a static legacy code, kept while old tickets
 *                             are still in circulation
 *
 * Two properties matter and are easy to get wrong:
 *
 *   1. A live payload is base64url. Its alphabet includes `-` and `_`, so a
 *      pattern of `[A-Za-z0-9]` rejects most real payloads.
 *   2. A live payload is case-sensitive. Uppercasing it breaks the HMAC and the
 *      server answers "expired" for a ticket that is perfectly valid.
 *
 * Only the legacy code may be normalised. Route every reader through
 * `classifyTicketCode` rather than re-deriving the rules at each call site.
 */

export const LIVE_PREFIX = "CATRACA-LIVE-";
export const LEGACY_PREFIX = "CATRACA-TK-";

const LIVE_RE = /^CATRACA-LIVE-[A-Za-z0-9_-]+$/;
const LEGACY_RE = /^CATRACA-TK-[A-Za-z0-9]+$/i;

export type TicketCodeKind = "live" | "legacy" | "foreign";

export interface ClassifiedTicketCode {
  kind: TicketCodeKind;
  /** Ready to send: legacy is upper-cased, live is preserved byte for byte. */
  code: string;
}

/**
 * Identifies a scanned or typed string.
 *
 * `foreign` means "decoded fine, but this is not a Catraca ticket" — a distinct
 * outcome from "nothing decoded". The gate screen must be able to tell an
 * operator which one happened; a silent discard reads as a broken camera.
 */
export function classifyTicketCode(raw: string): ClassifiedTicketCode {
  const trimmed = raw.trim();

  if (LIVE_RE.test(trimmed)) {
    return { kind: "live", code: trimmed };
  }

  const upper = trimmed.toUpperCase();
  if (LEGACY_RE.test(upper)) {
    return { kind: "legacy", code: upper };
  }

  return { kind: "foreign", code: trimmed };
}

/** True when the string is a ticket code this gate can submit. */
export function isTicketCode(raw: string): boolean {
  return classifyTicketCode(raw).kind !== "foreign";
}

/**
 * Keeps the manual field usable for both formats.
 *
 * Typing gets the legacy prefix for free, because that is the only format a
 * human enters by hand. A pasted live payload is left exactly as it arrived —
 * prefixing it would produce `CATRACA-TK-CATRACA-LIVE-…` and guarantee a
 * rejection.
 */
export function normalizeTicketCodeInput(next: string): string {
  const trimmed = next.trim();

  if (trimmed.toUpperCase().startsWith(LIVE_PREFIX)) return trimmed;
  if (next.startsWith(LEGACY_PREFIX)) return next;
  if (trimmed.length === 0) return LEGACY_PREFIX;

  // Backspacing into the prefix leaves a truncated copy of it ("CATRACA-T").
  // Restore it. A short string that is *not* part of the prefix is a pasted
  // bare code, and prefixing it is what the operator meant.
  // A pasted URL or any string with structure a bare code cannot have is left
  // alone, so the field reports "not a Catraca ticket" instead of inventing
  // `CATRACA-TK-https://…`.
  if (/[^A-Za-z0-9_-]/.test(trimmed)) return trimmed;

  const isTruncatedPrefix =
    trimmed.length < LEGACY_PREFIX.length &&
    LEGACY_PREFIX.toUpperCase().startsWith(trimmed.toUpperCase());
  if (isTruncatedPrefix) return LEGACY_PREFIX;

  const withoutPrefix = trimmed.replace(new RegExp(`^${LEGACY_PREFIX}`, "i"), "");
  return LEGACY_PREFIX + withoutPrefix;
}

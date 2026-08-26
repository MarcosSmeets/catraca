import { ApiError } from "@/lib/api";
import { MESSAGE_TO_CODE, PREFIX_TO_CODE } from "@/lib/api-error-codes";
import type { Messages } from "@/lib/i18n";

type ErrorCatalog = Messages["errors"];

const GENERIC_BY_STATUS: Record<number, keyof ErrorCatalog> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "BAD_REQUEST",
};

/**
 * Candidate codes for an API failure, most trustworthy first.
 *
 * The code the backend sent wins. The message lookup bridges responses produced
 * before the coded backend was deployed. The status fallback covers the rest.
 */
function candidateCodes(error: ApiError): Array<string | undefined> {
  return [
    error.code,
    MESSAGE_TO_CODE[error.message],
    PREFIX_TO_CODE.find(([prefix]) => error.message.startsWith(prefix))?.[1],
    GENERIC_BY_STATUS[error.status],
  ];
}

/**
 * Turns any thrown value into a sentence in the reader's language.
 *
 * Never surfaces `error.message` directly: that text is English-only server
 * copy, which is exactly the leak this replaces. A code the catalog does not
 * know falls back to the generic message for the status, never to raw English.
 */
export function resolveApiError(error: unknown, m: Messages): string {
  if (error instanceof ApiError) {
    const catalog = m.errors as Record<string, string | undefined>;
    for (const code of candidateCodes(error)) {
      if (code && catalog[code]) return catalog[code];
    }
    return m.errors.INTERNAL;
  }
  // A fetch that never reached the server rejects with TypeError.
  if (error instanceof TypeError) return m.errors.NETWORK;
  return m.errors.INTERNAL;
}

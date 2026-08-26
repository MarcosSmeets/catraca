import type { IconName } from "@/components/ui/Icon";
import type { FeedbackKind } from "@/lib/scanner-feedback";
import type { Messages } from "@/lib/i18n";

/**
 * Every way a gate scan can end.
 *
 * This is the single source of truth for how an outcome looks, sounds and reads.
 * It exists because those three used to be chosen in three different places, and
 * drifted: `already_used` played the mild warning tone while painting the screen
 * red, and `not_found` played the harsh tone while painting amber. An operator
 * who cannot trust the sound has to look at the screen for every fan, which
 * costs the throughput the audio layer was built to buy.
 */
export type ScanOutcome =
  | "valid"
  | "just_validated"
  | "already_used"
  | "cancelled"
  | "wrong_event"
  | "not_found"
  | "foreign_qr"
  | "offline";

/**
 * What the operator should physically do. This drives the sound, so the three
 * tones mean three actions rather than three severities of bad news.
 */
export type ScanAction = "admit" | "stop" | "retry";

export interface OutcomePresentation {
  action: ScanAction;
  tone: "success" | "danger" | "warn";
  sound: FeedbackKind;
  icon: IconName;
}

const ACTION_TONE: Record<ScanAction, OutcomePresentation["tone"]> = {
  admit: "success",
  stop: "danger",
  retry: "warn",
};

const ACTION_SOUND: Record<ScanAction, FeedbackKind> = {
  admit: "valid",
  stop: "invalid",
  retry: "warn",
};

/** One silhouette per outcome — never one per polarity. */
const OUTCOME_ICON: Record<ScanOutcome, IconName> = {
  valid: "check",
  just_validated: "clock",
  already_used: "userCheck",
  cancelled: "ticketOff",
  wrong_event: "calendar",
  not_found: "help",
  foreign_qr: "qrOff",
  offline: "cloudOff",
};

const OUTCOME_ACTION: Record<ScanOutcome, ScanAction> = {
  valid: "admit",
  // The operator's own double-tap. The fan is walking through right now.
  just_validated: "admit",
  already_used: "stop",
  cancelled: "stop",
  wrong_event: "stop",
  not_found: "retry",
  foreign_qr: "retry",
  offline: "retry",
};

export function presentOutcome(outcome: ScanOutcome): OutcomePresentation {
  const action = OUTCOME_ACTION[outcome];
  return {
    action,
    tone: ACTION_TONE[action],
    sound: ACTION_SOUND[action],
    icon: OUTCOME_ICON[outcome],
  };
}

export interface OutcomeCopy {
  /** Poster-scale verdict: what to do, in one or two words. */
  headline: string;
  /**
   * Two-word name for the outcome itself, for the recents rail. The headline
   * says what to do and collapses eight outcomes into three; this keeps them
   * apart in a log the operator scans sideways.
   */
  short: string;
  /** What happened. */
  detail: string;
  /** What to do about it. Absent only when the outcome needs no recovery. */
  recovery?: string;
}

/**
 * Copy per outcome. Every failure names both the problem and the way out —
 * telling an operator "already used" and stopping there leaves them explaining
 * an unexplained refusal to a person at the front of a queue.
 */
export function outcomeCopy(outcome: ScanOutcome, m: Messages): OutcomeCopy {
  switch (outcome) {
    case "valid":
      return {
        short: m.admin.gateShortValid,
        headline: m.admin.gateAdmit,
        detail: m.admin.gateAdmitDetail,
      };
    case "just_validated":
      return {
        short: m.admin.gateShortJustValidated,
        headline: m.admin.gateAdmit,
        detail: m.admin.gateJustValidatedDetail,
        recovery: m.admin.gateJustValidatedRecovery,
      };
    case "already_used":
      return {
        short: m.admin.gateShortAlreadyUsed,
        headline: m.admin.gateStop,
        detail: m.admin.gateAlreadyUsedDetail,
        recovery: m.admin.gateAlreadyUsedRecovery,
      };
    case "cancelled":
      return {
        short: m.admin.gateShortCancelled,
        headline: m.admin.gateStop,
        detail: m.admin.gateCancelledDetail,
        recovery: m.admin.gateCancelledRecovery,
      };
    case "wrong_event":
      return {
        short: m.admin.gateShortWrongEvent,
        headline: m.admin.gateStop,
        detail: m.admin.gateWrongEventDetail,
        recovery: m.admin.gateWrongEventRecovery,
      };
    case "not_found":
      return {
        short: m.admin.gateShortNotFound,
        headline: m.admin.gateRetry,
        detail: m.admin.gateNotFoundDetail,
        recovery: m.admin.gateNotFoundRecovery,
      };
    case "foreign_qr":
      return {
        short: m.admin.gateShortForeignQr,
        headline: m.admin.gateRetry,
        detail: m.admin.gateForeignQrDetail,
        recovery: m.admin.gateForeignQrRecovery,
      };
    case "offline":
      return {
        short: m.admin.gateShortOffline,
        headline: m.admin.gateRetry,
        detail: m.admin.gateOfflineDetail,
        recovery: m.admin.gateOfflineRecovery,
      };
  }
}

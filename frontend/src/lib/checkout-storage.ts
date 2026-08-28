/** Session key set when an order is created; read on `/checkout/success` to resolve the latest pending payment. */
export const PENDING_CHECKOUT_ORDER_ID_KEY = "catraca_pending_checkout_order_id";

/** Session key for the in-flight checkout draft (step + buyer form + PIX payload). */
export const CHECKOUT_DRAFT_KEY = "catraca_checkout_draft_v1";

export type CheckoutStep = "payment" | "confirm" | "pix";
export type CheckoutPaymentMethod = "PIX" | "CREDIT_CARD";

export interface CheckoutDraftForm {
  name: string;
  cpf: string;
  email: string;
  phone: string;
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  countryCode?: string;
}

export interface CheckoutDraftPix {
  payload: string;
  encodedImage: string;
  expirationDate?: string;
  orderId: string;
}

export interface CheckoutDraft {
  orderId: string;
  step: CheckoutStep;
  paymentMethod: CheckoutPaymentMethod;
  installments: number;
  form: CheckoutDraftForm;
  pixPayload?: CheckoutDraftPix;
}

export function readCheckoutDraft(): CheckoutDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CheckoutDraft;
  } catch {
    return null;
  }
}

export function writeCheckoutDraft(draft: CheckoutDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* quota or serialization errors are non-fatal */
  }
}

export function clearCheckoutDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

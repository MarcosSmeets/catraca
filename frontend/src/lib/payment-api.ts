import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type PaymentMethod = "PIX" | "CREDIT_CARD";

export interface PaymentCardInput {
  holderName: string;
  number: string;
  expiryMonth: string;
  expiryYear: string;
  ccv: string;
}

export interface CreatePaymentRequest {
  method: PaymentMethod;
  installments?: number;
  savedCardId?: string;
  card?: PaymentCardInput;
}

export interface CreatePaymentResponse {
  paymentId: string;
  status: string;
  method: PaymentMethod;
  amountCents: number;
  pixEncodedImage?: string;
  pixPayload?: string;
  pixExpirationDate?: string;
  cardBrand?: string;
  cardLast4?: string;
}

export async function createPayment(
  orderId: string,
  body: CreatePaymentRequest
): Promise<CreatePaymentResponse> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<CreatePaymentResponse>(`/orders/${orderId}/payment`, {
    method: "POST",
    body: JSON.stringify(body),
    accessToken: token,
  });
}

// regeneratePixPayment issues a new Asaas PIX charge for an order whose previous
// QR has expired. Returns 410 Gone (ApiError) if the seat reservation has also
// expired — caller should send the user back to /cart.
export async function regeneratePixPayment(orderId: string): Promise<CreatePaymentResponse> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<CreatePaymentResponse>(`/orders/${orderId}/payments/pix/regenerate`, {
    method: "POST",
    accessToken: token,
  });
}

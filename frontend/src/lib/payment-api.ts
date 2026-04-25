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

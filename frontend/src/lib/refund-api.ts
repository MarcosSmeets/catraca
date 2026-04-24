import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type RefundStatus = "REQUESTED" | "REVIEWING" | "APPROVED" | "REJECTED" | "REFUNDED";

export type RefundReason =
  | "event_cancelled"
  | "event_postponed"
  | "wrong_ticket"
  | "duplicate_purchase"
  | "cannot_attend"
  | "other";

export interface Refund {
  id: string;
  orderId: string;
  status: RefundStatus;
  reason: RefundReason;
  notes?: string;
  amountCents: number;
  evidenceUrl?: string;
  requestedAt: string;
  updatedAt: string;
  events: Array<{ status: RefundStatus; at: string }>;
}

export interface CreateRefundRequest {
  orderId: string;
  reason: RefundReason;
  notes?: string;
  evidenceUrl?: string;
}

async function listRefunds(): Promise<Refund[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Refund[]>("/me/refunds", { accessToken: token });
}

async function getRefundForOrder(orderId: string): Promise<Refund | null> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Refund | null>(`/me/orders/${orderId}/refund`, { accessToken: token });
}

async function createRefund(data: CreateRefundRequest): Promise<Refund> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Refund>("/me/refunds", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

export interface StatementEntry {
  id: string;
  kind: "purchase" | "refund" | "credit" | "fee";
  orderId?: string;
  description: string;
  amountCents: number;
  at: string;
  invoiceUrl?: string;
}

async function fetchStatement(): Promise<StatementEntry[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<StatementEntry[]>("/me/statement", { accessToken: token });
}

export function useRefunds() {
  return useQuery({ queryKey: ["refunds"], queryFn: listRefunds });
}

export function useRefundForOrder(orderId: string | undefined | null) {
  return useQuery({
    queryKey: ["refund-for-order", orderId],
    queryFn: () => getRefundForOrder(orderId as string),
    enabled: Boolean(orderId),
  });
}

export function useCreateRefund() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRefund,
    onSuccess: (refund) => {
      qc.invalidateQueries({ queryKey: ["refunds"] });
      qc.invalidateQueries({ queryKey: ["refund-for-order", refund.orderId] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useStatement() {
  return useQuery({ queryKey: ["statement"], queryFn: fetchStatement });
}

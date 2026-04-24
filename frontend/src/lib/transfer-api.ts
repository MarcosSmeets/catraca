import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type TransferStatus = "pending" | "accepted" | "rejected" | "cancelled" | "expired";

export interface Transfer {
  id: string;
  ticketId: string;
  senderName: string;
  senderId: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  status: TransferStatus;
  token: string;
  createdAt: string;
  acceptedAt?: string;
  event?: {
    homeTeam: string;
    awayTeam: string;
    startsAt: string;
    venueName: string;
    venueCity: string;
  };
  seat?: {
    section: string;
    row: string;
    number: string;
  };
}

export interface CreateTransferRequest {
  ticketId: string;
  recipientEmail?: string;
  recipientPhone?: string;
  message?: string;
}

export interface AcceptTransferRequest {
  token: string;
}

async function listMyTransfers(): Promise<{ sent: Transfer[]; received: Transfer[] }> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch("/me/transfers", { accessToken: token });
}

async function createTransfer(data: CreateTransferRequest): Promise<Transfer> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Transfer>("/me/transfers", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

async function cancelTransfer(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/me/transfers/${id}`, { method: "DELETE", accessToken: token });
}

async function fetchTransferByToken(token: string): Promise<Transfer> {
  return apiFetch<Transfer>(`/transfers/by-token/${token}`);
}

async function acceptTransfer(tokenParam: string): Promise<Transfer> {
  const auth = useAuthStore.getState().accessToken;
  return apiFetch<Transfer>(`/transfers/by-token/${tokenParam}/accept`, {
    method: "POST",
    accessToken: auth,
  });
}

export function useMyTransfers() {
  return useQuery({ queryKey: ["transfers"], queryFn: listMyTransfers });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTransfer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useCancelTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelTransfer,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["transfers"] }),
  });
}

export function useTransferByToken(token: string | undefined) {
  return useQuery({
    queryKey: ["transfer-token", token],
    queryFn: () => fetchTransferByToken(token as string),
    enabled: Boolean(token),
  });
}

export function useAcceptTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: acceptTransfer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

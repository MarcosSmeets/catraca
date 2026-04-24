import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface ReferralSummary {
  code: string;
  rewardCents: number;
  pendingCredits: number;
  earnedCents: number;
  invitedCount: number;
  convertedCount: number;
  referrals: Array<{
    id: string;
    name?: string;
    email?: string;
    status: "invited" | "signed_up" | "purchased";
    at: string;
  }>;
}

async function fetchReferralSummary(): Promise<ReferralSummary> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<ReferralSummary>("/me/referrals", { accessToken: token });
}

export function useReferralSummary() {
  return useQuery({ queryKey: ["referrals"], queryFn: fetchReferralSummary });
}

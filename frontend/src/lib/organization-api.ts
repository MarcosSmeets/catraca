import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "./api";
import { useAuthStore, type AuthUser } from "@/store/auth";
import { useAdminAuthStore } from "@/store/admin-auth";

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  countryCode: string;
  timeZone: string;
  defaultCurrency: string;
  subscriptionStatus: string;
}

export interface PayoutProfile {
  status: "pending" | "complete" | "rejected";
  complete: boolean;
  legalName: string;
  documentType: string;
  /** Last four characters of the document. The rest is stored only as a hash. */
  documentLast4: string;
  countryCode: string;
  currency: string;
}

export interface OrganizationWithPayout {
  organization: OrganizationSummary;
  payout: PayoutProfile;
}

export interface CreateOrganizationInput {
  organization: {
    name: string;
    slug?: string;
    countryCode: string;
    timeZone?: string;
    defaultCurrency?: string;
  };
  owner?: {
    name: string;
    email: string;
    password: string;
    cpf?: string;
    phone?: string;
  };
  payout?: PayoutIdentityInput;
}

export interface PayoutIdentityInput {
  legalName: string;
  documentType: string;
  document: string;
}

export interface CreateOrganizationResult {
  accessToken: string;
  user: AuthUser;
  organization: OrganizationSummary;
  payout: PayoutProfile;
}

/**
 * Creates the organization and its owner in one call.
 *
 * The path depends on who is asking: a visitor signs up from scratch, while
 * someone already signed in is promoted and keeps their account. Sending the
 * owner block on the authenticated path would be ignored by the server anyway,
 * so it is dropped here.
 */
export async function createOrganization(input: CreateOrganizationInput): Promise<CreateOrganizationResult> {
  const signedIn = useAuthStore.getState().user !== null;
  const path = signedIn ? "/me/organizations" : "/organizations/signup";
  const body = signedIn ? { ...input, owner: undefined } : input;
  return apiFetch<CreateOrganizationResult>(path, {
    method: "POST",
    body: JSON.stringify(body),
    accessToken: signedIn ? undefined : null,
  });
}

export const MY_ORGANIZATION_KEY = ["admin", "my-organization"] as const;

// The panel signs in separately from the marketplace, so every /admin call
// carries the admin token rather than the buyer token the same browser may also
// be holding.
function adminToken() {
  return useAdminAuthStore.getState().adminToken;
}

/**
 * Reads the caller's own organization and its payout profile in one request.
 *
 * Disabled for anyone the endpoint cannot answer: a platform admin carries no
 * tenant on its token, and an operator whose session predates the link to an
 * organization would only get a 400 back.
 */
export function useMyOrganization(enabled = true) {
  return useQuery({
    queryKey: MY_ORGANIZATION_KEY,
    queryFn: () =>
      apiFetch<OrganizationWithPayout>("/admin/organization", { accessToken: adminToken() }),
    enabled,
    retry: false,
    staleTime: 60 * 1000,
  });
}

export function useUpdateMyOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name?: string; timeZone?: string }) =>
      apiFetch<OrganizationWithPayout>("/admin/organization", {
        method: "PATCH",
        body: JSON.stringify(input),
        accessToken: adminToken(),
      }),
    onSuccess: (data) => queryClient.setQueryData(MY_ORGANIZATION_KEY, data),
  });
}

export function useUpdatePayoutProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PayoutIdentityInput) =>
      apiFetch<PayoutProfile>("/admin/organization/payout-profile", {
        method: "PUT",
        body: JSON.stringify(input),
        accessToken: adminToken(),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MY_ORGANIZATION_KEY }),
  });
}

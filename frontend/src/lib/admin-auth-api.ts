import { apiFetch } from "./api";
import type { AdminUser } from "@/store/admin-auth";

export interface AdminLoginResponse {
  accessToken: string;
  user: AdminUser;
}

export async function adminAuthLogin(email: string, password: string): Promise<AdminLoginResponse> {
  return apiFetch<AdminLoginResponse>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Opens the operator panel from the session the visitor already holds, so an
 * organizer coming from the storefront never types their password twice. The
 * backend re-reads the role from the database and mints a fresh token.
 */
export async function adminAuthSession(): Promise<AdminLoginResponse> {
  return apiFetch<AdminLoginResponse>("/admin/auth/session", { method: "POST" });
}

export async function adminAuthLogout(): Promise<void> {
  await apiFetch<void>("/admin/auth/logout", { method: "POST" });
}

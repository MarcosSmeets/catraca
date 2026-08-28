import { apiFetch } from "./api";
import type { AuthUser } from "@/store/auth";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  cpf: string;
  countryCode: "BR" | "ZA";
  referralCode?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

interface RefreshResponse {
  accessToken: string;
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function logout(accessToken: string | null): Promise<void> {
  return apiFetch<void>("/auth/logout", {
    method: "DELETE",
    accessToken,
  });
}

export async function refreshToken(): Promise<RefreshResponse> {
  return apiFetch<RefreshResponse>("/auth/refresh", {
    method: "POST",
    accessToken: null,
    _retry: true,
  });
}

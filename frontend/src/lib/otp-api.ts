import { apiFetch } from "./api";

export type OtpChannel = "email" | "sms";

export interface SendOtpRequest {
  channel: OtpChannel;
  purpose?: "signup" | "login" | "password_reset" | "action";
}

export interface SendOtpResponse {
  expiresInSeconds: number;
  maskedDestination: string;
}

export interface VerifyOtpRequest {
  code: string;
  purpose?: "signup" | "login" | "password_reset" | "action";
}

export interface VerifyOtpResponse {
  verified: boolean;
}

export async function sendOtp(data: SendOtpRequest): Promise<SendOtpResponse> {
  return apiFetch<SendOtpResponse>("/auth/otp/send", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  return apiFetch<VerifyOtpResponse>("/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

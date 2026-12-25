import { apiRequest } from "@/lib/api";

export type UserRole = "CUSTOMER" | "OWNER" | "ADMIN";
export type RegisterRole = "CUSTOMER" | "OWNER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  isBlocked?: boolean;
  createdAt?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: RegisterRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: AuthUser;
}

export interface MeResponse {
  success: boolean;
  user: AuthUser;
}

export function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function getCurrentUser(token: string): Promise<MeResponse> {
  return apiRequest<MeResponse>("/api/auth/me", {
    method: "GET",
    token,
  });
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string | null;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

export function updateCurrentUser(
  token: string,
  payload: UpdateProfilePayload
): Promise<UpdateProfileResponse> {
  return apiRequest<UpdateProfileResponse>("/api/auth/me", {
    method: "PATCH",
    token,
    body: payload,
  });
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

export function changeUserPassword(
  token: string,
  payload: ChangePasswordPayload
): Promise<ChangePasswordResponse> {
  return apiRequest<ChangePasswordResponse>("/api/auth/change-password", {
    method: "PATCH",
    token,
    body: payload,
  });
}
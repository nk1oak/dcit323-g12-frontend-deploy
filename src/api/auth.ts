import axios from "axios";
import { api } from "./client";

export type Role = "student" | "staff" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  department?: string;
}

interface AuthResponse {
  user: AuthUser;
  token: string;
}

// Attach (or remove) the login token on every request
export function setAuthToken(token: string | null) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/api/auth/login", { email, password });
  return data;
}

export async function registerRequest(input: RegisterInput) {
  const { data } = await api.post<AuthResponse>("/api/auth/register", input);
  return data;
}

export async function meRequest() {
  const { data } = await api.get<{ user: AuthUser }>("/api/auth/me");
  return data.user;
}

export async function logoutRequest() {
  await api.post("/api/auth/logout");
}

// Turns any request error into a message we can show the user
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const message = (err.response?.data as { message?: string } | undefined)?.message;
    return message ?? "Could not reach the server. Check your connection.";
  }
  return "Something went wrong. Please try again.";
}

import axiosClient, { type ApiResponse } from "../api/axiosClient";

export type AuthUser = { _id: string; email: string; name?: string };
type AuthResult = { user: AuthUser };

export async function register(name: string, email: string, password: string) {
  const response = await axiosClient.post<ApiResponse<AuthResult>>("/api/auth/register", { name, email, password });
  return response.data.data;
}

export async function login(email: string, password: string) {
  const response = await axiosClient.post<ApiResponse<AuthResult>>("/api/auth/login", { email, password });
  return response.data.data;
}

export async function getCurrentUser() {
  const response = await axiosClient.get<ApiResponse<AuthUser>>("/api/auth/me");
  return response.data.data;
}

export async function logout() {
  await axiosClient.post("/api/auth/logout");
}

import type { AuthUser } from "../services/authApi";

export const USER_KEY = "jdax_admin_user";
export const SESSION_EVENT = "jdax-session-change";

export function getValidToken(): string | null {
  return localStorage.getItem(USER_KEY) ? "cookie-session" : null;
}

export function saveSession(user: AuthUser) {
  if (!user?._id) throw new Error("Invalid session returned by server.");
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  sessionStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearSession() {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

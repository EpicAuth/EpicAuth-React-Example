import Cookies from "js-cookie";
import type { EpicAuthUserData } from "@epicauth/sdk";

export const AUTH_COOKIE_KEYS = {
  USER_INFO: "userInfo",
  IS_AUTHENTICATED: "isAuthenticated",
} as const;

const SESSION_KEY = "epicauth_session_id";
const COOKIE_TTL_DAYS = 7;

function cookieOptions(expires = COOKIE_TTL_DAYS): Cookies.CookieAttributes {
  return {
    expires,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

export function setSession(user: EpicAuthUserData, expires = COOKIE_TTL_DAYS): void {
  const opts = cookieOptions(expires);
  Cookies.set(AUTH_COOKIE_KEYS.USER_INFO, JSON.stringify(user), opts);
  Cookies.set(AUTH_COOKIE_KEYS.IS_AUTHENTICATED, "true", opts);
}

export function setSessionId(sessionId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    // storage disabled
  }
}

export function getSessionId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function getUser(): EpicAuthUserData | null {
  const raw = Cookies.get(AUTH_COOKIE_KEYS.USER_INFO);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as EpicAuthUserData;
  } catch {
    clearSession();
    return null;
  }
}

export function isAuthenticated(): boolean {
  return Cookies.get(AUTH_COOKIE_KEYS.IS_AUTHENTICATED) === "true" && getUser() !== null;
}

export function clearSession(): void {
  Cookies.remove(AUTH_COOKIE_KEYS.USER_INFO, { path: "/" });
  Cookies.set(AUTH_COOKIE_KEYS.IS_AUTHENTICATED, "false", cookieOptions());

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // storage disabled
    }
  }
}

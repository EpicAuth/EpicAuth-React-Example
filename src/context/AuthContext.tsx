"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import EpicAuth, {
  EpicAuthError,
  type Enable2faResult,
  type EpicAuthAppData,
  type EpicAuthUserData,
} from "@epicauth/sdk";
import { EpicAuthApp } from "@/lib/epicauth.config";
import {
  clearSession,
  getSessionId,
  getUser,
  isAuthenticated as hasAuthCookie,
  setSession,
  setSessionId,
} from "@/lib/auth-cookies";
import { getErrorMessage } from "@/lib/format";

interface AuthContextValue {
  isAuthenticated: boolean;
  user: EpicAuthUserData | null;
  epicauth: EpicAuth;
  appStats: Readonly<EpicAuthAppData> | null;
  loading: boolean;
  initError: string | null;
  login: (userData: EpicAuthUserData) => void;
  logout: () => Promise<void>;
  enable2FA: (code?: string) => Promise<Enable2faResult | boolean | void>;
  disable2FA: (code: string) => Promise<boolean | void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<EpicAuthUserData | null>(null);
  const [appStats, setAppStats] = useState<Readonly<EpicAuthAppData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const savedSessionId = getSessionId();
        const savedUser = hasAuthCookie() ? getUser() : null;

        if (savedSessionId && savedUser) {
          const valid = await EpicAuthApp.restoreAndVerify(
            { sessionId: savedSessionId, userData: savedUser },
            { reinitOnFail: true }
          );

          if (active) {
            if (valid) {
              setUser(savedUser);
              setIsAuthenticated(true);
            } else {
              clearSession();
              setUser(null);
              setIsAuthenticated(false);
            }
          }
        } else {
          if (!EpicAuthApp.initialized) {
            await EpicAuthApp.init();
          }
          if (active && savedUser) {
            setUser(savedUser);
            setIsAuthenticated(true);
          }
        }

        if (EpicAuthApp.initialized) {
          const stats = await EpicAuthApp.fetchStats();
          if (active) {
            setAppStats(stats ?? EpicAuthApp.appData);
            setInitError(null);
          }
        }
      } catch (err) {
        const message = getErrorMessage(err, "Failed to initialize EpicAuth.");
        console.error("[EpicAuth]", message);
        if (active) setInitError(message);
      } finally {
        if (active) setLoading(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback((userData: EpicAuthUserData) => {
    setSession(userData);
    const snapshot = EpicAuthApp.exportSession();
    if (snapshot?.sessionId) {
      setSessionId(snapshot.sessionId);
    }
    setUser(userData);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (EpicAuthApp.initialized) {
        await EpicAuthApp.logout();
      }
    } catch {
      EpicAuthApp.clearSession();
    } finally {
      clearSession();
      setUser(null);
      setIsAuthenticated(false);

      if (!EpicAuthApp.initialized) {
        try {
          await EpicAuthApp.init();
          setInitError(null);
        } catch {
          // handled on next request
        }
      }

      router.replace("/login");
    }
  }, [router]);

  const enable2FA = useCallback(async (code?: string) => {
    if (!EpicAuthApp.initialized) {
      throw new EpicAuthError("Session is not active. Please sign in again.");
    }
    return EpicAuthApp.enable2fa(code ? { code } : undefined);
  }, []);

  const disable2FA = useCallback(async (code: string) => {
    if (!EpicAuthApp.initialized) {
      throw new EpicAuthError("Session is not active. Please sign in again.");
    }
    return EpicAuthApp.disable2fa({ code });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        epicauth: EpicAuthApp,
        appStats,
        loading,
        initError,
        login,
        logout,
        enable2FA,
        disable2FA,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

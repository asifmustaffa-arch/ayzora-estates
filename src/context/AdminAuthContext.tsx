import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { vikarabadApiClient } from '../services/api/apiClient';
import type { AdminUser } from '../types/admin';

export interface LoginResult {
  ok: boolean;
  error?: string;
  rateLimited?: boolean;
}

interface AdminAuthContextValue {
  adminUser: AdminUser | null;
  isCheckingSession: boolean;
  isDevPreviewMode: boolean;
  failedAttempts: number;
  lockoutUntil: number | null;
  loginWithPassword: (password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
}

const AdminAuthContext =
  createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [adminUser, setAdminUser] =
    useState<AdminUser | null>(null);

  const [isCheckingSession, setIsCheckingSession] =
    useState(true);

  const [failedAttempts, setFailedAttempts] =
    useState(0);

  const [lockoutUntil, setLockoutUntil] =
    useState<number | null>(null);

  // Verify existing server session
  const verifySession = useCallback(async () => {
    setIsCheckingSession(true);

    try {
      const res =
        await vikarabadApiClient.verifyAdminSession();

      if (
        res.ok &&
        res.data &&
        res.data.role === 'admin' &&
        res.data.authMode === 'server-session' &&
        res.data.expiresAt > Date.now()
      ) {
        setAdminUser(res.data);
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setIsCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  // Automatically expire administrator sessions
  useEffect(() => {
    if (!adminUser) return;

    const remainingMs =
      adminUser.expiresAt - Date.now();

    if (remainingMs <= 0) {
      setAdminUser(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setAdminUser(null);
    }, remainingMs);

    return () => window.clearTimeout(timer);
  }, [adminUser]);

  // Authenticate exclusively through the backend
  const loginWithPassword = useCallback(
    async (password: string): Promise<LoginResult> => {
      if (!password.trim()) {
        return {
          ok: false,
          error: 'Please enter your administrator password.',
        };
      }

      if (password.length < 12 || password.length > 256) {
        return {
          ok: false,
          error: 'Invalid administrator password.',
        };
      }

      try {
        const res =
          await vikarabadApiClient.loginAdmin(password);

        if (
          res.ok &&
          res.data &&
          res.data.role === 'admin' &&
          res.data.authMode === 'server-session' &&
          res.data.expiresAt > Date.now()
        ) {
          setFailedAttempts(0);
          setLockoutUntil(null);
          setAdminUser(res.data);

          return { ok: true };
        }

        setAdminUser(null);

        if (res.status === 429) {
          return {
            ok: false,
            rateLimited: true,
            error:
              res.error ??
              'Too many login attempts. Please try again later.',
          };
        }

        if (res.status === 401) {
          setFailedAttempts((previous) => previous + 1);
        }

        return {
          ok: false,
          error:
            res.error ??
            'Authentication failed. Please try again.',
        };
      } catch {
        setAdminUser(null);

        return {
          ok: false,
          error:
            'Authentication server unreachable. Please try again.',
        };
      }
    },
    [],
  );

  // Invalidate the server session before completing logout
  const logout = useCallback(async () => {
    try {
      const res =
        await vikarabadApiClient.logoutAdmin();

      if (!res.ok) {
        throw new Error('Logout failed.');
      }

      setAdminUser(null);
      setFailedAttempts(0);
      setLockoutUntil(null);
    } catch {
      window.alert(
        'Unable to securely log out. Please try again.',
      );
    }
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isCheckingSession,
        isDevPreviewMode: false,
        failedAttempts,
        lockoutUntil,
        loginWithPassword,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);

  if (!ctx) {
    throw new Error(
      'useAdminAuth must be used within AdminAuthProvider',
    );
  }

  return ctx;
}

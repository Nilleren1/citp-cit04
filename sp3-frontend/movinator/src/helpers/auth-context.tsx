import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { LoginDto, NewUserDto } from '../../../../sp2-backend/src/dto/types.ts';
import type { Session } from '../models.ts';
import * as auth from '../services/auth.ts';
import { isExpired } from './mappers.ts';

interface AuthValue {
  session: Session | null;
  isLoggedIn: boolean;
  /** True when the session ran out while the app was open, until the next login or dismissExpired. */
  sessionExpired: boolean;
  login: (c: LoginDto) => Promise<void>;
  signup: (d: NewUserDto) => Promise<void>;
  logout: () => Promise<void>;
  updateUsername: (username: string) => void;
  forget: () => void;
  dismissExpired: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

/** How often the session's expiry is checked while the app is open. */
const EXPIRY_CHECK_MS = 5000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(auth.loadSession);
  const [sessionExpired, setSessionExpired] = useState(false);

  // The token stops working at expiresAt (an hour after logging in). The API then rejects every
  // request that sends it, even the title and person lists, so log out as soon as it expires.
  // Checked against the clock every few seconds rather than with one long timer, because a timer
  // runs late after the computer has slept. loadSession drops a session that expired while the app was closed.
  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      if (!isExpired(session)) return;
      auth.clearSession();
      setSession(null);
      setSessionExpired(true);
    }, EXPIRY_CHECK_MS);
    return () => clearInterval(timer);
  }, [session]);

  const value: AuthValue = {
    session,
    isLoggedIn: session !== null,
    sessionExpired,
    login: async (c) => {
      setSession(await auth.login(c));
      setSessionExpired(false);
    },
    signup: async (d) => {
      setSession(await auth.signup(d));
      setSessionExpired(false);
    },
    logout: async () => {
      try { await auth.logout(); } catch { /* logged out on this device anyway */ }
      setSession(null);
    },
    updateUsername: (username) => {
      if (!session) return;
      const next = { ...session, username };
      auth.saveSession(next);
      setSession(next);
    },
    forget: () => { auth.clearSession(); setSession(null); },
    dismissExpired: () => setSessionExpired(false),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

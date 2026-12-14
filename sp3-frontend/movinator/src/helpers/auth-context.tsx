import { createContext, useContext, useState, type ReactNode } from 'react';
import type { LoginDto, NewUserDto } from '../../../../sp2-backend/src/dto/types.ts';
import type { Session } from '../models.ts';
import * as auth from '../services/auth.ts';

interface AuthValue {
  session: Session | null;
  isLoggedIn: boolean;
  login: (c: LoginDto) => Promise<void>;
  signup: (d: NewUserDto) => Promise<void>;
  logout: () => Promise<void>;
  updateUsername: (username: string) => void;
  forget: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(auth.loadSession);

  const value: AuthValue = {
    session,
    isLoggedIn: session !== null,
    login: async (c) => setSession(await auth.login(c)),
    signup: async (d) => setSession(await auth.signup(d)),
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
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
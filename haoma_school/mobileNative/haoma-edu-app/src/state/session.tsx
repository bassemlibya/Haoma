import React, { createContext, useContext, useMemo, useState } from 'react';
import { api, Session } from '../services/api';
import type { Child, Role } from '../data/types';

type Ctx = {
  session: Session | null; childId: string | null; child: Child | null;
  setChildId: (id: string) => void;
  signIn: (username: string, password: string, role: Role) => Promise<void>;
  signOut: () => void;
};
const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [childId, setChildId] = useState<string | null>(null);
  const value = useMemo<Ctx>(() => ({
    session, childId, setChildId,
    child: session?.children.find((c) => c.id === childId) ?? null,
    signIn: async (u, p, role) => { const s = await api.login(u, p, role); setSession(s); setChildId(s.children[0]?.id ?? null); },
    signOut: () => { setSession(null); setChildId(null); }
  }), [session, childId]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
export const useSession = () => { const v = useContext(SessionCtx); if (!v) throw new Error('SessionProvider missing'); return v; };

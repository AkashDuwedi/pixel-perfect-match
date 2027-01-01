// Who is signed in on this phone: the shared Vedaalay account plus its saved name, role and school.
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { ApiError, getMe, type GetMeOutput } from "./api.gen";
import { signIn as authSignIn, signOut as authSignOut, useSession } from "./supabase-auth";

export type SessionStatus = "loading" | "signedOut" | "ready" | "error";

interface SessionValue {
  status: SessionStatus;
  me: GetMeOutput | null;
  /** Why the last account was signed out, shown on the sign-in screen. */
  notice: string | null;
  /** Resolves to a plain-language problem, or null when sign-in worked. */
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  retry: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const userId = session?.user.id ?? null;
  const [me, setMe] = useState<GetMeOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) {
      setMe(null);
      setFailed(false);
      return;
    }
    let cancelled = false;
    setFailed(false);
    getMe()
      .then(async (profile) => {
        if (cancelled) return;
        if (profile.accessMessage) {
          setNotice(profile.accessMessage);
          await authSignOut();
          return;
        }
        setMe(profile);
      })
      .catch(async (error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          setNotice("This account isn't set up on Vedaalay yet. Contact your school admin.");
          await authSignOut();
          return;
        }
        setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const signIn = useCallback(async (email: string, password: string) => {
    setNotice(null);
    try {
      await authSignIn(email.trim().toLowerCase(), password);
      return null;
    } catch (error) {
      const status = (error as { status?: number } | null)?.status;
      if (status === 400 || status === 401 || status === 422) {
        return "That email and password don't match a Vedaalay account.";
      }
      return "Couldn't reach Vedaalay. Check your connection and try again.";
    }
  }, []);

  const signOut = useCallback(async () => {
    setNotice(null);
    await authSignOut();
  }, []);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo<SessionValue>(() => {
    let status: SessionStatus = "loading";
    if (!loading) {
      if (!userId) status = "signedOut";
      else if (me && me.id === userId) status = "ready";
      else if (failed) status = "error";
    }
    return { status, me: status === "ready" ? me : null, notice, signIn, signOut, retry };
  }, [loading, userId, me, failed, notice, signIn, signOut, retry]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useAppSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useAppSession needs SessionProvider");
  return value;
}

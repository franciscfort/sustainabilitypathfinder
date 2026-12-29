import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/assessmentStorage";
import { PENDING_ASSESSMENT_KEY, POST_AUTH_KEY } from "@/lib/accountData";

// Read once, before the sign-in link details are removed from the address bar.
const initialUrl = typeof window !== "undefined" ? window.location.hash + window.location.search : "";
const arrivedFromRecoveryLink = /type=recovery/.test(initialUrl);
const arrivedFromAuthLink = /access_token=|[?&#]code=/.test(initialUrl) && !arrivedFromRecoveryLink;
export const cameFromRecoveryLink = () => arrivedFromRecoveryLink;

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeRemove(key: string) {
  try { localStorage.removeItem(key); } catch { /* storage blocked */ }
}

/** Attach the results this browser just saw to the signed-in account. */
async function claimPendingAssessment(): Promise<boolean> {
  const pending = safeGet(PENDING_ASSESSMENT_KEY);
  if (!pending) return false;
  const { data, error } = await supabase.rpc("claim_assessment", {
    _assessment_id: pending,
    _session_id: getSessionId(),
  });
  if (error) {
    console.error("Could not attach results to account:", error.message);
    return false;
  }
  safeRemove(PENDING_ASSESSMENT_KEY);
  return Boolean(data);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const handledUser = useRef<string | null>(null);
  const linkRedirectUsed = useRef(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;

  useEffect(() => {
    if (!userId) {
      handledUser.current = null;
      return;
    }
    if (handledUser.current === userId) return;
    handledUser.current = userId;

    claimPendingAssessment().then((claimed) => {
      if (claimed) queryClient.invalidateQueries({ queryKey: ["assessments"] });
    });

    // A password-reset link must stay on the new-password page.
    if (arrivedFromRecoveryLink) {
      safeRemove(POST_AUTH_KEY);
      return;
    }
    const wantsRedirect = safeGet(POST_AUTH_KEY) || (arrivedFromAuthLink && !linkRedirectUsed.current);
    if (wantsRedirect) {
      safeRemove(POST_AUTH_KEY);
      linkRedirectUsed.current = true;
      navigate("/dashboard", { replace: true });
    }
  }, [userId, navigate, queryClient]);

  const signOut = async () => {
    await supabase.auth.signOut();
    queryClient.clear();
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

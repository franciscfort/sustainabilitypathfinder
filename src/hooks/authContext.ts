import { createContext } from "react";
import type { Session, User } from "@supabase/supabase-js";

// Kept in its own file so the context object stays the same when the provider file is reloaded.
export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

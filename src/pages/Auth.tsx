import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { MailCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleButton } from "@/components/GoogleButton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { emailSchema } from "@/lib/validation";
import { POST_AUTH_KEY } from "@/lib/accountData";

type Mode = "signin" | "signup" | "forgot";

const passwordSchema = z.string().min(8, "Use at least 8 characters").max(72, "Password is too long");
const nameSchema = z.string().trim().min(1, "Please enter your name").max(120, "Name is too long");

function setPostAuth() {
  try { localStorage.setItem(POST_AUTH_KEY, "1"); } catch { /* storage blocked */ }
}

export default function Auth() {
  const { user, loading } = useAuth();
  const [params, setParams] = useSearchParams();
  const raw = params.get("mode");
  const mode: Mode = raw === "signup" || raw === "forgot" ? raw : "signin";
  const setMode = (m: Mode) => setParams(m === "signin" ? {} : { mode: m }, { replace: true });

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<{ email: string; kind: "confirm" | "reset" } | null>(null);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) return setError(emailResult.error.errors[0].message);
    const cleanEmail = emailResult.data;

    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSentTo({ email: cleanEmail, kind: "reset" });
        return;
      }

      if (mode === "signup") {
        const nameResult = nameSchema.safeParse(fullName);
        if (!nameResult.success) return setError(nameResult.error.errors[0].message);
        const pwResult = passwordSchema.safeParse(password);
        if (!pwResult.success) return setError(pwResult.error.errors[0].message);
        setPostAuth();
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: nameResult.data } },
        });
        if (error) throw error;
        if (!data.session) setSentTo({ email: cleanEmail, kind: "confirm" });
        return;
      }

      setPostAuth();
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw error;
      toast.success("Welcome back!");
    } catch (err: any) {
      try { localStorage.removeItem(POST_AUTH_KEY); } catch { /* storage blocked */ }
      const msg = String(err?.message ?? "");
      if (/invalid login credentials/i.test(msg)) setError("That email and password don't match. Please try again.");
      else if (/not confirmed/i.test(msg)) setError("Please confirm your email first. Check your inbox for our message.");
      else if (/already registered/i.test(msg)) setError("An account with this email already exists. Try signing in.");
      else if (/weak|pwned|leaked|compromised/i.test(msg)) setError("This password is too easy to guess or has appeared in a data leak. Please choose another.");
      else setError(msg || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back";
  const subtitle =
    mode === "signup"
      ? "Save your results and get your personal roadmap."
      : mode === "forgot"
        ? "Enter your email and we'll send you a link to choose a new password."
        : "Sign in to see your saved results and roadmap.";

  return (
    <>
      <Helmet>
        <title>{mode === "signup" ? "Create account" : "Sign in"} — Sustainability Pathfinder</title>
        <meta name="description" content="Sign in or create a free account to save your sustainability career results and follow your personal roadmap." />
      </Helmet>
      <section className="max-w-md mx-auto px-4 py-12">
        <Card className="shadow-card">
          <CardContent className="p-6 sm:p-8">
            {sentTo ? (
              <div className="text-center space-y-4">
                <MailCheck className="w-12 h-12 text-primary mx-auto" />
                <h1 className="text-2xl font-bold">Check your email</h1>
                <p className="text-sm text-muted-foreground">
                  {sentTo.kind === "confirm"
                    ? <>We sent a confirmation link to <strong>{sentTo.email}</strong>. Open it to finish creating your account. Your results will be waiting for you.</>
                    : <>If an account exists for <strong>{sentTo.email}</strong>, a link to choose a new password is on its way.</>}
                </p>
                <Button variant="outline" onClick={() => { setSentTo(null); setMode("signin"); }}>Back to sign in</Button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold mb-1">{title}</h1>
                <p className="text-sm text-muted-foreground mb-6">{subtitle}</p>

                {mode !== "forgot" && (
                  <>
                    <GoogleButton />
                    <div className="flex items-center gap-3 my-5 text-xs text-muted-foreground">
                      <div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" />
                    </div>
                  </>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {mode === "signup" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="full-name">Full name</Label>
                      <Input id="full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
                  </div>
                  {mode !== "forgot" && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                        {mode === "signin" && (
                          <button type="button" onClick={() => { setError(""); setMode("forgot"); }} className="text-xs text-primary hover:underline">
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <Input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} />
                      {mode === "signup" && <p className="text-xs text-muted-foreground">At least 8 characters.</p>}
                    </div>
                  )}
                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" variant="hero" className="w-full" disabled={busy}>
                    {busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
                  </Button>
                </form>

                <p className="text-sm text-muted-foreground text-center mt-6">
                  {mode === "signup" ? (
                    <>Already have an account?{" "}<button type="button" className="text-primary font-medium hover:underline" onClick={() => { setError(""); setMode("signin"); }}>Sign in</button></>
                  ) : mode === "forgot" ? (
                    <button type="button" className="text-primary font-medium hover:underline" onClick={() => { setError(""); setMode("signin"); }}>Back to sign in</button>
                  ) : (
                    <>New here?{" "}<button type="button" className="text-primary font-medium hover:underline" onClick={() => { setError(""); setMode("signup"); }}>Create an account</button></>
                  )}
                </p>
                {mode === "signup" && (
                  <p className="text-xs text-muted-foreground text-center mt-3">
                    By creating an account you agree to our <Link to="/privacy" className="underline">Privacy Policy</Link>.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, cameFromRecoveryLink } from "@/hooks/useAuth";

export default function ResetPassword() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(/weak|pwned|leaked|compromised/i.test(error.message)
        ? "This password is too easy to guess or has appeared in a data leak. Please choose another."
        : error.message);
      return;
    }
    toast.success("Your password has been updated.");
    navigate("/dashboard", { replace: true });
  };

  const ready = !loading && user;

  return (
    <>
      <Helmet><title>Choose a new password — Sustainability Pathfinder</title></Helmet>
      <section className="max-w-md mx-auto px-4 py-12">
        <Card className="shadow-card">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold mb-1">Choose a new password</h1>
            {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
            {!loading && !user && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {cameFromRecoveryLink()
                    ? "This reset link has expired or was already used. Please request a new one."
                    : "Open the reset link from your email to choose a new password."}
                </p>
                <Link to="/auth?mode=forgot"><Button variant="outline">Send me a new link</Button></Link>
              </div>
            )}
            {ready && (
              <form onSubmit={handleSubmit} className="space-y-4 mt-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">New password</Label>
                  <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Repeat new password</Label>
                  <Input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} maxLength={72} />
                </div>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" variant="hero" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}

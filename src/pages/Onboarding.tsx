import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { countryOptions } from "@/lib/countryList";
import { educationLevels, genderOptions, isOnboardingComplete, profileCareerStages } from "@/lib/accountData";

export default function Onboarding() {
  const { user, loading } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("");
  const [education, setEducation] = useState("");
  const [stage, setStage] = useState("");
  const [gender, setGender] = useState("");
  const [consent, setConsent] = useState(false);
  const [nudges, setNudges] = useState(true);
  const [error, setError] = useState("");
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (prefilled || profileLoading || !user) return;
    setFullName(profile?.full_name ?? (user.user_metadata?.full_name as string) ?? (user.user_metadata?.name as string) ?? "");
    setCountry(profile?.country ?? "");
    setEducation(profile?.education_level ?? "");
    setStage(profile?.career_stage ?? "");
    setGender(profile?.gender ?? "");
    setConsent(Boolean(profile?.consent_research));
    setNudges(profile ? Boolean(profile.email_nudges) : true);
    setPrefilled(true);
  }, [profile, profileLoading, user, prefilled]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").upsert(
        {
          user_id: user!.id,
          full_name: fullName.trim().slice(0, 120) || null,
          country,
          education_level: education,
          career_stage: stage,
          gender: gender || null,
          consent_research: consent,
          email_nudges: nudges,
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast.success("Your profile is saved.");
      // Sends the welcome email once, in the first days of an account, if emails are on.
      if (nudges) supabase.functions.invoke("send-welcome-email").catch(() => undefined);
      navigate("/dashboard", { replace: true });
    },
    onError: () => setError("We couldn't save your profile. Please try again."),
  });

  if (!loading && !user) return <Navigate to="/auth" replace />;

  const editing = isOnboardingComplete(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim()) return setError("Please enter your name.");
    if (!country) return setError("Please choose your country.");
    if (!education) return setError("Please choose your education level.");
    if (!stage) return setError("Please choose your career stage.");
    save.mutate();
  };

  return (
    <>
      <Helmet><title>{editing ? "Edit your profile" : "Tell us about you"} — Sustainability Pathfinder</title></Helmet>
      <section className="max-w-xl mx-auto px-4 py-12">
        <Card className="shadow-card">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold mb-1">{editing ? "Edit your profile" : "Welcome! Tell us a little about you"}</h1>
            <p className="text-sm text-muted-foreground mb-6">This helps us shape your roadmap. It takes less than a minute.</p>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="ob-name">Full name</Label>
                <Input id="ob-name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} autoComplete="name" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ob-country">Country</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger id="ob-country"><SelectValue placeholder="Choose your country" /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {countryOptions.map((c) => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ob-education">Education level</Label>
                <Select value={education} onValueChange={setEducation}>
                  <SelectTrigger id="ob-education"><SelectValue placeholder="Choose your education level" /></SelectTrigger>
                  <SelectContent>
                    {educationLevels.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ob-stage">Career stage</Label>
                <Select value={stage} onValueChange={setStage}>
                  <SelectTrigger id="ob-stage"><SelectValue placeholder="Choose your career stage" /></SelectTrigger>
                  <SelectContent>
                    {profileCareerStages.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ob-gender">Gender <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger id="ob-gender"><SelectValue placeholder="Choose, or leave empty" /></SelectTrigger>
                  <SelectContent>
                    {genderOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
                <Checkbox id="ob-consent" checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
                <Label htmlFor="ob-consent" className="text-sm font-normal leading-snug">
                  I agree that my anonymised answers can be used in Pathfinder research reports.
                </Label>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
                <Checkbox id="ob-nudges" checked={nudges} onCheckedChange={(v) => setNudges(v === true)} className="mt-0.5" />
                <Label htmlFor="ob-nudges" className="text-sm font-normal leading-snug">
                  Email me career tips, progress reminders and Portfolio Sprint invitations. You can unsubscribe any time.
                </Label>
              </div>

              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" variant="hero" className="w-full" disabled={save.isPending}>
                {save.isPending ? "Saving…" : editing ? "Save changes" : "Continue to my dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

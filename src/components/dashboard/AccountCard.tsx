import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { codeToName } from "@/lib/countries";
import { educationLevels, profileCareerStages } from "@/lib/accountData";

export function AccountCard() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();

  const consent = useMutation({
    mutationFn: async (value: boolean) => {
      const { error } = await supabase.from("profiles").update({ consent_research: value }).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile", user?.id] }),
    onError: () => toast.error("We couldn't save that change. Please try again."),
  });

  const nudges = useMutation({
    mutationFn: async (value: boolean) => {
      const { error } = await supabase.from("profiles").update({ email_nudges: value }).eq("user_id", user!.id);
      if (error) throw error;
      return value;
    },
    onSuccess: (value) => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast.success(value ? "Email tips and reminders are on." : "Email tips and reminders are off.");
      // A welcome email only goes out in the first days of an account, and never twice.
      if (value) supabase.functions.invoke("send-welcome-email").catch(() => undefined);
    },
    onError: () => toast.error("We couldn't save that change. Please try again."),
  });

  const navigate = useNavigate();
  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.functions.invoke("delete-account", { body: { confirm: true } });
      if (error) throw error;
    },
    onSuccess: async () => {
      // The account no longer exists, so only this browser's sign-in needs clearing.
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      queryClient.clear();
      toast.success("Your account and data have been deleted.");
      navigate("/", { replace: true });
    },
    onError: () => toast.error("We couldn't delete your account. Please try again."),
  });

  const stage = profileCareerStages.find((s) => s.value === profile?.career_stage)?.label;
  const education = educationLevels.find((s) => s.value === profile?.education_level)?.label;

  return (
    <div>
      <h2 className="font-semibold mb-3 flex items-center gap-2"><UserRound className="w-5 h-5" />Your account</h2>
      <Card><CardContent className="p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-medium truncate">{profile?.full_name || "Your profile"}</div>
            <div className="text-sm text-muted-foreground truncate">{user?.email}</div>
            <div className="text-sm text-muted-foreground">
              {[profile?.country && codeToName(profile.country), education, stage].filter(Boolean).join(" · ")}
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/onboarding"><Button size="sm" variant="outline">Edit profile</Button></Link>
            <Button size="sm" variant="outline" onClick={signOut}>Sign out</Button>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
          <Switch
            id="consent-research"
            checked={Boolean(profile?.consent_research)}
            disabled={consent.isPending || !profile}
            onCheckedChange={(v) => consent.mutate(v)}
          />
          <Label htmlFor="consent-research" className="text-sm font-normal leading-snug">
            I agree that my anonymised answers can be used in Pathfinder research reports.
          </Label>
        </div>
        <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
          <Switch
            id="email-nudges"
            checked={Boolean(profile?.email_nudges)}
            disabled={nudges.isPending || !profile}
            onCheckedChange={(v) => nudges.mutate(v)}
          />
          <Label htmlFor="email-nudges" className="text-sm font-normal leading-snug">
            Send me career tips and Sprint updates by email. You can turn this off any time.
          </Label>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            Deleting your account removes your profile, saved results, skills, roadmap and wins for good.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="outline" className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={remove.isPending}>
                {remove.isPending ? "Deleting…" : "Delete my account and data"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account and data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes your profile, saved assessments, skill progress, roadmap and wins, and stops all emails. It cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my account</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => remove.mutate()}
                >
                  Yes, delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent></Card>
    </div>
  );
}

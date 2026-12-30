import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSkillProgress } from "@/hooks/useDashboardData";
import { skillLabel, skillStatusLabels, type SkillStatus } from "@/lib/accountData";
import { progressPercent } from "@/lib/dashboardInsights";
import { cn } from "@/lib/utils";

const next: Record<SkillStatus, SkillStatus> = { missing: "building", building: "have", have: "missing" };
const pill: Record<SkillStatus, string> = {
  have: "bg-primary text-primary-foreground",
  building: "bg-muted text-foreground",
  missing: "bg-missing text-missing-foreground",
};

export function SkillsTracker({ path }: { path: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data, isLoading } = useSkillProgress(path);

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: SkillStatus }) => {
      const { error } = await supabase.from("skill_progress").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skill-progress", user?.id, path] });
      queryClient.invalidateQueries({ queryKey: ["activity", user?.id] });
    },
    onError: () => toast.error("We couldn't save that change. Please try again."),
  });

  const have = data?.filter((s) => s.status === "have").length ?? 0;

  return (
    <Card className="h-full"><CardContent className="p-6">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-xl font-bold">Skill gap tracker</h2>
        <span className="text-xs">Tap a status to update it</span>
      </div>
      {isLoading && <p className="text-sm">Loading…</p>}
      {!isLoading && !data?.length && <p className="text-sm">Your skills for this path will appear here shortly.</p>}
      {data && data.length > 0 && (
        <>
          <p className="text-sm font-bold text-foreground mb-2">{have} of {data.length} skills ready</p>
          <Progress value={progressPercent(have, data.length)} className="h-2 mb-2" aria-label={`${have} of ${data.length} skills ready`} />
          <ul className="divide-y divide-border">
            {data.map((s) => {
              const status = (s.status as SkillStatus) in pill ? (s.status as SkillStatus) : "missing";
              return (
                <li key={s.id} className="py-3 flex items-center gap-4">
                  <span className="flex-1 text-sm text-foreground">{skillLabel(s.skill)}</span>
                  <button
                    type="button"
                    disabled={update.isPending}
                    onClick={() => update.mutate({ id: s.id, status: next[status] })}
                    aria-label={`${skillLabel(s.skill)}: ${skillStatusLabels[status]}. Tap to change`}
                    className={cn("w-24 shrink-0 rounded-full py-1.5 text-xs font-bold transition-opacity disabled:opacity-60", pill[status])}
                  >
                    {skillStatusLabels[status]}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs flex flex-wrap gap-x-4 gap-y-1">
            <span>Have: you already use it</span><span>Building: learning now</span><span>Missing: not started</span>
          </p>
        </>
      )}
    </CardContent></Card>
  );
}

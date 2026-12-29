import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { skillLabel, skillStatusLabels, type SkillStatus } from "@/lib/accountData";
import { cn } from "@/lib/utils";

const statuses: SkillStatus[] = ["have", "building", "missing"];

export function SkillsTracker({ path }: { path: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ["skill-progress", user?.id, path];

  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("skill_progress")
        .select("id, skill, status")
        .eq("path", path)
        .order("skill");
      if (error) throw error;
      return data ?? [];
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: SkillStatus }) => {
      const { error } = await supabase.from("skill_progress").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    onError: () => toast.error("We couldn't save that change. Please try again."),
  });

  const have = data?.filter((s) => s.status === "have").length ?? 0;

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2"><Target className="w-5 h-5" />Skills tracker</h3>
      <Card><CardContent className="p-4">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!isLoading && data?.length === 0 && <p className="text-sm text-muted-foreground">Your skills for this path will appear here shortly.</p>}
        {data && data.length > 0 && (
          <>
            <p className="text-xs text-muted-foreground mb-2">{have} of {data.length} skills in place</p>
            <ul className="divide-y divide-border">
              {data.map((s) => (
                <li key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <span className="flex-1 font-medium text-sm">{skillLabel(s.skill)}</span>
                  <div className="inline-flex rounded-lg border border-border overflow-hidden self-start" role="group" aria-label={`Status for ${skillLabel(s.skill)}`}>
                    {statuses.map((st) => (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={s.status === st}
                        disabled={update.isPending}
                        onClick={() => s.status !== st && update.mutate({ id: s.id, status: st })}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium transition-colors",
                          s.status === st
                            ? st === "have" ? "bg-primary text-primary-foreground" : st === "building" ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"
                            : "bg-card text-muted-foreground hover:bg-muted/60"
                        )}
                      >
                        {skillStatusLabels[st]}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent></Card>
    </div>
  );
}

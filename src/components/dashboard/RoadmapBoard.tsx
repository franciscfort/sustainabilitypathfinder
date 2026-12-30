import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useRoadmapTasks } from "@/hooks/useDashboardData";
import { taskPhases, taskTypeLabels, type TaskPhase, type TaskType } from "@/lib/accountData";
import { phaseFinishedBy, progressPercent } from "@/lib/dashboardInsights";
import { cn } from "@/lib/utils";

const phaseLabels: Record<TaskPhase, string> = { 30: "First 30 days", 60: "Days 31–60", 90: "Days 61–90" };

export function RoadmapBoard({ path }: { path: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const requested = Number(params.get("phase"));
  const phase: TaskPhase = taskPhases.includes(requested as TaskPhase) ? (requested as TaskPhase) : 30;

  const [title, setTitle] = useState("");
  const [type, setType] = useState<TaskType>("course");
  const [url, setUrl] = useState("");

  const { data, isLoading } = useRoadmapTasks(path);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["roadmap-tasks", user?.id, path] });
    queryClient.invalidateQueries({ queryKey: ["activity", user?.id] });
  };
  const fail = () => toast.error("We couldn't save that change. Please try again.");

  const toggle = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) => {
      const { error } = await supabase.from("roadmap_tasks").update({ done, done_at: done ? new Date().toISOString() : null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_result, { id, done }) => {
      const finished = done ? phaseFinishedBy(data ?? [], id) : null;
      if (finished) toast.success(`${phaseLabels[finished as TaskPhase] ?? "Phase"} complete. Well done, that's a real milestone!`);
      invalidate();
    },
    onError: fail,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("roadmap_tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: fail,
  });

  const add = useMutation({
    mutationFn: async () => {
      const cleanUrl = url.trim();
      const { error } = await supabase.from("roadmap_tasks").insert({ path, phase, title: title.trim(), type, url: cleanUrl || null });
      if (error) throw error;
    },
    onSuccess: () => { setTitle(""); setUrl(""); invalidate(); },
    onError: (e: any) => toast.error(/duplicate/i.test(e?.message ?? "") ? "That task is already on your roadmap." : "We couldn't add that task. Please try again."),
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Give your task a short title.");
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) return toast.error("Links should start with http:// or https://");
    add.mutate();
  };

  const all = data ?? [];
  const tasks = all.filter((t) => t.phase === phase);
  const doneCount = all.filter((t) => t.done).length;
  const percent = progressPercent(doneCount, all.length);

  return (
    <Card className="h-full"><CardContent className="p-6">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-xl font-bold">Your 30/60/90-day roadmap</h2>
        <span className="text-xs whitespace-nowrap">{doneCount} of {all.length} done</span>
      </div>
      <p className="text-sm font-bold text-foreground mb-2">{percent}% complete</p>
      <Progress value={percent} className="h-2 mb-4" aria-label={`Roadmap ${percent}% complete`} />

      <div className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1 mb-4" role="tablist" aria-label="Roadmap phase">
        {taskPhases.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === phase}
            onClick={() => setParams((prev) => { const n = new URLSearchParams(prev); n.set("phase", String(p)); return n; }, { replace: true, preventScrollReset: true })}
            className={cn("rounded-full py-2 text-xs sm:text-sm font-bold transition-colors", p === phase ? "bg-primary text-primary-foreground" : "text-foreground")}
          >
            {phaseLabels[p]}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm">Loading…</p>}
      {!isLoading && tasks.length === 0 && <p className="text-sm">No tasks here yet. Add one below.</p>}
      <ul className="space-y-2">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-start gap-3 rounded-xl bg-background p-3">
            <Checkbox id={`task-${t.id}`} checked={t.done} onCheckedChange={(v) => toggle.mutate({ id: t.id, done: v === true })} className="mt-0.5" />
            <div className="flex-1 min-w-0">
              <label htmlFor={`task-${t.id}`} className={cn("text-sm font-bold text-foreground cursor-pointer", t.done && "line-through opacity-60")}>{t.title}</label>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground">{taskTypeLabels[t.type as TaskType] ?? t.type}</span>
                {t.url && (
                  <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-foreground inline-flex items-center gap-1 hover:underline">
                    Open link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
            <button onClick={() => remove.mutate(t.id)} className="p-1 hover:text-destructive" aria-label={`Remove task: ${t.title}`}>
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-bold text-foreground">Add your own task</summary>
        <form onSubmit={handleAdd} className="mt-3 grid gap-2 sm:grid-cols-2">
          <Input className="sm:col-span-2" aria-label="New task title" placeholder={`Task for ${phaseLabels[phase].toLowerCase()}`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
            <SelectTrigger aria-label="Task type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.keys(taskTypeLabels) as TaskType[]).map((t) => <SelectItem key={t} value={t}>{taskTypeLabels[t]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input aria-label="Link (optional)" placeholder="Link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} maxLength={500} />
          <Button type="submit" variant="outline" className="sm:col-span-2 rounded-full font-bold" disabled={add.isPending}><Plus className="w-4 h-4" />Add task</Button>
        </form>
      </details>

      <p className="mt-4 text-xs">Tasks change when you switch your focus path. Tick them off as you go; progress is saved to your account.</p>
    </CardContent></Card>
  );
}

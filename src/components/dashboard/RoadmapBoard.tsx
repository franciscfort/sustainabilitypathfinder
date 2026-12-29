import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, Plus, Route, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { taskPhases, taskTypeLabels, type TaskPhase, type TaskType } from "@/lib/accountData";
import { cn } from "@/lib/utils";

export function RoadmapBoard({ path }: { path: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ["roadmap-tasks", user?.id, path];

  const [title, setTitle] = useState("");
  const [type, setType] = useState<TaskType>("course");
  const [phase, setPhase] = useState<TaskPhase>(30);
  const [url, setUrl] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("roadmap_tasks")
        .select("id, phase, title, type, url, done")
        .eq("path", path)
        .order("created_at")
        .order("id");
      if (error) throw error;
      return data ?? [];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });
  const fail = () => toast.error("We couldn't save that change. Please try again.");

  const toggle = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) => {
      const { error } = await supabase.from("roadmap_tasks").update({ done, done_at: done ? new Date().toISOString() : null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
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

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2"><Route className="w-5 h-5" />Your 30 / 60 / 90 day roadmap</h3>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {taskPhases.map((p) => {
          const tasks = (data ?? []).filter((t) => t.phase === p);
          const done = tasks.filter((t) => t.done).length;
          return (
            <Card key={p}><CardContent className="p-4">
              <div className="flex items-center justify-between mb-1">
                <div className="font-semibold">First {p} days</div>
                <div className="text-xs text-muted-foreground">{done} of {tasks.length} done</div>
              </div>
              <Progress value={tasks.length ? (done / tasks.length) * 100 : 0} className="h-1.5 mb-3" aria-label={`Progress for first ${p} days`} />
              {tasks.length === 0 && !isLoading && <p className="text-sm text-muted-foreground">No tasks yet. Add one below.</p>}
              <ul className="space-y-3">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-start gap-2">
                    <Checkbox
                      id={`task-${t.id}`}
                      checked={t.done}
                      onCheckedChange={(v) => toggle.mutate({ id: t.id, done: v === true })}
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`task-${t.id}`} className={cn("text-sm cursor-pointer", t.done && "line-through text-muted-foreground")}>{t.title}</label>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{taskTypeLabels[t.type as TaskType] ?? t.type}</span>
                        {t.url && (
                          <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-primary inline-flex items-center gap-1 hover:underline">
                            Open link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <button onClick={() => remove.mutate(t.id)} className="p-1 text-muted-foreground hover:text-destructive" aria-label={`Remove task: ${t.title}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent></Card>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="mt-4 grid gap-2 md:grid-cols-[1fr_150px_130px_1fr_auto] items-center">
        <Input aria-label="New task title" placeholder="Add your own task" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
          <SelectTrigger aria-label="Task type"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(Object.keys(taskTypeLabels) as TaskType[]).map((t) => <SelectItem key={t} value={t}>{taskTypeLabels[t]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={String(phase)} onValueChange={(v) => setPhase(Number(v) as TaskPhase)}>
          <SelectTrigger aria-label="Task phase"><SelectValue /></SelectTrigger>
          <SelectContent>
            {taskPhases.map((p) => <SelectItem key={p} value={String(p)}>{p} days</SelectItem>)}
          </SelectContent>
        </Select>
        <Input aria-label="Link (optional)" placeholder="Link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} maxLength={500} />
        <Button type="submit" variant="outline" disabled={add.isPending}><Plus className="w-4 h-4" />Add task</Button>
      </form>
    </div>
  );
}

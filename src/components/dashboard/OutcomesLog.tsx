import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOutcomes } from "@/hooks/useDashboardData";
import { outcomeTypes, type OutcomeType } from "@/lib/accountData";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const SHORT = 5;

export function OutcomesLog() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [type, setType] = useState<OutcomeType>("course_completed");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");

  const { data, isLoading } = useOutcomes();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["outcomes", user?.id] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("outcomes").insert({ type, date, note: note.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => { setNote(""); setDate(today()); setOpen(false); invalidate(); toast.success("Well done! Your win is logged."); },
    onError: () => toast.error("We couldn't save that win. Please try again."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("outcomes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: () => toast.error("We couldn't remove that win. Please try again."),
  });

  const label = (v: string) => outcomeTypes.find((o) => o.value === v)?.label ?? v;
  const wins = data ?? [];
  const shown = showAll ? wins : wins.slice(0, SHORT);

  return (
    <Card><CardContent className="p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold">My wins</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="rounded-full font-bold"><Plus className="w-4 h-4" />Log a win</Button>
          </DialogTrigger>
          <DialogContent className="scp-dash sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Log a win</DialogTitle>
              <DialogDescription>Finished a course, earned a certification, had an interview or landed a role? Add it here.</DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!date) return toast.error("Please choose a date.");
                if (date > today()) return toast.error("Please choose today or an earlier date.");
                add.mutate();
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="win-type">What happened?</Label>
                <Select value={type} onValueChange={(v) => setType(v as OutcomeType)}>
                  <SelectTrigger id="win-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {outcomeTypes.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="win-date">Date</Label>
                <Input id="win-date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="win-note">Note (optional)</Label>
                <Textarea id="win-note" rows={3} placeholder="e.g. Finished the GHG Protocol course" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
              </div>
              <Button type="submit" className="w-full rounded-full font-bold" disabled={add.isPending}>Save win</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && <p className="text-sm">Loading…</p>}
      {!isLoading && wins.length === 0 && (
        <p className="text-sm">Log a finished course, a certification, an interview or a new role to see your progress add up.</p>
      )}
      {shown.length > 0 && (
        <ol className="ml-1.5 border-l border-border space-y-5">
          {shown.map((o) => (
            <li key={o.id} className="relative pl-5 flex items-start gap-3">
              <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className="scp-label">{new Date(`${o.date}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "medium" })}</div>
                <div className="text-sm font-bold text-foreground">{label(o.type)}</div>
                {o.note && <div className="text-sm break-words">{o.note}</div>}
              </div>
              <button onClick={() => remove.mutate(o.id)} className="p-1 hover:text-destructive" aria-label={`Remove win: ${label(o.type)}`}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ol>
      )}
      {wins.length > SHORT && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 text-sm font-bold text-foreground hover:underline">
          {showAll ? "Show fewer" : `Show all ${wins.length} wins`}
        </button>
      )}
    </CardContent></Card>
  );
}

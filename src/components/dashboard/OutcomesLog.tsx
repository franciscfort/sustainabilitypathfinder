import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Award, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { outcomeTypes, type OutcomeType } from "@/lib/accountData";

const today = () => new Date().toISOString().slice(0, 10);

export function OutcomesLog() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ["outcomes", user?.id];
  const [type, setType] = useState<OutcomeType>("course_completed");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("outcomes")
        .select("id, type, note, date")
        .order("date", { ascending: false })
        .order("id")
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("outcomes").insert({ type, date, note: note.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => { setNote(""); invalidate(); toast.success("Well done! Outcome added."); },
    onError: () => toast.error("We couldn't add that outcome. Please try again."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("outcomes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: () => toast.error("We couldn't remove that outcome. Please try again."),
  });

  const label = (v: string) => outcomeTypes.find((o) => o.value === v)?.label ?? v;

  return (
    <div>
      <h2 className="font-semibold mb-3 flex items-center gap-2"><Award className="w-5 h-5" />Your outcomes</h2>
      <Card><CardContent className="p-4">
        <form
          onSubmit={(e) => { e.preventDefault(); if (!date) return toast.error("Please choose a date."); add.mutate(); }}
          className="grid gap-2 md:grid-cols-[190px_160px_1fr_auto] items-center"
        >
          <Select value={type} onValueChange={(v) => setType(v as OutcomeType)}>
            <SelectTrigger aria-label="Outcome type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {outcomeTypes.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input aria-label="Date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          <Input aria-label="Note (optional)" placeholder="Note (optional), e.g. GHG Protocol course" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
          <Button type="submit" variant="outline" disabled={add.isPending}><Plus className="w-4 h-4" />Add outcome</Button>
        </form>

        {isLoading && <p className="text-sm text-muted-foreground mt-4">Loading…</p>}
        {!isLoading && data?.length === 0 && (
          <p className="text-sm text-muted-foreground mt-4">Log a finished course, a certification, an interview or a new role here to see your progress add up.</p>
        )}
        {data && data.length > 0 && (
          <ul className="divide-y divide-border mt-4">
            {data.map((o) => (
              <li key={o.id} className="py-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{label(o.type)}</div>
                  {o.note && <div className="text-sm text-muted-foreground break-words">{o.note}</div>}
                </div>
                <div className="text-xs text-muted-foreground whitespace-nowrap pt-0.5">{new Date(`${o.date}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "medium" })}</div>
                <button onClick={() => remove.mutate(o.id)} className="p-1 text-muted-foreground hover:text-destructive" aria-label={`Remove outcome: ${label(o.type)}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent></Card>
    </div>
  );
}

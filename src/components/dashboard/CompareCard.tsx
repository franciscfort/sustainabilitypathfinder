import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { skillLabel, type TopMatch } from "@/lib/accountData";
import { compareAssessments } from "@/lib/dashboardInsights";

interface Side { date: string; matches: TopMatch[]; skills: string[] }
const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { dateStyle: "medium" });

/** Latest assessment against the previous one. */
export function CompareCard({ latest, previous }: { latest: Side; previous: Side }) {
  const { paths, gainedSkills } = compareAssessments(
    { matches: latest.matches.slice(0, 3), skills: latest.skills },
    { matches: previous.matches, skills: previous.skills },
  );
  return (
    <Card><CardContent className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
        <h2 className="text-xl font-bold">Compare with last time</h2>
        <span className="text-xs">{fmt(latest.date)} compared with {fmt(previous.date)}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="scp-label mb-2">Fit score change</p>
          <ul className="divide-y divide-border">
            {paths.map((p) => (
              <li key={p.pathId} className="py-3 flex items-center gap-3">
                <span className="flex-1 min-w-0 text-sm font-bold text-foreground">{p.path}</span>
                <span className="text-sm whitespace-nowrap">{p.previous == null ? "–" : `${p.previous}%`} → <span className="font-bold text-foreground">{p.fitScore}%</span></span>
                {p.change == null && <span className="w-20 shrink-0 rounded-full bg-muted py-1 text-center text-xs font-bold text-foreground">New</span>}
                {p.change != null && p.change > 0 && (
                  <span className="w-20 shrink-0 rounded-full bg-primary text-primary-foreground py-1 text-xs font-bold inline-flex items-center justify-center gap-1" aria-label={`Up ${p.change} points`}>
                    <ArrowUp className="w-3.5 h-3.5" />+{p.change}
                  </span>
                )}
                {p.change != null && p.change < 0 && (
                  <span className="w-20 shrink-0 rounded-full bg-missing text-missing-foreground py-1 text-xs font-bold inline-flex items-center justify-center gap-1" aria-label={`Down ${Math.abs(p.change)} points`}>
                    <ArrowDown className="w-3.5 h-3.5" />{p.change}
                  </span>
                )}
                {p.change === 0 && (
                  <span className="w-20 shrink-0 rounded-full bg-muted py-1 text-xs font-bold text-foreground inline-flex items-center justify-center gap-1" aria-label="No change">
                    <Minus className="w-3.5 h-3.5" />Same
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="scp-label mb-2">Skills that moved from Missing to Have</p>
          {gainedSkills.length === 0 ? (
            <p className="text-sm py-3">No new skills since last time yet. Keep going with your roadmap and retake the assessment when you've built one.</p>
          ) : (
            <ul className="flex flex-wrap gap-2 py-3">
              {gainedSkills.map((s) => (
                <li key={s} className="rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold">{skillLabel(s)}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </CardContent></Card>
  );
}

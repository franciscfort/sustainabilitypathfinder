import { useEffect, useRef } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { careerPaths } from "@/data/careerPaths";
import { careerPathsV2 } from "@/data/platform";
import type { CareerMatch } from "@/lib/careerMatcher";
import { buildSeedSkills, buildSeedTasks, buildTopMatches, isOnboardingComplete, type TopMatch } from "@/lib/accountData";
import { SkillsTracker } from "./SkillsTracker";
import { RoadmapBoard } from "./RoadmapBoard";
import { OutcomesLog } from "./OutcomesLog";
import { AccountCard } from "./AccountCard";

interface AssessmentRow {
  id: string;
  created_at: string;
  career_matches: unknown;
  top_matches: unknown;
  current_skills: string[];
}

function matchesOf(row: AssessmentRow): TopMatch[] {
  if (Array.isArray(row.top_matches) && row.top_matches.length) return row.top_matches as TopMatch[];
  return buildTopMatches(row.career_matches as CareerMatch[]);
}

export function AccountDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const [params, setParams] = useSearchParams();
  const seeded = useRef(new Set<string>());

  const { data: assessments, isLoading, error } = useQuery({
    queryKey: ["assessments", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assessments")
        .select("id, created_at, career_matches, top_matches, current_skills")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(10);
      if (error) throw error;
      return (data ?? []) as AssessmentRow[];
    },
  });

  const latest = assessments?.[0];
  const matches = latest ? matchesOf(latest) : [];
  const requested = params.get("path");
  const activePath = matches.find((m) => m.pathId === requested)?.pathId ?? matches[0]?.pathId ?? null;

  // First visit for a path: fill in starter tasks and skills from the path's existing content.
  useEffect(() => {
    if (!user || !activePath || !latest) return;
    const key = `${user.id}:${activePath}`;
    if (seeded.current.has(key)) return;
    seeded.current.add(key);
    (async () => {
      const [tasks, skills] = await Promise.all([
        supabase.from("roadmap_tasks").select("id", { count: "exact", head: true }).eq("path", activePath),
        supabase.from("skill_progress").select("id", { count: "exact", head: true }).eq("path", activePath),
      ]);
      if (!tasks.error && tasks.count === 0) {
        const rows = buildSeedTasks(activePath);
        if (rows.length) {
          await supabase.from("roadmap_tasks").upsert(rows, { onConflict: "user_id,path,phase,title", ignoreDuplicates: true });
          queryClient.invalidateQueries({ queryKey: ["roadmap-tasks", user.id, activePath] });
        }
      }
      if (!skills.error && skills.count === 0) {
        const rows = buildSeedSkills(activePath, latest.current_skills ?? []);
        if (rows.length) {
          await supabase.from("skill_progress").upsert(rows, { onConflict: "user_id,path,skill", ignoreDuplicates: true });
          queryClient.invalidateQueries({ queryKey: ["skill-progress", user.id, activePath] });
        }
      }
    })();
  }, [user, activePath, latest, queryClient]);

  if (!profileLoading && !isOnboardingComplete(profile)) return <Navigate to="/onboarding" replace />;

  const firstName = profile?.full_name?.trim().split(/\s+/)[0];

  return (
    <div className="space-y-10">
      {firstName && <p className="text-lg">Welcome back, <span className="font-semibold">{firstName}</span>.</p>}

      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold mb-4">Your matches</h2>
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">We couldn't load your results. Please refresh the page.</p>}
          {!isLoading && !error && !latest && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">You don't have saved results yet. Take the assessment and they'll appear here.</p>
              <Link to="/assessment"><Button variant="hero">Take the Assessment</Button></Link>
            </div>
          )}
          {latest && (
            <>
              <p className="text-xs text-muted-foreground mb-4">From your assessment on {new Date(latest.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</p>
              <div className="space-y-5">
                {matches.map((m) => {
                  const v2 = careerPathsV2.find((c) => c.slug === m.pathId);
                  const icon = v2?.icon ?? careerPaths.find((c) => c.id === m.pathId)?.icon ?? "🌱";
                  return (
                    <div key={m.pathId} className="flex items-start gap-3">
                      <div className="text-2xl">{icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="font-medium">{m.path}</div>
                          <div className="text-sm font-semibold text-primary whitespace-nowrap">{m.fitScore} / 100</div>
                        </div>
                        <Progress value={m.fitScore} className="h-2 my-2" aria-label={`Fit score for ${m.path}`} />
                        {m.reasons.length > 0 && (
                          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-0.5">
                            {m.reasons.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        )}
                        {v2 && <Link to={`/careers/${v2.slug}`} className="inline-block mt-2 text-sm font-medium text-primary hover:underline">View full career roadmap</Link>}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                {assessments && assessments.length > 1 ? (
                  <details className="text-sm">
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Earlier assessments ({assessments.length - 1})</summary>
                    <ul className="mt-2 space-y-1">
                      {assessments.slice(1).map((a) => {
                        const top = matchesOf(a)[0];
                        return (
                          <li key={a.id} className="text-muted-foreground">
                            {new Date(a.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })} — {top ? `${top.path} (${top.fitScore} / 100)` : "No match recorded"}
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                ) : <span />}
                <Link to="/assessment"><Button size="sm" variant="outline">Retake the assessment</Button></Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {activePath && matches.length > 0 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-semibold mb-2">Your plan for</h2>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Career path">
              {matches.map((m) => (
                <button
                  key={m.pathId}
                  role="tab"
                  aria-selected={m.pathId === activePath}
                  onClick={() => setParams((prev) => { const next = new URLSearchParams(prev); next.set("path", m.pathId); return next; }, { replace: true })}
                  className={
                    "px-3 py-1.5 rounded-full text-sm font-medium border transition-colors " +
                    (m.pathId === activePath ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground/80 border-border hover:bg-muted")
                  }
                >
                  {m.path}
                </button>
              ))}
            </div>
          </div>
          <RoadmapBoard path={activePath} />
          <SkillsTracker path={activePath} />
        </div>
      )}

      <OutcomesLog />
      <AccountCard />
    </div>
  );
}

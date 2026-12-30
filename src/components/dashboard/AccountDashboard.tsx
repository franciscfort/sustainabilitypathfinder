import { lazy, useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Linkedin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useActivityDates, useAssessments, useDashResources, useOutcomes, useRoadmapTasks, useSkillProgress, type AssessmentRow } from "@/hooks/useDashboardData";
import type { CareerMatch } from "@/lib/careerMatcher";
import { buildSeedSkills, buildTopMatches, isOnboardingComplete, skillLabel, strongTraits, type TopMatch } from "@/lib/accountData";
import { buildWhyMatched, countActiveDays, linkedInShareUrl, needsRetakeReminder, pickResources, progressPercent } from "@/lib/dashboardInsights";
import { cn } from "@/lib/utils";
import { LazySection } from "./LazySection";

// Everything below the first screen loads only when it is about to be seen.
const SkillsTracker = lazy(() => import("./SkillsTracker").then((m) => ({ default: m.SkillsTracker })));
const RoadmapBoard = lazy(() => import("./RoadmapBoard").then((m) => ({ default: m.RoadmapBoard })));
const NextStepCard = lazy(() => import("./FocusExtras").then((m) => ({ default: m.NextStepCard })));
const RecommendedResources = lazy(() => import("./FocusExtras").then((m) => ({ default: m.RecommendedResources })));
const OutcomesLog = lazy(() => import("./OutcomesLog").then((m) => ({ default: m.OutcomesLog })));
const CompareCard = lazy(() => import("./CompareCard").then((m) => ({ default: m.CompareCard })));
const AccountCard = lazy(() => import("./AccountCard").then((m) => ({ default: m.AccountCard })));

function matchesOf(row: AssessmentRow): TopMatch[] {
  if (Array.isArray(row.top_matches) && row.top_matches.length) return row.top_matches as TopMatch[];
  return buildTopMatches(row.career_matches as CareerMatch[]);
}

const pillButton = "rounded-full border-primary text-foreground font-bold hover:bg-muted hover:text-foreground";

export function AccountDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const seeded = useRef(new Set<string>());

  const { data: assessments, isLoading, error } = useAssessments();
  const latest = assessments?.[0];
  const matches = latest ? matchesOf(latest).slice(0, 3) : [];
  const focus = matches.find((m) => m.pathId === profile?.focus_path) ?? matches[0] ?? null;
  const focusPath = focus?.pathId ?? null;

  const { data: skills } = useSkillProgress(focusPath);
  const { data: tasks } = useRoadmapTasks(focusPath);
  const { data: outcomes } = useOutcomes();
  const { data: activity } = useActivityDates();
  const { data: resources } = useDashResources(focusPath);
  const [reportBusy, setReportBusy] = useState(false);
  const previous = assessments?.[1];

  const setFocus = useMutation({
    mutationFn: async (pathId: string) => {
      const { error } = await supabase.from("profiles").update({ focus_path: pathId }).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile", user?.id] }),
    onError: () => toast.error("We couldn't save your focus path. Please try again."),
  });

  // When a path becomes the focus: copy its roadmap template (first time only) and fill in its skill list.
  useEffect(() => {
    if (!user || !focusPath || !latest) return;
    const key = `${user.id}:${focusPath}`;
    if (seeded.current.has(key)) return;
    seeded.current.add(key);
    (async () => {
      const skillRows = buildSeedSkills(focusPath, latest.current_skills ?? []);
      const [copied, added] = await Promise.all([
        supabase.rpc("copy_roadmap_template", { _path: focusPath }),
        skillRows.length
          ? supabase.from("skill_progress").upsert(skillRows, { onConflict: "user_id,path,skill", ignoreDuplicates: true }).select("id")
          : Promise.resolve({ data: [] as { id: string }[], error: null }),
      ]);
      if (copied.error || added.error) seeded.current.delete(key);
      if (copied.data) queryClient.invalidateQueries({ queryKey: ["roadmap-tasks", user.id, focusPath] });
      if (added.data?.length) {
        queryClient.invalidateQueries({ queryKey: ["skill-progress", user.id, focusPath] });
        queryClient.invalidateQueries({ queryKey: ["activity", user.id] });
      }
    })();
  }, [user, focusPath, latest, queryClient]);

  // Remember that the person was here (at most twice a day), so "we miss you" emails only go to people who are away.
  const lastSeen = profile?.last_seen_at;
  useEffect(() => {
    if (!user || !lastSeen) return;
    if (Date.now() - new Date(lastSeen).getTime() < 12 * 60 * 60 * 1000) return;
    supabase.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("user_id", user.id)
      .then(({ error }) => { if (!error) queryClient.invalidateQueries({ queryKey: ["profile", user.id] }); });
  }, [user, lastSeen, queryClient]);

  if (!profileLoading && !isOnboardingComplete(profile)) return <Navigate to="/onboarding" replace />;

  const firstName = profile?.full_name?.trim().split(/\s+/)[0];
  const inputs = latest
    ? {
        traits: latest.personality_traits?.length ? latest.personality_traits : strongTraits((latest.personality_answers ?? {}) as Record<string, number>),
        skills: latest.current_skills ?? [],
        passions: latest.passion_areas ?? [],
      }
    : { traits: [], skills: [], passions: [] };

  const downloadReport = async () => {
    if (!latest || !focus || reportBusy) return;
    setReportBusy(true);
    try {
      const { buildReportPdf, downloadBlob } = await import("@/lib/reportPdf");
      const status = (wanted: string) => (skills ?? []).filter((s) => s.status === wanted).map((s) => skillLabel(s.skill));
      const blob = await buildReportPdf({
        name: profile?.full_name?.trim() ?? "",
        reportDate: new Date(),
        assessmentDate: new Date(latest.created_at),
        matches: matches.map((m) => ({ path: m.path, fitScore: m.fitScore, why: buildWhyMatched(m.pathId, inputs, m.reasons) })),
        focusPath: focus.path,
        skills: { have: status("have"), building: status("building"), missing: status("missing") },
        tasks: (tasks ?? []).map((t) => ({ phase: t.phase, title: t.title, done: t.done })),
        resources: pickResources(resources ?? [], focus.pathId, profile?.career_stage),
      });
      downloadBlob(blob, "my-sustainability-career-report.pdf");
    } catch {
      toast.error("We couldn't create your report. Please try again.");
    } finally {
      setReportBusy(false);
    }
  };

  const daysActive = countActiveDays([
    ...(assessments ?? []).map((a) => a.created_at),
    ...(outcomes ?? []).map((o) => o.created_at),
    ...(activity ?? []),
  ]);
  const tiles = [
    { value: matches[0] ? `${matches[0].fitScore}%` : "–", label: "Top match fit" },
    { value: skills ? String(skills.filter((s) => s.status === "building").length) : "–", label: "Skills in progress" },
    { value: tasks ? `${progressPercent(tasks.filter((t) => t.done).length, tasks.length)}%` : "–", label: "Roadmap progress" },
    { value: assessments ? String(daysActive) : "–", label: "Days active" },
  ];

  return (
    <>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="scp-label mb-2">My dashboard</p>
          <h1 className="text-3xl md:text-4xl font-bold">Welcome back{firstName ? `, ${firstName}` : ""}.</h1>
          <p className="mt-2 text-sm">
            {latest ? <>Last assessment {new Date(latest.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</> : "No assessment saved yet"}
            {focus && <> · Focus path: <span className="font-bold text-foreground">{focus.path}</span></>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start md:self-auto md:justify-end">
          <Link to="/assessment"><Button variant="outline" className={pillButton}>Retake assessment</Button></Link>
          {latest && focus && (
            <Button className="rounded-full font-bold" disabled={reportBusy || !skills || !tasks || !resources} onClick={downloadReport}>
              <Download className="w-4 h-4" />{reportBusy ? "Preparing…" : "Download my report"}
            </Button>
          )}
          {matches[0] && (
            <Button asChild variant="outline" className={pillButton}>
              <a href={linkedInShareUrl(matches[0].path)} target="_blank" rel="noopener noreferrer"><Linkedin className="w-4 h-4" />Share on LinkedIn</a>
            </Button>
          )}
        </div>
      </header>

      {latest && needsRetakeReminder(latest.created_at) && (
        <div className="rounded-2xl bg-muted px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3" role="status">
          <p className="text-sm text-foreground">
            <span className="font-bold">It's been a while.</span> Your last assessment was over 90 days ago. Retake it to see how far you've come; your earlier results stay saved.
          </p>
          <Link to="/assessment"><Button size="sm" className="rounded-full font-bold whitespace-nowrap">Retake assessment</Button></Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-muted px-5 py-4">
            <div className="text-3xl font-bold text-foreground">{t.value}</div>
            <div className="scp-label mt-1">{t.label}</div>
          </div>
        ))}
      </div>

      <section aria-labelledby="matches-heading">
        <h2 id="matches-heading" className="text-xl font-bold mb-4">Your top career matches</h2>
        {isLoading && <p className="text-sm">Loading…</p>}
        {error && <p className="text-sm text-destructive">We couldn't load your results. Please refresh the page.</p>}
        {!isLoading && !error && !latest && (
          <Card><CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm">You don't have saved results yet. Take the assessment and your matches will appear here.</p>
            <Link to="/assessment"><Button className="rounded-full font-bold">Take the assessment</Button></Link>
          </CardContent></Card>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          {matches.map((m, i) => {
            const isFocus = m.pathId === focusPath;
            return (
              <Card key={m.pathId} className={cn(isFocus && "border-2 border-primary")}>
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="scp-label">Match {i + 1}</span>
                    {isFocus && <span className="rounded-full bg-primary text-primary-foreground px-3 py-1 text-[11px] font-bold">Focus path</span>}
                  </div>
                  <h3 className="text-lg font-bold leading-snug">{m.path}</h3>
                  <div className="flex items-center gap-3 my-3">
                    <Progress value={m.fitScore} className="h-2 flex-1" aria-label={`Fit score for ${m.path}`} />
                    <span className="text-sm font-bold text-foreground">{m.fitScore}%</span>
                  </div>
                  <p className="text-sm leading-relaxed">
                    <span className="font-bold text-foreground">Why you matched: </span>
                    {buildWhyMatched(m.pathId, inputs, m.reasons)}
                  </p>
                  {!isFocus && (
                    <div className="mt-auto pt-4">
                      <Button variant="outline" size="sm" className={pillButton} disabled={setFocus.isPending} onClick={() => setFocus.mutate(m.pathId)}>
                        Set as my focus path
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {focusPath && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <LazySection id="skills" minHeight={320}><SkillsTracker path={focusPath} /></LazySection>
            <LazySection id="roadmap" minHeight={320}><RoadmapBoard path={focusPath} /></LazySection>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <LazySection minHeight={260}><NextStepCard path={focusPath} /></LazySection>
            <LazySection id="resources" minHeight={260}><RecommendedResources path={focusPath} careerStage={profile?.career_stage} /></LazySection>
          </div>
        </>
      )}

      {latest && previous && (
        <LazySection id="compare" minHeight={220}>
          <CompareCard
            latest={{ date: latest.created_at, matches: matchesOf(latest), skills: latest.current_skills ?? [] }}
            previous={{ date: previous.created_at, matches: matchesOf(previous), skills: previous.current_skills ?? [] }}
          />
        </LazySection>
      )}

      <LazySection minHeight={200}><OutcomesLog /></LazySection>
      <LazySection id="settings" minHeight={160}><AccountCard /></LazySection>
    </>
  );
}

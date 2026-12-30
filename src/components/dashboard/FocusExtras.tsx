import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useDashResources, useStarterProject } from "@/hooks/useDashboardData";
import { getPathTitle } from "@/lib/accountData";
import { pickResources } from "@/lib/dashboardInsights";

const SPRINT_URL = "https://scpportfolioprojects.com/";
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Starter portfolio project for the focus path, from the list the site owner edits. */
export function NextStepCard({ path }: { path: string }) {
  const title = getPathTitle(path);
  const { data: project } = useStarterProject(path);
  return (
    <div className="h-full rounded-2xl bg-primary text-primary-foreground p-6 flex flex-col">
      <div className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-70">Your next step · Starter project</div>
      <h2 className="mt-3 text-xl font-bold text-primary-foreground">{project?.title ?? `Start a small portfolio project in ${title}`}</h2>
      <p className="mt-3 text-sm text-primary-foreground/85">
        {project?.summary ?? "Pick one real problem in this field, work through it, and write up what you did so employers can see how you think."}
      </p>
      <p className="mt-3 text-sm font-bold opacity-70">
        {project?.est_hours ? `About ${project.est_hours} hours · ` : ""}Shows employers real work in {title}
      </p>
      <div className="mt-auto pt-6 flex flex-wrap gap-3">
        <a href={SPRINT_URL} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-primary-foreground text-primary px-5 py-2.5 text-sm font-bold">
          Start self-paced ($20)
        </a>
        <a href={SPRINT_URL} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-primary-foreground px-5 py-2.5 text-sm font-bold text-primary-foreground">
          Join the next Sprint cohort
        </a>
      </div>
    </div>
  );
}

export function RecommendedResources({ path, careerStage }: { path: string; careerStage?: string | null }) {
  const { data, isLoading, error } = useDashResources(path);
  const picks = pickResources(data ?? [], path, careerStage);
  return (
    <Card className="h-full"><CardContent className="p-6">
      <h2 className="text-xl font-bold mb-2">Recommended for you</h2>
      {isLoading && <p className="text-sm">Loading…</p>}
      {error && <p className="text-sm text-destructive">We couldn't load your resources. Please refresh the page.</p>}
      {!isLoading && !error && picks.length === 0 && <p className="text-sm">We're still gathering resources for this path. Browse the full library in the meantime.</p>}
      <ul className="divide-y divide-border">
        {picks.map((r) => (
          <li key={r.id}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 group">
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold text-foreground group-hover:underline">{r.title}</span>
                <span className="block text-xs">{capitalise(r.type)} · {capitalise(r.level)}</span>
              </span>
              <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-bold text-foreground">{r.cost === "free" ? "Free" : "Paid"}</span>
            </a>
          </li>
        ))}
      </ul>
      <Link to="/resources" className="inline-block mt-3 text-sm font-bold text-foreground hover:underline">Browse all resources</Link>
    </CardContent></Card>
  );
}

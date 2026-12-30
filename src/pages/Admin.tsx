import { Helmet } from "react-helmet-async";
import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { codeToName } from "@/lib/countries";
import { educationLevels, genderOptions, outcomeTypes, profileCareerStages } from "@/lib/accountData";

interface Row { label: string; count: number }
interface Stats {
  accounts: number; onboarded: number; research_consents: number;
  assessments_total: number; assessments_saved: number;
  tasks_total: number; tasks_done: number; outcomes_total: number;
  by_country: Row[]; by_career_stage: Row[]; by_gender: Row[]; by_education: Row[];
  by_top_path: Row[]; outcomes_by_type: Row[];
}

const lookup = (list: readonly { value: string; label: string }[]) => (v: string) => list.find((o) => o.value === v)?.label ?? v;

export default function Admin() {
  const { user, loading } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-stats", user?.id],
    enabled: Boolean(user),
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_admin_stats");
      if (error) throw error;
      return data as unknown as Stats;
    },
  });

  if (!loading && !user) return <Navigate to="/auth" replace />;

  return (
    <>
      <Helmet>
        <title>Admin overview — Sustainability Pathfinder</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="max-w-6xl mx-auto px-4 py-12 space-y-8">
        <header>
          <h1 className="text-3xl font-bold mb-2">Admin overview</h1>
          <p className="text-muted-foreground">Totals only. No individual answers are shown here.</p>
          {data && <Link to="/admin/content" className="inline-block mt-3 text-sm font-semibold text-primary hover:underline">Edit dashboard content (roadmap templates, resources, starter projects)</Link>}
        </header>

        {(loading || isLoading) && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && <Card><CardContent className="p-6 text-sm text-muted-foreground">This page is only available to the site owner.</CardContent></Card>}

        {data && (
          <>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              <Stat label="Accounts" value={data.accounts} />
              <Stat label="Finished onboarding" value={data.onboarded} />
              <Stat label="Research consents" value={data.research_consents} />
              <Stat label="Assessments (all)" value={data.assessments_total} />
              <Stat label="Assessments saved to accounts" value={data.assessments_saved} />
              <Stat label="Roadmap tasks done" value={`${data.tasks_done} / ${data.tasks_total}`} />
              <Stat label="Task completion" value={data.tasks_total ? `${Math.round((data.tasks_done / data.tasks_total) * 100)}%` : "–"} />
              <Stat label="Outcomes logged" value={data.outcomes_total} />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <Breakdown title="Top matched path (all assessments)" rows={data.by_top_path} />
              <Breakdown title="Accounts by country" rows={data.by_country} format={(v) => (/^[A-Z]{2}$/.test(v) ? codeToName(v) : v)} />
              <Breakdown title="Accounts by career stage" rows={data.by_career_stage} format={lookup(profileCareerStages)} />
              <Breakdown title="Accounts by education level" rows={data.by_education} format={lookup(educationLevels)} />
              <Breakdown title="Accounts by gender" rows={data.by_gender} format={lookup(genderOptions)} />
              <Breakdown title="Outcomes by type" rows={data.outcomes_by_type} format={lookup(outcomeTypes)} />
            </div>
          </>
        )}
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card><CardContent className="p-4">
      <div className="text-2xl font-bold">{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </CardContent></Card>
  );
}

function Breakdown({ title, rows, format }: { title: string; rows: Row[]; format?: (v: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Card><CardContent className="p-5">
      <h2 className="font-semibold mb-3">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
      <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {rows.map((r) => (
          <li key={r.label} className="text-sm">
            <div className="flex justify-between gap-3"><span className="truncate">{format ? format(r.label) : r.label}</span><span className="font-medium">{r.count.toLocaleString()}</span></div>
            <div className="h-1.5 rounded-full bg-muted mt-1"><div className="h-full rounded-full bg-primary" style={{ width: `${(r.count / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </CardContent></Card>
  );
}

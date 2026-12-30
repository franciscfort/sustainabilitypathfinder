import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { DashResource } from "@/lib/dashboardInsights";

export interface AssessmentRow {
  id: string;
  created_at: string;
  career_matches: unknown;
  top_matches: unknown;
  current_skills: string[] | null;
  passion_areas: string[] | null;
  personality_traits: string[] | null;
  personality_answers: unknown;
}

export function useAssessments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["assessments", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assessments")
        .select("id, created_at, career_matches, top_matches, current_skills, passion_areas, personality_traits, personality_answers")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(10);
      if (error) throw error;
      return (data ?? []) as AssessmentRow[];
    },
  });
}

export function useSkillProgress(path: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["skill-progress", user?.id, path],
    enabled: Boolean(user && path),
    queryFn: async () => {
      const { data, error } = await supabase.from("skill_progress").select("id, skill, status").eq("path", path!).order("skill");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRoadmapTasks(path: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["roadmap-tasks", user?.id, path],
    enabled: Boolean(user && path),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("roadmap_tasks")
        .select("id, phase, title, type, url, done")
        .eq("path", path!)
        .order("created_at")
        .order("id");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useOutcomes() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["outcomes", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("outcomes")
        .select("id, type, note, date, created_at")
        .order("date", { ascending: false })
        .order("id")
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
}

/** When the person ticked off tasks or updated skills, across all their paths (timestamps only). */
export function useActivityDates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["activity", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const [tasks, skills] = await Promise.all([
        supabase.from("roadmap_tasks").select("done_at").not("done_at", "is", null).order("done_at", { ascending: false }).limit(1000),
        supabase.from("skill_progress").select("updated_at").order("updated_at", { ascending: false }).limit(1000),
      ]);
      if (tasks.error) throw tasks.error;
      if (skills.error) throw skills.error;
      return [...(tasks.data ?? []).map((t) => t.done_at), ...(skills.data ?? []).map((s) => s.updated_at)];
    },
  });
}

/** Resources the site owner lists for this path, plus the ones that apply to every path. */
export function useDashResources(path: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["dash-resources", path],
    enabled: Boolean(user && path),
    queryFn: async () => {
      const query = supabase.from("resources").select("id, title, url, path, level, cost, type, pinned");
      const safe = /^[a-z0-9-]+$/.test(path!);
      const { data, error } = await (safe ? query.or(`path.eq.${path},path.is.null`) : query.is("path", null)).order("title").order("id").limit(300);
      if (error) throw error;
      return (data ?? []) as DashResource[];
    },
  });
}

export function useStarterProject(path: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["starter-project", path],
    enabled: Boolean(user && path),
    queryFn: async () => {
      const { data, error } = await supabase.from("starter_projects").select("id, title, summary, est_hours").eq("path", path!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

// Pure helpers and labels for accounts, saved results and the personal dashboard.
// Nothing here changes how careers are matched; it only reshapes results for saving and display.
import { careerPaths, skillLabels } from "@/data/careerPaths";
import { careerPathsV2, getCertById } from "@/data/platform";
import type { CareerMatch } from "@/lib/careerMatcher";

export const PENDING_ASSESSMENT_KEY = "pathfinder:pending-assessment";
export const POST_AUTH_KEY = "pathfinder:post-auth";

export interface TopMatch {
  pathId: string;
  path: string;
  fitScore: number;
  reasons: string[];
}

/** The matcher already scores out of 100; this only rounds and keeps it inside 0-100. */
export function toFitScore(score: number): number {
  if (typeof score !== "number" || !Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function buildTopMatches(matches: CareerMatch[] | null | undefined): TopMatch[] {
  return (matches ?? [])
    .filter((m) => m?.career?.id)
    .map((m) => ({
      pathId: m.career.id,
      path: m.career.title,
      fitScore: toFitScore(m.score),
      reasons: Array.isArray(m.matchReasons) ? m.matchReasons : [],
    }));
}

/** Traits the person rated 4 or 5. */
export function strongTraits(personality: Record<string, number>): string[] {
  return Object.entries(personality ?? {})
    .filter(([, v]) => v >= 4)
    .map(([k]) => k);
}

// ---- Profile ----
export const educationLevels = [
  { value: "secondary", label: "Secondary school" },
  { value: "diploma", label: "Diploma / vocational" },
  { value: "bachelors", label: "Bachelor's degree" },
  { value: "masters", label: "Master's degree" },
  { value: "doctorate", label: "Doctorate" },
  { value: "other", label: "Other" },
] as const;

export const profileCareerStages = [
  { value: "student", label: "Student" },
  { value: "early_career", label: "Early career" },
  { value: "career_switcher", label: "Career switcher" },
  { value: "mid_career", label: "Mid-career" },
  { value: "senior", label: "Senior" },
] as const;

export const genderOptions = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non-binary", label: "Non-binary" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
] as const;

export interface ProfileFields {
  full_name?: string | null;
  country?: string | null;
  education_level?: string | null;
  career_stage?: string | null;
}

/** Onboarding is finished once country, education level and career stage are filled in. */
export function isOnboardingComplete(p: ProfileFields | null | undefined): boolean {
  return Boolean(p && p.country && p.education_level && p.career_stage);
}

// ---- Roadmap tasks ----
export type TaskType = "course" | "certification" | "project" | "networking";
export type TaskPhase = 30 | 60 | 90;
export const taskTypeLabels: Record<TaskType, string> = {
  course: "Course",
  certification: "Certification",
  project: "Project",
  networking: "Networking",
};
export const taskPhases: TaskPhase[] = [30, 60, 90];

export interface SeedTask {
  path: string;
  phase: TaskPhase;
  title: string;
  type: TaskType;
  url: string | null;
}

export function inferTaskType(title: string): TaskType {
  const t = title.toLowerCase();
  if (/certif|credential|exam\b/.test(t)) return "certification";
  if (/network|connect|reach out|linkedin|join |community|mentor|informational|attend|apply|professionals/.test(t)) return "networking";
  if (/build|draft|write|create|publish|design|develop|portfolio|project|analy[sz]e|map |audit|prototype|mock|volunteer|conduct/.test(t)) return "project";
  return "course";
}

export function getPathTitle(pathId: string): string {
  return careerPaths.find((c) => c.id === pathId)?.title ?? careerPathsV2.find((c) => c.slug === pathId)?.name ?? pathId;
}

/** Starter 30/60/90 day tasks for a path, taken from the path's existing roadmap content. */
export function buildSeedTasks(pathId: string): SeedTask[] {
  const v2 = careerPathsV2.find((c) => c.slug === pathId);
  const title = getPathTitle(pathId);
  const groups: [TaskPhase, string[]][] = v2
    ? [
        [30, v2.roadmap.days1to30],
        [60, v2.roadmap.days31to60],
        [90, v2.roadmap.days61to90],
      ]
    : [
        [30, [`Complete an introductory course related to ${title}`, `Read three job descriptions for ${title} roles`]],
        [60, [`Start a small portfolio project in ${title}`, `Reach out to 5 professionals working in ${title}`]],
        [90, [`Publish your portfolio project`, `Apply to 10 roles in ${title}`]],
      ];

  const tasks: SeedTask[] = [];
  const seen = new Set<string>();
  for (const [phase, items] of groups) {
    for (const raw of items) {
      const t = raw.trim().slice(0, 200);
      const key = `${phase}:${t}`;
      if (!t || seen.has(key)) continue;
      seen.add(key);
      tasks.push({ path: pathId, phase, title: t, type: inferTaskType(t), url: null });
    }
  }

  const certId = v2?.certifications.beginner[0];
  const cert = certId ? getCertById(certId) : undefined;
  if (cert) {
    const t = `Earn: ${cert.name}`.slice(0, 200);
    if (!seen.has(`60:${t}`)) {
      tasks.push({ path: pathId, phase: 60, title: t, type: "certification", url: cert.url && /^https?:\/\//i.test(cert.url) ? cert.url : null });
    }
  }
  return tasks;
}

// ---- Skill progress ----
export type SkillStatus = "have" | "building" | "missing";
export const skillStatusLabels: Record<SkillStatus, string> = {
  have: "Have",
  building: "Building",
  missing: "Missing",
};

export function skillLabel(skill: string): string {
  return skillLabels[skill] ?? skill;
}

/** Starting skill list for a path: skills the person ticked are "have", the rest "missing". */
export function buildSeedSkills(pathId: string, skillsHave: string[]): { path: string; skill: string; status: SkillStatus }[] {
  const career = careerPaths.find((c) => c.id === pathId);
  if (!career) return [];
  const have = new Set(skillsHave ?? []);
  const all = Array.from(new Set([...career.requiredSkills, ...career.highDemandSkills]));
  return all.map((skill) => ({ path: pathId, skill, status: have.has(skill) ? "have" : "missing" }));
}

// ---- Outcomes ----
export const outcomeTypes = [
  { value: "course_completed", label: "Course completed" },
  { value: "certification", label: "Certification" },
  { value: "interview", label: "Interview" },
  { value: "internship", label: "Internship" },
  { value: "job", label: "Job" },
  { value: "freelance_gig", label: "Freelance gig" },
] as const;
export type OutcomeType = (typeof outcomeTypes)[number]["value"];

// Pure helpers and labels for accounts, saved results and the personal dashboard.
// Nothing here changes how careers are matched; it only reshapes results for saving and display.
import { careerPaths, skillLabels } from "@/data/careerPaths";
import { careerPathsV2 } from "@/data/platform";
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

export function getPathTitle(pathId: string): string {
  return careerPaths.find((c) => c.id === pathId)?.title ?? careerPathsV2.find((c) => c.slug === pathId)?.name ?? pathId;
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

const SKILL_TARGET = 8;
const SKILL_MAX = 10;

/**
 * Starting skill list for a path (aims for 6-10): the path's assessment skills first, where skills the
 * person ticked are "have", then the path's entry-level skills from the career library as "missing".
 */
export function buildSeedSkills(pathId: string, skillsHave: string[]): { path: string; skill: string; status: SkillStatus }[] {
  const career = careerPaths.find((c) => c.id === pathId);
  if (!career) return [];
  const have = new Set(skillsHave ?? []);
  const rows: { path: string; skill: string; status: SkillStatus }[] = Array.from(
    new Set([...career.requiredSkills, ...career.highDemandSkills]),
  ).map((skill) => ({ path: pathId, skill, status: have.has(skill) ? "have" : "missing" }));

  const v2 = careerPathsV2.find((c) => c.slug === pathId);
  if (v2) {
    const seen = new Set(rows.map((r) => skillLabel(r.skill).toLowerCase()));
    const extras = [...v2.skills.beginner.technical, ...v2.skills.intermediate.technical, ...v2.skills.beginner.soft];
    for (const name of extras) {
      if (rows.length >= SKILL_TARGET) break;
      const skill = name.trim().slice(0, 100);
      if (!skill || seen.has(skill.toLowerCase())) continue;
      seen.add(skill.toLowerCase());
      rows.push({ path: pathId, skill, status: "missing" });
    }
  }
  return rows.slice(0, SKILL_MAX);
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

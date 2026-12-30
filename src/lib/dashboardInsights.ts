// Pure helpers for the personal dashboard: the "why you matched" line and the stat tiles.
// Nothing here changes how careers are matched.
import { careerPaths, passionLabels, personalityLabels, skillLabels } from "@/data/careerPaths";

export interface MatchInputs {
  traits: string[];
  skills: string[];
  passions: string[];
}

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items[0] ?? "");
const shortSkill = (key: string) => (skillLabels[key] ?? key).replace(/\s*\(.*\)\s*$/, "");
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One or two sentences on why a path matched, built from the person's own traits, interests and skills. */
export function buildWhyMatched(pathId: string, inputs: MatchInputs, fallbackReasons: string[] = []): string {
  const career = careerPaths.find((c) => c.id === pathId);
  const fallback = fallbackReasons.slice(0, 2).map((r) => r.replace(/\.$/, "")).join(". ");
  const generic = fallback ? `${fallback}.` : "Your answers line up with the day-to-day work on this path.";
  if (!career) return generic;

  const trait = (inputs.traits ?? []).find((t) => career.personalityTraits.includes(t) && personalityLabels[t]);
  const passion = (inputs.passions ?? []).find((p) => career.passionAreas.includes(p) && passionLabels[p]);
  const skills = (inputs.skills ?? [])
    .filter((s) => career.requiredSkills.includes(s) || career.highDemandSkills.includes(s))
    .slice(0, 2)
    .map(shortSkill);

  const sentences: string[] = [];
  const traitPhrase = trait ? personalityLabels[trait].replace(/^I /, "you ") : "";
  if (traitPhrase && passion) sentences.push(`${capitalise(traitPhrase)}, and you chose ${passionLabels[passion]} as an interest.`);
  else if (traitPhrase) sentences.push(`${capitalise(traitPhrase)}.`);
  else if (passion) sentences.push(`You chose ${passionLabels[passion]} as an interest.`);
  if (skills.length) sentences.push(`You already bring ${list(skills)}.`);

  return sentences.length ? sentences.join(" ") : generic;
}

/** Number of different calendar days (in the person's own time zone) with at least one recorded action. */
export function countActiveDays(timestamps: (string | null | undefined)[]): number {
  const days = new Set<string>();
  for (const ts of timestamps) {
    if (!ts) continue;
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) continue;
    days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  }
  return days.size;
}

/** Whole-number percentage, 0 when there is nothing to count. */
export function progressPercent(done: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

// ---- Recommended resources ----
export type ResourceLevel = "beginner" | "intermediate" | "advanced";
export interface DashResource {
  id: string;
  title: string;
  url: string;
  path: string | null;
  level: string;
  cost: string;
  type: string;
  pinned: boolean;
}

const levelOrder: ResourceLevel[] = ["beginner", "intermediate", "advanced"];

/** Which resource level suits a career stage: mid-career gets intermediate, senior gets advanced, everyone else beginner. */
export function levelForStage(stage: string | null | undefined): ResourceLevel {
  if (stage === "mid_career") return "intermediate";
  if (stage === "senior") return "advanced";
  return "beginner";
}

/**
 * Resources for the dashboard: only those for the focus path (or for every path), "always show"
 * ones always included, the rest chosen by closeness to the person's level, and the list shown free first.
 */
export function pickResources(rows: DashResource[], path: string, stage: string | null | undefined, max = 6): DashResource[] {
  const want = levelOrder.indexOf(levelForStage(stage));
  const distance = (r: DashResource) => {
    const i = levelOrder.indexOf(r.level as ResourceLevel);
    return i < 0 ? levelOrder.length : Math.abs(i - want);
  };
  const cost = (r: DashResource) => (r.cost === "free" ? 0 : 1);
  const byFit = (a: DashResource, b: DashResource) => distance(a) - distance(b) || cost(a) - cost(b) || a.title.localeCompare(b.title);

  const seen = new Set<string>();
  const eligible = (rows ?? [])
    .filter((r) => r.url && (r.path === path || r.path == null))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || byFit(a, b))
    .filter((r) => (seen.has(r.url) ? false : (seen.add(r.url), true)));

  const pinned = eligible.filter((r) => r.pinned);
  const rest = eligible.filter((r) => !r.pinned).slice(0, Math.max(0, max - pinned.length));
  return [...pinned, ...rest].sort((a, b) => cost(a) - cost(b) || Number(b.pinned) - Number(a.pinned) || byFit(a, b));
}

// ---- Roadmap ----
/** The phase (30, 60 or 90) that becomes fully done when the given task is ticked, or null if tasks remain. */
export function phaseFinishedBy(tasks: { id: string; phase: number; done: boolean }[], taskId: string): number | null {
  const task = (tasks ?? []).find((t) => t.id === taskId);
  if (!task) return null;
  return tasks.filter((t) => t.phase === task.phase).every((t) => t.id === taskId || t.done) ? task.phase : null;
}

// ---- Retake and compare ----
export const RETAKE_REMINDER_DAYS = 90;

/** True once 90 days have passed since the last assessment. */
export function needsRetakeReminder(lastAssessment: string | null | undefined, now: Date = new Date()): boolean {
  if (!lastAssessment) return false;
  const then = new Date(lastAssessment).getTime();
  if (Number.isNaN(then)) return false;
  return now.getTime() - then >= RETAKE_REMINDER_DAYS * 24 * 60 * 60 * 1000;
}

export interface FitChange {
  pathId: string;
  path: string;
  fitScore: number;
  /** Fit score last time, or null when the path was not among the previous matches. */
  previous: number | null;
  /** Latest minus previous; null when there is nothing to compare with. */
  change: number | null;
}

type ScoredPath = { pathId: string; path: string; fitScore: number };

/** Latest assessment against the one before: fit score change per path, and skills gained since. */
export function compareAssessments(
  latest: { matches: ScoredPath[]; skills: string[] },
  previous: { matches: ScoredPath[]; skills: string[] },
): { paths: FitChange[]; gainedSkills: string[] } {
  const before = new Map((previous.matches ?? []).map((m) => [m.pathId, m.fitScore]));
  const paths = (latest.matches ?? []).map((m) => {
    const prev = before.has(m.pathId) ? before.get(m.pathId)! : null;
    return { pathId: m.pathId, path: m.path, fitScore: m.fitScore, previous: prev, change: prev == null ? null : m.fitScore - prev };
  });
  const had = new Set(previous.skills ?? []);
  const gainedSkills = Array.from(new Set(latest.skills ?? [])).filter((s) => !had.has(s));
  return { paths, gainedSkills };
}

// ---- Sharing ----
export function linkedInShareText(path: string): string {
  return `I just mapped my sustainability career path with the Sustainability Career Pathfinder. My top match: ${path}. Find yours at sustainabilitypathfinder.com`;
}

export function linkedInShareUrl(path: string): string {
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(linkedInShareText(path))}`;
}

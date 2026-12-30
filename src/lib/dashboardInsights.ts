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

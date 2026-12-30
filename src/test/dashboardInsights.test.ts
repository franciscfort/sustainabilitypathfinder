import { describe, it, expect } from "vitest";
import { careerPaths, skillLabels } from "@/data/careerPaths";
import { buildWhyMatched, compareAssessments, countActiveDays, levelForStage, linkedInShareText, needsRetakeReminder, phaseFinishedBy, pickResources, progressPercent, type DashResource } from "@/lib/dashboardInsights";

describe("why you matched", () => {
  const career = careerPaths[0];

  it("is built from the person's own traits and skills", () => {
    const skill = career.requiredSkills[0];
    const text = buildWhyMatched(career.id, { traits: [career.personalityTraits[0]], skills: [skill], passions: [] });
    expect(text).toContain((skillLabels[skill] ?? skill).replace(/\s*\(.*\)\s*$/, ""));
    expect(text).toMatch(/^You /);
    expect(text.split(". ").length).toBeLessThanOrEqual(2);
  });

  it("falls back to the saved reasons when nothing overlaps", () => {
    expect(buildWhyMatched(career.id, { traits: [], skills: [], passions: [] }, ["Your work style aligns well with this role"]))
      .toBe("Your work style aligns well with this role.");
  });
});

describe("stat tiles", () => {
  it("counts each active day once", () => {
    expect(countActiveDays(["2026-12-01T10:00:00Z", "2026-12-01T12:30:00Z", "2026-12-03T12:00:00Z", null, "not a date"])).toBe(2);
    expect(countActiveDays([])).toBe(0);
  });

  it("shows roadmap progress as a whole percentage", () => {
    expect(progressPercent(2, 9)).toBe(22);
    expect(progressPercent(0, 0)).toBe(0);
    expect(progressPercent(9, 9)).toBe(100);
  });
});

describe("recommended resources", () => {
  const r = (over: Partial<DashResource>): DashResource => ({
    id: Math.random().toString(36).slice(2), title: "T", url: `https://example.org/${Math.random()}`, path: "carbon-markets",
    level: "beginner", cost: "free", type: "course", pinned: false, ...over,
  });
  const ebook = r({ title: "Your Career in Sustainability 2026", path: null, cost: "paid", type: "ebook", pinned: true });
  const carbon = r({ title: "Africa Carbon Market Career Roadmap", path: "carbon-markets", cost: "paid", type: "roadmap", pinned: true });
  const many = Array.from({ length: 9 }, (_, i) => r({ title: `Course ${i}`, cost: i % 2 ? "paid" : "free" }));

  it("always includes the ebook, and the carbon roadmap only on the carbon markets path", () => {
    const rows = [...many, ebook, carbon, r({ title: "ESG only", path: "esg-reporting" })];
    const carbonPicks = pickResources(rows, "carbon-markets", "student").map((p) => p.title);
    expect(carbonPicks).toContain(ebook.title);
    expect(carbonPicks).toContain(carbon.title);
    expect(carbonPicks).not.toContain("ESG only");
    const esgPicks = pickResources(rows, "esg-reporting", "student").map((p) => p.title);
    expect(esgPicks).toEqual(expect.arrayContaining([ebook.title, "ESG only"]));
    expect(esgPicks).not.toContain(carbon.title);
  });

  it("shows at most 6, free first", () => {
    const picks = pickResources([...many, ebook, carbon], "carbon-markets", "student");
    expect(picks.length).toBe(6);
    const costs = picks.map((p) => p.cost);
    expect(costs).toEqual([...costs].sort((a, b) => (a === "free" ? 0 : 1) - (b === "free" ? 0 : 1)));
  });

  it("prefers the level that fits the career stage", () => {
    expect(levelForStage("student")).toBe("beginner");
    expect(levelForStage("career_switcher")).toBe("beginner");
    expect(levelForStage("mid_career")).toBe("intermediate");
    expect(levelForStage("senior")).toBe("advanced");
    const rows = [
      ...Array.from({ length: 6 }, (_, i) => r({ title: `Beginner ${i}` })),
      ...Array.from({ length: 6 }, (_, i) => r({ title: `Advanced ${i}`, level: "advanced" })),
    ];
    expect(pickResources(rows, "carbon-markets", "senior").every((p) => p.level === "advanced")).toBe(true);
    expect(pickResources(rows, "carbon-markets", "student").every((p) => p.level === "beginner")).toBe(true);
  });
});

describe("roadmap phase celebration", () => {
  const tasks = [
    { id: "a", phase: 30, done: true },
    { id: "b", phase: 30, done: false },
    { id: "c", phase: 60, done: false },
    { id: "d", phase: 60, done: false },
  ];
  it("reports the phase only when the ticked task is the last one left in it", () => {
    expect(phaseFinishedBy(tasks, "b")).toBe(30);
    expect(phaseFinishedBy(tasks, "c")).toBeNull();
    expect(phaseFinishedBy(tasks, "missing")).toBeNull();
  });
});

describe("retake reminder", () => {
  const now = new Date("2026-12-30T12:00:00Z");
  it("appears 90 days after the last assessment, not before", () => {
    expect(needsRetakeReminder("2026-10-02T12:00:00Z", now)).toBe(false); // 89 days
    expect(needsRetakeReminder("2026-10-01T12:00:00Z", now)).toBe(true); // 90 days
    expect(needsRetakeReminder(null, now)).toBe(false);
  });
});

describe("compare latest with previous", () => {
  const m = (pathId: string, fitScore: number) => ({ pathId, path: pathId, fitScore });
  it("shows the fit score change per path and skills gained", () => {
    const result = compareAssessments(
      { matches: [m("a", 90), m("b", 70), m("c", 60), m("d", 55)], skills: ["research", "finance", "design"] },
      { matches: [m("a", 82), m("b", 75), m("c", 60)], skills: ["research"] },
    );
    expect(result.paths.map((p) => p.change)).toEqual([8, -5, 0, null]);
    expect(result.paths[3].previous).toBeNull();
    expect(result.gainedSkills).toEqual(["finance", "design"]);
  });
});

describe("LinkedIn share", () => {
  it("uses the agreed text with the top match", () => {
    expect(linkedInShareText("Carbon Markets & Climate Finance")).toBe(
      "I just mapped my sustainability career path with the Sustainability Career Pathfinder. My top match: Carbon Markets & Climate Finance. Find yours at sustainabilitypathfinder.com",
    );
  });
});

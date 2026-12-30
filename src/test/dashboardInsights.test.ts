import { describe, it, expect } from "vitest";
import { careerPaths, skillLabels } from "@/data/careerPaths";
import { buildWhyMatched, countActiveDays, progressPercent } from "@/lib/dashboardInsights";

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

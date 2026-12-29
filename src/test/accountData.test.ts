import { describe, it, expect } from "vitest";
import { buildSeedSkills, buildSeedTasks, buildTopMatches, isOnboardingComplete, toFitScore } from "@/lib/accountData";
import { calculateCareerMatches } from "@/lib/careerMatcher";

describe("fit score", () => {
  it("stays between 0 and 100 as a whole number", () => {
    expect(toFitScore(73.6)).toBe(74);
    expect(toFitScore(-5)).toBe(0);
    expect(toFitScore(140)).toBe(100);
    expect(toFitScore(NaN)).toBe(0);
  });

  it("keeps the matcher's ranking and reasons", () => {
    const results = calculateCareerMatches({
      personality: { "data-analysis": 5, "structured-work": 4, "systems-thinking": 4 },
      passions: [],
      skills: ["data-analysis", "research"],
      careerStage: "student",
      experienceLevel: "beginner",
      currentGoal: "break-in",
    });
    const top = buildTopMatches(results.topCareers);
    expect(top.map((t) => t.pathId)).toEqual(results.topCareers.map((c) => c.career.id));
    expect(top[0].path).toBe(results.topCareers[0].career.title);
    expect(top[0].reasons).toEqual(results.topCareers[0].matchReasons);
    top.forEach((t) => {
      expect(t.fitScore).toBeGreaterThanOrEqual(0);
      expect(t.fitScore).toBeLessThanOrEqual(100);
    });
  });
});

describe("onboarding", () => {
  it("needs country, education level and career stage; gender is optional", () => {
    expect(isOnboardingComplete(null)).toBe(false);
    expect(isOnboardingComplete({ country: "NG", education_level: "bachelors", career_stage: null })).toBe(false);
    expect(isOnboardingComplete({ country: null, education_level: "bachelors", career_stage: "student" })).toBe(false);
    expect(isOnboardingComplete({ country: "NG", education_level: null, career_stage: "student" })).toBe(false);
    expect(isOnboardingComplete({ country: "NG", education_level: "bachelors", career_stage: "student" })).toBe(true);
  });
});

describe("starter roadmap and skills", () => {
  it("gives tasks in each of the 30, 60 and 90 day phases with allowed types", () => {
    const tasks = buildSeedTasks("esg-reporting");
    for (const phase of [30, 60, 90]) expect(tasks.some((t) => t.phase === phase)).toBe(true);
    tasks.forEach((t) => {
      expect(["course", "certification", "project", "networking"]).toContain(t.type);
      expect(t.title.length).toBeGreaterThan(0);
      expect(t.title.length).toBeLessThanOrEqual(200);
    });
    const keys = tasks.map((t) => `${t.phase}:${t.title}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("marks skills the person already has as have and the rest as missing", () => {
    const skills = buildSeedSkills("esg-reporting", ["research"]);
    expect(skills.length).toBeGreaterThan(0);
    skills.forEach((s) => expect(s.status).toBe(s.skill === "research" ? "have" : "missing"));
  });
});

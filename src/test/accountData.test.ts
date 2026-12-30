import { describe, it, expect } from "vitest";
import { buildSeedSkills, buildTopMatches, isOnboardingComplete, toFitScore } from "@/lib/accountData";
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

describe("starter skills", () => {
  it("marks skills the person already has as have and the rest as missing", () => {
    const skills = buildSeedSkills("esg-reporting", ["research"]);
    expect(skills.length).toBeGreaterThan(0);
    skills.forEach((s) => expect(s.status).toBe(s.skill === "research" ? "have" : "missing"));
  });

  it("lists 6 to 10 different skills for a path in the career library", () => {
    for (const path of ["esg-reporting", "carbon-markets", "climate-policy", "green-building"]) {
      const skills = buildSeedSkills(path, []);
      expect(skills.length).toBeGreaterThanOrEqual(6);
      expect(skills.length).toBeLessThanOrEqual(10);
      expect(new Set(skills.map((s) => s.skill)).size).toBe(skills.length);
    }
  });
});

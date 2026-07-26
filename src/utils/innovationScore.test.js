import { describe, it, expect } from "vitest";
import { computeInnovationScore } from "./innovationScore";

describe("computeInnovationScore", () => {
  it("returns 0–100 score with component breakdown", () => {
    const mine = [
      {
        ownerId: "u1",
        status: "Completed",
        annualHoursSaved: 100,
        citationCount: 10,
        adoptionCount: 2,
      },
    ];
    const all = [
      ...mine,
      {
        ownerId: "u2",
        status: "Approved",
        annualHoursSaved: 50,
        citationCount: 5,
        adoptionCount: 1,
      },
    ];
    const result = computeInnovationScore(mine, all);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.components.approved).toBe(1);
    expect(result.components.productivity).toBe(100);
  });
});

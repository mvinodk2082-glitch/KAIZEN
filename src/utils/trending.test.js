import { describe, it, expect } from "vitest";
import { computeTrendingScores } from "./trending";

describe("computeTrendingScores", () => {
  it("ranks higher citations and views above sparse activity", () => {
    const ranked = computeTrendingScores([
      {
        id: "a",
        citationCount: 30,
        viewCount: 400,
        adoptionCount: 5,
        commentCount: 20,
      },
      {
        id: "b",
        citationCount: 1,
        viewCount: 10,
        adoptionCount: 0,
        commentCount: 0,
      },
    ]);
    expect(ranked[0].id).toBe("a");
    expect(ranked[0].trendingScore).toBeGreaterThan(ranked[1].trendingScore);
  });

  it("returns empty for empty input", () => {
    expect(computeTrendingScores([])).toEqual([]);
  });
});

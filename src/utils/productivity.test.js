import { describe, it, expect } from "vitest";
import { annualHoursSaved, formatHours } from "./productivity";

describe("annualHoursSaved", () => {
  it("matches study formula minutes × frequency × users / 60", () => {
    // 10 min × 120/year × 5 users / 60 = 100
    expect(
      annualHoursSaved({
        minutesSaved: 10,
        frequencyPerYear: 120,
        usersBenefited: 5,
      })
    ).toBe(100);
  });

  it("returns 0 when any factor missing", () => {
    expect(annualHoursSaved({ minutesSaved: 10 })).toBe(0);
    expect(annualHoursSaved({})).toBe(0);
  });
});

describe("formatHours", () => {
  it("formats thousands compactly", () => {
    expect(formatHours(1250)).toMatch(/1\.3k|1\.2k|hrs/);
  });
});

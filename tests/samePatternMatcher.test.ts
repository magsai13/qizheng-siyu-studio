import { describe, expect, it } from "vitest";
import {
  findMatchingKnowledgePoints,
  findSamePatternCases,
} from "@/lib/matching/samePatternMatcher";
import {
  INITIAL_KNOWLEDGE_POINTS,
  INITIAL_SAMPLE_CHARTS,
  INITIAL_SAMPLE_FEEDBACKS,
} from "@/lib/seed/sampleData";

describe("Same-Pattern Matcher (同象不同验)", () => {
  it("matches multiple cases sharing combined tags with AND semantics", () => {
    const matches = findSamePatternCases(
      INITIAL_SAMPLE_CHARTS,
      INITIAL_SAMPLE_FEEDBACKS,
      {
        tags: ["#紫气守命", "#火星入夫妻"],
        ephemerisSource: "ALL",
      }
    );

    expect(matches.length).toBe(2);
    expect(matches.map((m) => m.chart.id)).toContain("chart-sample-a");
    expect(matches.map((m) => m.chart.id)).toContain("chart-sample-b");
  });

  it("strictly filters by ephemeris source to prevent mixing incompatible standards", () => {
    const moiraMatches = findSamePatternCases(
      INITIAL_SAMPLE_CHARTS,
      INITIAL_SAMPLE_FEEDBACKS,
      {
        tags: ["#金水相涵"],
        ephemerisSource: "Moira",
      }
    );

    expect(moiraMatches.length).toBe(1);
    expect(moiraMatches[0].chart.id).toBe("chart-sample-c");
  });

  it("maps clicked chart tags back to canonical Area 1 Knowledge Points", () => {
    const kps = findMatchingKnowledgePoints(INITIAL_KNOWLEDGE_POINTS, [
      "#紫气守命",
      "#火星入夫妻",
    ]);
    const tags = kps.map((k) => k.canonicalTag);
    expect(tags).toContain("#紫气守命");
    expect(tags).toContain("#火星入夫妻");
  });
});

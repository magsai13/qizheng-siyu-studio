import { describe, expect, it } from "vitest";
import { defaultEphemerisAdapter } from "@/lib/ephemeris/astronomyEngineAdapter";

describe("AstronomyEngineAdapter", () => {
  it("calculates all 11 Qizheng Siyu stars and 12 palaces deterministically", () => {
    const result = defaultEphemerisAdapter.calculateChart({
      date: "1992-05-18",
      time: "09:30",
      longitude: 121.47,
      latitude: 31.23,
      birthplace: "上海",
      calendarType: "gregorian",
      ephemerisSource: "Manual",
    });

    expect(result.palaces).toHaveLength(12);
    const totalStars = result.palaces.reduce((acc, p) => acc + p.stars.length, 0);
    expect(totalStars).toBe(11);
    expect(result.birthInfo.trueSolarTimeNote).toContain("真太阳时");
    expect(result.birthInfo.dayNight).toBe("day");
    expect(result.autoTags).toContain("#命宫与命度主");
  });
});

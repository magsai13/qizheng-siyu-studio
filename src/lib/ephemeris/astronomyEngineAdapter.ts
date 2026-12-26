import * as Astronomy from "astronomy-engine";
import {
  BRANCH_LORDS,
  BRANCH_MANSIONS,
  EARTHLY_BRANCHES,
  PALACE_ROLES,
} from "@/lib/seed/sampleData";
import {
  BirthInfo,
  EarthlyBranch,
  EphemerisSource,
  PalaceData,
  StarName,
  StarPlacement,
} from "@/types/domain";
import {
  EphemerisCalculationInput,
  EphemerisCalculationResult,
  EphemerisEngineAdapter,
} from "@/lib/ephemeris/adapter";
import { extractChartAutoTags } from "@/lib/parsers/tagExtractor";

const LUNAR_MANSIONS_28: Array<{ name: string; lord: StarName; startDeg: number; span: number }> = [
  { name: "角木蛟", lord: "木星", startDeg: 0, span: 12 },
  { name: "亢金龙", lord: "金星", startDeg: 12, span: 9 },
  { name: "氐土貉", lord: "土星", startDeg: 21, span: 16 },
  { name: "房日兔", lord: "太阳", startDeg: 37, span: 5 },
  { name: "心月狐", lord: "太阴", startDeg: 42, span: 6 },
  { name: "尾火虎", lord: "火星", startDeg: 48, span: 19 },
  { name: "箕水豹", lord: "水星", startDeg: 67, span: 10 },
  { name: "斗木獬", lord: "木星", startDeg: 77, span: 25 },
  { name: "牛金牛", lord: "金星", startDeg: 102, span: 7 },
  { name: "女土蝠", lord: "土星", startDeg: 109, span: 11 },
  { name: "虚日鼠", lord: "太阳", startDeg: 120, span: 9 },
  { name: "危月燕", lord: "太阴", startDeg: 129, span: 16 },
  { name: "室火猪", lord: "火星", startDeg: 145, span: 17 },
  { name: "壁水貐", lord: "水星", startDeg: 162, span: 9 },
  { name: "奎木狼", lord: "木星", startDeg: 171, span: 16 },
  { name: "娄金狗", lord: "金星", startDeg: 187, span: 12 },
  { name: "胃土雉", lord: "土星", startDeg: 199, span: 15 },
  { name: "昴日鸡", lord: "太阳", startDeg: 214, span: 11 },
  { name: "毕月乌", lord: "太阴", startDeg: 225, span: 17 },
  { name: "觜火猴", lord: "火星", startDeg: 242, span: 1 },
  { name: "参水猿", lord: "水星", startDeg: 243, span: 10 },
  { name: "井木犴", lord: "木星", startDeg: 253, span: 33 },
  { name: "鬼金羊", lord: "金星", startDeg: 286, span: 2 },
  { name: "柳土獐", lord: "土星", startDeg: 288, span: 13 },
  { name: "星日马", lord: "太阳", startDeg: 301, span: 6 },
  { name: "张月鹿", lord: "太阴", startDeg: 307, span: 17 },
  { name: "翼火蛇", lord: "火星", startDeg: 324, span: 19 },
  { name: "轸水蚓", lord: "水星", startDeg: 343, span: 17 },
];

// Standard mapping of tropical ecliptic signs (0° Aries = 戌, 30° Taurus = 酉, ... retrograde order in Qizheng)
const SIGN_INDEX_TO_BRANCH: EarthlyBranch[] = [
  "戌", // 0-30 Aries
  "酉", // 30-60 Taurus
  "申", // 60-90 Gemini
  "未", // 90-120 Cancer
  "午", // 120-150 Leo
  "巳", // 150-180 Virgo
  "辰", // 180-210 Libra
  "卯", // 210-240 Scorpio
  "寅", // 240-270 Sagittarius
  "丑", // 270-300 Capricorn
  "子", // 300-330 Aquarius
  "亥", // 330-360 Pisces
];

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function getAyanamsaOffset(source: EphemerisSource, year: number): number {
  if (source === "huangsidi-恒星今制") {
    return 23.85 + (year - 2000) * 0.01397; // Lahiri-style modern sidereal offset
  }
  if (source === "huangsidi-恒星古制") {
    return 20.5 + (year - 2000) * 0.01397; // Classical ancient sidereal reference
  }
  return 0; // Tropical (回归黄道 / Moira / Manual)
}

function lookupMansion(longitude: number): { name: string; lord: StarName; degreeInMansion: number } {
  // Align 180° Libra (辰宫) near 角木蛟/亢金龙 for classical Qizheng reference
  const shifted = normalizeDeg(longitude - 180);
  for (const m of LUNAR_MANSIONS_28) {
    if (shifted >= m.startDeg && shifted < m.startDeg + m.span) {
      return {
        name: m.name,
        lord: m.lord,
        degreeInMansion: Number((shifted - m.startDeg).toFixed(1)),
      };
    }
  }
  const fallback = LUNAR_MANSIONS_28[0];
  return { name: fallback.name, lord: fallback.lord, degreeInMansion: 0 };
}

function longitudeToBranch(longitude: number): { branch: EarthlyBranch; degreeInPalace: number } {
  const norm = normalizeDeg(longitude);
  const signIdx = Math.floor(norm / 30) % 12;
  return {
    branch: SIGN_INDEX_TO_BRANCH[signIdx],
    degreeInPalace: Number((norm % 30).toFixed(1)),
  };
}

function computeTrueSolarTime(timeStr: string, longitude: number): { adjustedMinutes: number; note: string; hour: number } {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr) || 12;
  const m = Number(mStr) || 0;
  // Standard China meridian 120°E: 4 minutes per degree of longitude
  const offsetMin = Math.round((longitude - 120) * 4);
  const totalMin = ((h * 60 + m + offsetMin) % 1440 + 1440) % 1440;
  const adjH = Math.floor(totalMin / 60);
  const adjM = totalMin % 60;
  const sign = offsetMin >= 0 ? "+" : "";
  const formatted = `${String(adjH).padStart(2, "0")}:${String(adjM).padStart(2, "0")}`;
  return {
    adjustedMinutes: totalMin,
    hour: adjH + adjM / 60,
    note: `真太阳时 ${formatted} (经度修正 ${sign}${offsetMin}分)`,
  };
}

function getEclipticLongitude(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Sun) {
    return normalizeDeg(Astronomy.SunPosition(date).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return normalizeDeg(Astronomy.EclipticGeoMoon(date).lon);
  }
  const vec = Astronomy.GeoVector(body, date, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDeg(ecl.elon);
}

/**
 * Classical Four Remainders (四余) mean astronomical formulas from J2000.0:
 * - 罗睺 (Ascending Lunar Node, retrograde ~18.61 yr)
 * - 计都 (Descending Lunar Node, 180° opposite Rahu)
 * - 月孛 (Mean Lunar Apogee / Lilith, direct ~8.85 yr)
 * - 紫气 (Classical 28-year direct cycle, Guo Lao Xing Zong reference)
 */
function computeFourRemainders(date: Date): Record<"紫气" | "月孛" | "罗睺" | "计都", number> {
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  const daysSinceJ2000 = (date.getTime() - j2000Ms) / 86400000;

  const rahu = normalizeDeg(125.04452 - 0.0529537648 * daysSinceJ2000);
  const ketu = normalizeDeg(rahu + 180);
  const yueBei = normalizeDeg(83.35324 + 0.1114040803 * daysSinceJ2000 + 180);
  const ziQi = normalizeDeg(195.0 + (360 / (28 * 365.2422)) * daysSinceJ2000);

  return { 紫气: ziQi, 月孛: yueBei, 罗睺: rahu, 计都: ketu };
}

export class AstronomyEngineAdapter implements EphemerisEngineAdapter {
  readonly name = "astronomy-engine (Tropical/Sidereal + Classical Four Remainders)";

  calculateChart(input: EphemerisCalculationInput): EphemerisCalculationResult {
    const [year, month, day] = input.date.split("-").map((v) => Number(v) || 1);
    const [hour, minute] = input.time.split(":").map((v) => Number(v) || 0);
    // Construct UTC date assuming UTC+8 input for Chinese charts
    const utcDate = new Date(Date.UTC(year, month - 1, day, hour - 8, minute, 0));
    const ayanamsa = getAyanamsaOffset(input.ephemerisSource, year);

    const tst = computeTrueSolarTime(input.time, input.longitude);
    const dayNight: "day" | "night" = tst.hour >= 6 && tst.hour < 18 ? "day" : "night";

    const bodies: Array<{ star: StarName; body: Astronomy.Body }> = [
      { star: "太阳", body: Astronomy.Body.Sun },
      { star: "太阴", body: Astronomy.Body.Moon },
      { star: "水星", body: Astronomy.Body.Mercury },
      { star: "金星", body: Astronomy.Body.Venus },
      { star: "火星", body: Astronomy.Body.Mars },
      { star: "木星", body: Astronomy.Body.Jupiter },
      { star: "土星", body: Astronomy.Body.Saturn },
    ];

    const starPlacementsByBranch = new Map<EarthlyBranch, StarPlacement[]>();
    for (const b of EARTHLY_BRANCHES) starPlacementsByBranch.set(b, []);

    let sunLongitude = 0;

    for (const { star, body } of bodies) {
      const rawLon = getEclipticLongitude(body, utcDate);
      const lon = normalizeDeg(rawLon - ayanamsa);
      if (star === "太阳") sunLongitude = lon;
      const { branch, degreeInPalace } = longitudeToBranch(lon);
      const mansion = lookupMansion(lon);
      starPlacementsByBranch.get(branch)?.push({
        star,
        longitude: Number(lon.toFixed(2)),
        degreeInPalace,
        mansion: mansion.name,
        mansionDegree: mansion.degreeInMansion,
      });
    }

    const remainders = computeFourRemainders(utcDate);
    (Object.entries(remainders) as Array<["紫气" | "月孛" | "罗睺" | "计都", number]>).forEach(
      ([star, rawLon]) => {
        const lon = normalizeDeg(rawLon - ayanamsa);
        const { branch, degreeInPalace } = longitudeToBranch(lon);
        const mansion = lookupMansion(lon);
        starPlacementsByBranch.get(branch)?.push({
          star,
          longitude: Number(lon.toFixed(2)),
          degreeInPalace,
          mansion: mansion.name,
          mansionDegree: mansion.degreeInMansion,
        });
      }
    );

    // Classical Life Palace (安命法): Sun's palace + birth Shichen offset from 卯 (East sunrise)
    const sunSignIdx = Math.floor(sunLongitude / 30) % 12;
    const sunBranch = SIGN_INDEX_TO_BRANCH[sunSignIdx];
    const sunBranchIdx = EARTHLY_BRANCHES.indexOf(sunBranch);
    const shichenIdx = Math.floor(((tst.hour + 1) % 24) / 2); // 0=子, 3=卯, 6=午
    // At 卯时 (shichenIdx=3), Life Palace = Sun's palace; advances 1 branch per 2 hours
    const lifeBranchIdx = (sunBranchIdx + (3 - shichenIdx) + 12) % 12;
    const lifePalaceBranch = EARTHLY_BRANCHES[lifeBranchIdx];

    // Approximate Life Degree from Sun's degree within the palace mapped to Life Palace longitude
    const lifeSignIdx = SIGN_INDEX_TO_BRANCH.indexOf(lifePalaceBranch);
    const lifeLon = normalizeDeg(lifeSignIdx * 30 + (sunLongitude % 30));
    const lifeMansionInfo = lookupMansion(lifeLon);

    const palaces: PalaceData[] = EARTHLY_BRANCHES.map((branch, idx) => {
      const roleIdx = (lifeBranchIdx - idx + 12) % 12;
      const ageStart = roleIdx * 10 + 1;
      return {
        branch,
        role: PALACE_ROLES[roleIdx],
        lord: BRANCH_LORDS[branch],
        mansions: BRANCH_MANSIONS[branch],
        stars: starPlacementsByBranch.get(branch) ?? [],
        shenSha: [],
        majorLimitAgeRange: `${ageStart}-${ageStart + 9}岁`,
        annualFlyingStars: roleIdx === 0 ? ["原局命宫"] : [],
      };
    });

    const birthInfo: BirthInfo = {
      calendarType: input.calendarType,
      date: input.date,
      time: input.time,
      birthplace: input.birthplace,
      longitude: input.longitude,
      latitude: input.latitude,
      trueSolarTimeNote: tst.note,
      dayNight,
      lifePalaceBranch,
      lifeMansion: `${lifeMansionInfo.name} ${lifeMansionInfo.degreeInMansion}°`,
      lifeDegreeLord: lifeMansionInfo.lord,
    };

    const autoTags = extractChartAutoTags(palaces, birthInfo.lifeMansion);

    return {
      birthInfo,
      palaces,
      autoTags,
      engineName: this.name,
    };
  }
}

export const defaultEphemerisAdapter: EphemerisEngineAdapter = new AstronomyEngineAdapter();

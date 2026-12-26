import { normalizeClassicalChinese } from "@/lib/i18n/scriptNormalizer";
import {
  BRANCH_LORDS,
  BRANCH_MANSIONS,
  EARTHLY_BRANCHES,
  PALACE_ROLES,
} from "@/lib/seed/sampleData";
import {
  BirthInfo,
  ChartRecord,
  EarthlyBranch,
  PalaceData,
  StarName,
  StarPlacement,
} from "@/types/domain";
import { extractChartAutoTags } from "@/lib/parsers/tagExtractor";

export interface MoiraParseResult {
  success: boolean;
  warnings: string[];
  chartDraft: Omit<ChartRecord, "id" | "createdAt" | "updatedAt">;
  detectedStarCount: number;
}

const STAR_ALIASES: Array<[RegExp, StarName]> = [
  [/太阳|日/g, "太阳"],
  [/太阴|月(?![孛亮])/g, "太阴"],
  [/水星|水/g, "水星"],
  [/金星|金/g, "金星"],
  [/火星|火/g, "火星"],
  [/木星|木/g, "木星"],
  [/土星|土/g, "土星"],
  [/紫气|气/g, "紫气"],
  [/月孛|孛/g, "月孛"],
  [/罗睺|罗/g, "罗睺"],
  [/计都|计/g, "计都"],
];

const KNOWN_STARS: StarName[] = [
  "太阳",
  "太阴",
  "水星",
  "金星",
  "火星",
  "木星",
  "土星",
  "紫气",
  "月孛",
  "罗睺",
  "计都",
];

function matchStarName(token: string): StarName | null {
  for (const full of KNOWN_STARS) {
    if (token.includes(full)) return full;
  }
  for (const [regex, star] of STAR_ALIASES) {
    regex.lastIndex = 0;
    if (regex.test(token)) return star;
  }
  return null;
}

/**
 * Parses pasted Moira desktop / Moira Web Chinese text outputs into a structured ChartRecord draft.
 * Automatically normalizes Traditional Chinese into Simplified Chinese before matching.
 */
export function parseMoiraText(rawText: string, customLabel?: string): MoiraParseResult {
  const normalized = normalizeClassicalChinese(rawText).trim();
  const warnings: string[] = [];

  // Extract metadata
  const nameMatch = normalized.match(/(?:姓名|命主|名称)[:：\s]+([^\n\r,，]+)/);
  const genderMatch = normalized.match(/(?:性别|乾坤)[:：\s]*(男|女|乾造|坤造)/);
  const dateMatch = normalized.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?/);
  const timeMatch = normalized.match(/(\d{1,2})[:：时](\d{1,2})/);
  const lifePalaceMatch = normalized.match(/命宫[:：\s]*([子丑寅卯辰巳午未申酉戌亥])/);
  const lifeMansionMatch = normalized.match(
    /命度[:：\s]*([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸][木金土日月火水]?[蛟龙貉兔狐虎豹獬牛蝠鼠燕猪貐狼狗雉鸡乌猴猿犴羊獐马鹿蛇蚓]?\s*\d*(?:\.\d+)?度?)/
  );

  const lifeBranch: EarthlyBranch =
    (lifePalaceMatch?.[1] as EarthlyBranch | undefined) ?? "辰";

  const starPlacements = new Map<EarthlyBranch, StarPlacement[]>();
  const shenShaMap = new Map<EarthlyBranch, string[]>();
  for (const b of EARTHLY_BRANCHES) {
    starPlacements.set(b, []);
    shenShaMap.set(b, []);
  }

  const lines = normalized.split(/\r?\n/);
  let detectedStarCount = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Pattern 1: Star-per-line, e.g., "太阳: 午宫 12.5° 星日马 3.8°" or "紫气 辰宫 亢金龙 4.2度"
    const starLineMatch = line.match(
      /^(太阳|太阴|水星|金星|火星|木星|土星|紫气|月孛|罗睺|计都)\s*[:：\s]\s*([子丑寅卯辰巳午未申酉戌亥])宫?(.*)$/
    );
    if (starLineMatch) {
      const star = starLineMatch[1] as StarName;
      const branch = starLineMatch[2] as EarthlyBranch;
      const rest = starLineMatch[3] ?? "";
      const degMatch = rest.match(/(\d+(?:\.\d+)?)\s*[°度]/);
      const mansionMatch = rest.match(
        /([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸](?:[木金土日月火水][蛟龙貉兔狐虎豹獬牛蝠鼠燕猪貐狼狗雉鸡乌猴猿犴羊獐马鹿蛇蚓])?)\s*(\d+(?:\.\d+)?)?/
      );
      const deg = degMatch ? Number(degMatch[1]) : 10;
      const mansionName = mansionMatch?.[1] ?? BRANCH_MANSIONS[branch][0];
      const mansionDeg = mansionMatch?.[2] ? Number(mansionMatch[2]) : deg;

      starPlacements.get(branch)?.push({
        star,
        longitude: EARTHLY_BRANCHES.indexOf(branch) * 30 + deg,
        degreeInPalace: deg,
        mansion: mansionName,
        mansionDegree: mansionDeg,
        retrograde: /逆|R/.test(rest),
      });
      detectedStarCount++;
      continue;
    }

    // Pattern 2: Palace-per-line, e.g., "辰宫(命宫): 紫气, 木星 | 神煞: 文昌, 天乙贵人"
    const palaceLineMatch = line.match(
      /^([子丑寅卯辰巳午未申酉戌亥])宫?(?:[（(]([^)）]+)[)）])?\s*[:：]\s*(.+)$/
    );
    if (palaceLineMatch) {
      const branch = palaceLineMatch[1] as EarthlyBranch;
      const rest = palaceLineMatch[3];
      const [starPart, shenShaPart] = rest.split(/神煞[:：]?/);
      const tokens = starPart.split(/[,，、\s/]+/).filter(Boolean);
      for (const tok of tokens) {
        const star = matchStarName(tok);
        if (star && !starPlacements.get(branch)?.some((s) => s.star === star)) {
          const degMatch = tok.match(/(\d+(?:\.\d+)?)/);
          const deg = degMatch ? Number(degMatch[1]) : 12;
          starPlacements.get(branch)?.push({
            star,
            longitude: EARTHLY_BRANCHES.indexOf(branch) * 30 + deg,
            degreeInPalace: deg,
            mansion: BRANCH_MANSIONS[branch][0],
            mansionDegree: deg,
          });
          detectedStarCount++;
        }
      }
      if (shenShaPart) {
        const ssTokens = shenShaPart.split(/[,，、\s|]+/).filter(Boolean);
        shenShaMap.get(branch)?.push(...ssTokens);
      }
    }
  }

  if (detectedStarCount === 0) {
    warnings.push(
      "未识别到标准 Moira 星曜行格式（示例：`紫气: 辰宫 亢金龙 4.2°` 或 `辰宫(命宫): 紫气, 木星`）。请在预览中微调或补充星曜。"
    );
  }

  const startIndex = EARTHLY_BRANCHES.indexOf(lifeBranch);
  const palaces: PalaceData[] = EARTHLY_BRANCHES.map((branch, idx) => {
    const roleIdx = (startIndex - idx + 12) % 12;
    const ageStart = roleIdx * 10 + 1;
    return {
      branch,
      role: PALACE_ROLES[roleIdx],
      lord: BRANCH_LORDS[branch],
      mansions: BRANCH_MANSIONS[branch],
      stars: starPlacements.get(branch) ?? [],
      shenSha: shenShaMap.get(branch) ?? [],
      majorLimitAgeRange: `${ageStart}-${ageStart + 9}岁`,
    };
  });

  const dateStr = dateMatch
    ? `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}`
    : "1990-01-01";
  const timeStr = timeMatch
    ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2].padStart(2, "0")}`
    : "12:00";
  const genderRaw = genderMatch?.[1];
  const gender: "male" | "female" | "unknown" =
    genderRaw === "男" || genderRaw === "乾造"
      ? "male"
      : genderRaw === "女" || genderRaw === "坤造"
        ? "female"
        : "unknown";

  const lifeMansion = lifeMansionMatch?.[1]?.trim() || `${BRANCH_MANSIONS[lifeBranch][0]} 5.0°`;

  const birthInfo: BirthInfo = {
    calendarType: normalized.includes("农历") ? "lunar" : "gregorian",
    date: dateStr,
    time: timeStr,
    birthplace: "Moira 导入",
    longitude: 120,
    latitude: 31,
    trueSolarTimeNote: normalized.includes("真太阳时") ? "已含真太阳时标记" : "以 Moira 原始文本为准",
    dayNight: Number(timeStr.split(":")[0]) >= 6 && Number(timeStr.split(":")[0]) < 18 ? "day" : "night",
    lifePalaceBranch: lifeBranch,
    lifeMansion,
    lifeDegreeLord: BRANCH_LORDS[lifeBranch],
  };

  const autoTags = extractChartAutoTags(palaces, lifeMansion);
  const label = customLabel?.trim() || nameMatch?.[1]?.trim() || `Moira 星盘 (${dateStr})`;

  return {
    success: detectedStarCount > 0,
    warnings,
    detectedStarCount,
    chartDraft: {
      label,
      gender,
      birthInfo,
      ephemerisSource: "Moira",
      rawImportText: rawText,
      palaces,
      autoTags,
      notes: "由 Moira 文本解析导入",
      isSample: false,
    },
  };
}

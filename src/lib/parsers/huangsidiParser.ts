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
  EphemerisSource,
  PalaceData,
  StarName,
  StarPlacement,
} from "@/types/domain";
import { extractChartAutoTags } from "@/lib/parsers/tagExtractor";

export interface HuangsidiTextParseResult {
  success: boolean;
  warnings: string[];
  detectedStarCount: number;
  chartDraft: Omit<ChartRecord, "id" | "createdAt" | "updatedAt">;
}

export interface CsvColumnMapping {
  labelCol: string;
  genderCol: string;
  dateCol: string;
  timeCol: string;
  ephemerisCol: string;
  lifePalaceCol: string;
  lifeMansionCol: string;
  notesCol: string;
}

export interface CsvPreviewResult {
  headers: string[];
  rows: Record<string, string>[];
  suggestedMapping: CsvColumnMapping;
}

function detectEphemerisSource(text: string): EphemerisSource {
  if (text.includes("恒星古制")) return "huangsidi-恒星古制";
  if (text.includes("恒星今制") || text.includes("恒星")) return "huangsidi-恒星今制";
  return "huangsidi-回归黄道";
}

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

/**
 * Parses huangsidi 《七政四餘排盤》 single-chart text summary (文字概要).
 */
export function parseHuangsidiSummary(
  rawText: string,
  customLabel?: string
): HuangsidiTextParseResult {
  const normalized = normalizeClassicalChinese(rawText).trim();
  const warnings: string[] = [];

  const ephemerisSource = detectEphemerisSource(normalized);
  const nameMatch = normalized.match(/(?:姓名|命造|称呼)[:：\s]+([^\n\r,，]+)/);
  const genderMatch = normalized.match(/(?:(?:性别|乾坤)[:：\s]*(男|女|乾造|坤造))|(乾造|坤造)/);
  const dateMatch = normalized.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?/);
  const timeMatch = normalized.match(/(\d{1,2})[:：时](\d{1,2})/);
  const lifePalaceMatch = normalized.match(/命宫[:：\s]*([子丑寅卯辰巳午未申酉戌亥])/);
  const lifeMansionMatch = normalized.match(
    /命度[:：\s]*([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸][木金土日月火水]?[蛟龙貉兔狐虎豹獬牛蝠鼠燕猪貐狼狗雉鸡乌猴猿犴羊獐马鹿蛇蚓]?\s*\d*(?:\.\d+)?[°度]?)/
  );

  const lifeBranch: EarthlyBranch =
    (lifePalaceMatch?.[1] as EarthlyBranch | undefined) ?? "辰";

  const starPlacements = new Map<EarthlyBranch, StarPlacement[]>();
  for (const b of EARTHLY_BRANCHES) starPlacements.set(b, []);

  let detectedStarCount = 0;

  // Match inline patterns like "太阳在午宫星日马3.5度" or "火星: 戌宫 娄金狗 5.3°" or "紫气(辰)"
  for (const star of KNOWN_STARS) {
    const pattern = new RegExp(
      `${star}[^\\n\\r]{0,6}?([子丑寅卯辰巳午未申酉戌亥])宫?([^\\n\\r;；,，]*)`,
      "g"
    );
    const match = pattern.exec(normalized);
    if (match) {
      const branch = match[1] as EarthlyBranch;
      const tail = match[2] ?? "";
      const degMatch = tail.match(/(\d+(?:\.\d+)?)\s*[°度]?/);
      const mansionMatch = tail.match(
        /([角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸](?:[木金土日月火水][蛟龙貉兔狐虎豹獬牛蝠鼠燕猪貐狼狗雉鸡乌猴猿犴羊獐马鹿蛇蚓])?)/
      );
      const deg = degMatch ? Number(degMatch[1]) : 10;
      starPlacements.get(branch)?.push({
        star,
        longitude: EARTHLY_BRANCHES.indexOf(branch) * 30 + deg,
        degreeInPalace: deg,
        mansion: mansionMatch?.[1] ?? BRANCH_MANSIONS[branch][0],
        mansionDegree: deg,
        retrograde: /逆/.test(tail),
      });
      detectedStarCount++;
    }
  }

  if (detectedStarCount === 0) {
    warnings.push(
      "未从文字概要中提取到星曜落宫（示例：`紫气在辰宫亢金龙4.2度` 或 `火星：戌宫娄金狗5度`）。可在预览中手动调整。"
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
      shenSha: [],
      majorLimitAgeRange: `${ageStart}-${ageStart + 9}岁`,
    };
  });

  const dateStr = dateMatch
    ? `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}`
    : "1990-01-01";
  const timeStr = timeMatch
    ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2].padStart(2, "0")}`
    : "12:00";
  const genderRaw = genderMatch?.[1] ?? genderMatch?.[2];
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
    birthplace: "huangsidi 导入",
    longitude: 120,
    latitude: 31,
    trueSolarTimeNote: normalized.includes("真太阳时") ? "已采真太阳时" : "以 huangsidi 概要为准",
    dayNight: Number(timeStr.split(":")[0]) >= 6 && Number(timeStr.split(":")[0]) < 18 ? "day" : "night",
    lifePalaceBranch: lifeBranch,
    lifeMansion,
    lifeDegreeLord: BRANCH_LORDS[lifeBranch],
  };

  const autoTags = extractChartAutoTags(palaces, lifeMansion);
  const label = customLabel?.trim() || nameMatch?.[1]?.trim() || `huangsidi 星盘 (${dateStr})`;

  return {
    success: detectedStarCount > 0,
    warnings,
    detectedStarCount,
    chartDraft: {
      label,
      gender,
      birthInfo,
      ephemerisSource,
      rawImportText: rawText,
      palaces,
      autoTags,
      notes: `由 huangsidi 文字概要解析导入 (${ephemerisSource})`,
      isSample: false,
    },
  };
}

/**
 * Simple RFC-4180 aware CSV line splitter supporting quoted commas.
 */
function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function findHeader(headers: string[], candidates: string[]): string {
  for (const cand of candidates) {
    const hit = headers.find((h) => normalizeClassicalChinese(h).toLowerCase().includes(cand.toLowerCase()));
    if (hit) return hit;
  }
  return "";
}

/**
 * Parses a huangsidi v7.3+ CSV file for interactive column-mapping preview before commit.
 */
export function previewHuangsidiCsv(csvText: string): CsvPreviewResult {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      headers: [],
      rows: [],
      suggestedMapping: {
        labelCol: "",
        genderCol: "",
        dateCol: "",
        timeCol: "",
        ephemerisCol: "",
        lifePalaceCol: "",
        lifeMansionCol: "",
        notesCol: "",
      },
    };
  }

  const headers = splitCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cells[idx] ?? "";
    });
    rows.push(row);
  }

  const suggestedMapping: CsvColumnMapping = {
    labelCol: findHeader(headers, ["姓名", "名称", "称呼", "name", "label"]),
    genderCol: findHeader(headers, ["性别", "gender"]),
    dateCol: findHeader(headers, ["日期", "公历", "生日", "date", "birth"]),
    timeCol: findHeader(headers, ["时间", "时辰", "time"]),
    ephemerisCol: findHeader(headers, ["历制", "来源", "ephemeris", "source"]),
    lifePalaceCol: findHeader(headers, ["命宫", "life_palace"]),
    lifeMansionCol: findHeader(headers, ["命度", "life_mansion"]),
    notesCol: findHeader(headers, ["备注", "说明", "notes", "summary"]),
  };

  return { headers, rows, suggestedMapping };
}

/**
 * Converts previewed CSV rows into ChartRecord drafts using the user-confirmed column mapping.
 */
export function buildChartsFromCsvRows(
  rows: Record<string, string>[],
  mapping: CsvColumnMapping
): Array<Omit<ChartRecord, "id" | "createdAt" | "updatedAt">> {
  return rows.map((row, idx) => {
    const rawLabel = row[mapping.labelCol] || `CSV 案例 #${idx + 1}`;
    const rawGender = normalizeClassicalChinese(row[mapping.genderCol] || "");
    const rawDate = row[mapping.dateCol] || "1990-01-01";
    const rawTime = row[mapping.timeCol] || "12:00";
    const rawEph = normalizeClassicalChinese(row[mapping.ephemerisCol] || "回归黄道");
    const rawLifePalace = normalizeClassicalChinese(row[mapping.lifePalaceCol] || "辰");
    const rawLifeMansion = normalizeClassicalChinese(row[mapping.lifeMansionCol] || "");
    const rawNotes = row[mapping.notesCol] || "";

    const branchMatch = rawLifePalace.match(/([子丑寅卯辰巳午未申酉戌亥])/);
    const lifeBranch: EarthlyBranch = (branchMatch?.[1] as EarthlyBranch) ?? "辰";
    const ephemerisSource = detectEphemerisSource(rawEph);

    const startIndex = EARTHLY_BRANCHES.indexOf(lifeBranch);
    const palaces: PalaceData[] = EARTHLY_BRANCHES.map((branch, bIdx) => {
      const roleIdx = (startIndex - bIdx + 12) % 12;
      const ageStart = roleIdx * 10 + 1;
      return {
        branch,
        role: PALACE_ROLES[roleIdx],
        lord: BRANCH_LORDS[branch],
        mansions: BRANCH_MANSIONS[branch],
        stars: [],
        shenSha: [],
        majorLimitAgeRange: `${ageStart}-${ageStart + 9}岁`,
      };
    });

    const lifeMansion = rawLifeMansion || `${BRANCH_MANSIONS[lifeBranch][0]} 5.0°`;

    const birthInfo: BirthInfo = {
      calendarType: "gregorian",
      date: rawDate,
      time: rawTime,
      birthplace: "CSV 批量导入",
      longitude: 120,
      latitude: 31,
      trueSolarTimeNote: "来自 huangsidi CSV 批量导入",
      dayNight: "day",
      lifePalaceBranch: lifeBranch,
      lifeMansion,
      lifeDegreeLord: BRANCH_LORDS[lifeBranch],
    };

    return {
      label: rawLabel,
      gender:
        rawGender.includes("男") || rawGender.includes("乾")
          ? "male"
          : rawGender.includes("女") || rawGender.includes("坤")
            ? "female"
            : "unknown",
      birthInfo,
      ephemerisSource,
      rawImportText: JSON.stringify(row),
      palaces,
      autoTags: extractChartAutoTags(palaces, lifeMansion),
      notes: rawNotes,
      isSample: false,
    };
  });
}

/**
 * Exports ChartRecords to a UTF-8 CSV compatible with huangsidi v7.3+ workflows.
 */
export function exportChartsToHuangsidiCsv(charts: ChartRecord[]): string {
  const headers = ["姓名", "性别", "公历日期", "时间", "历制", "命宫", "命度", "自动标签", "备注"];
  const escape = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.join(",")];

  for (const c of charts) {
    const genderLabel = c.gender === "male" ? "男" : c.gender === "female" ? "女" : "未知";
    lines.push(
      [
        escape(c.label),
        escape(genderLabel),
        escape(c.birthInfo.date),
        escape(c.birthInfo.time),
        escape(c.ephemerisSource),
        escape(c.birthInfo.lifePalaceBranch),
        escape(c.birthInfo.lifeMansion),
        escape(c.autoTags.join(" ")),
        escape(c.notes),
      ].join(",")
    );
  }
  return `\uFEFF${lines.join("\n")}`;
}

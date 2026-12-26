export type Language = "zh" | "en";
export type ThemeMode = "dark" | "light";
export type AppArea = "learning" | "practice" | "cases";
export type ChartLayoutMode = "square" | "circular";

export type EphemerisSource =
  | "Moira"
  | "huangsidi-回归黄道"
  | "huangsidi-恒星今制"
  | "huangsidi-恒星古制"
  | "Manual";

export type EarthlyBranch =
  | "子"
  | "丑"
  | "寅"
  | "卯"
  | "辰"
  | "巳"
  | "午"
  | "未"
  | "申"
  | "酉"
  | "戌"
  | "亥";

export type PalaceRole =
  | "命宫"
  | "财帛"
  | "兄弟"
  | "田宅"
  | "男女"
  | "奴仆"
  | "夫妻"
  | "疾厄"
  | "迁移"
  | "官禄"
  | "福德"
  | "相貌";

export type StarName =
  | "太阳"
  | "太阴"
  | "水星"
  | "金星"
  | "火星"
  | "木星"
  | "土星"
  | "紫气"
  | "月孛"
  | "罗睺"
  | "计都";

export type MasteryStatus = "unpracticed" | "practicing" | "mastered";

export interface Teacher {
  id: string;
  name: string;
  englishName: string;
  bio: string;
  colorAccent: string;
  isDefault: boolean;
  createdAt: string;
}

export interface LearningCategory {
  id: string;
  slug: string;
  orderIndex: number;
  titleZh: string;
  titleEn: string;
  descriptionZh: string;
  descriptionEn: string;
}

export interface KnowledgePoint {
  id: string;
  categoryId: string;
  canonicalTag: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  mySynthesis: string;
  updatedAt: string;
}

export interface VideoTimestampRef {
  time: string;
  label: string;
}

export interface StudyNote {
  id: string;
  teacherId: string;
  categoryId: string;
  knowledgePointId: string | null;
  title: string;
  sourceFile: string;
  videoTimestamps: VideoTimestampRef[];
  mnemonicKoujue: string;
  explanationMd: string;
  caveatsMd: string;
  tags: string[];
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BirthInfo {
  calendarType: "gregorian" | "lunar";
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  birthplace: string;
  longitude: number;
  latitude: number;
  trueSolarTimeNote: string;
  dayNight: "day" | "night";
  lifePalaceBranch: EarthlyBranch;
  lifeMansion: string; // e.g. "亢金龙 4.2°"
  lifeDegreeLord: string; // e.g. "金星"
  bodyPalaceBranch?: EarthlyBranch;
}

export interface StarPlacement {
  star: StarName;
  longitude: number; // 0-360
  degreeInPalace: number; // 0-30
  mansion: string; // e.g. "角木蛟"
  mansionDegree: number; // degree within the lunar mansion
  retrograde?: boolean;
  dignity?: "庙" | "旺" | "平" | "陷" | "弱";
  huaYao?: string[]; // e.g. ["天禄", "天暗"]
}

export interface PalaceData {
  branch: EarthlyBranch;
  role: PalaceRole;
  lord: StarName;
  mansions: string[];
  stars: StarPlacement[];
  shenSha: string[]; // Auxiliary stars
  majorLimitAgeRange: string; // e.g. "25-35岁"
  annualFlyingStars?: string[]; // e.g. ["流年岁驾", "太岁"]
}

export interface ChartRecord {
  id: string;
  label: string; // Anonymized nickname/code
  gender: "male" | "female" | "unknown";
  birthInfo: BirthInfo;
  ephemerisSource: EphemerisSource;
  rawImportText?: string;
  palaces: PalaceData[];
  autoTags: string[];
  notes: string;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SopChecklistState {
  step1ClimateAndLords: string;
  step2AffinityEnmity: string;
  step3FormationsShenSha: string;
  step4LimitsAndTransits: string;
  step5FinalJudgment: string;
  completedSteps: number[];
}

export interface PracticeSession {
  id: string;
  chartId: string;
  linkedKnowledgePointId: string | null;
  targetYear: number;
  sopChecklist: SopChecklistState;
  learnerReasoning: string;
  revealedFeedback: boolean;
  masteryStatus: MasteryStatus;
  completedAt: string | null;
  updatedAt: string;
}

export interface MajorLifeEvent {
  id: string;
  year: number;
  ganzhi: string; // e.g. "壬寅年"
  category: "career" | "marriage" | "wealth" | "health" | "education" | "other";
  activeTransit: string; // e.g. "行限丑宫·流年火星冲命"
  description: string;
}

export interface CaseFeedback {
  id: string;
  chartId: string;
  personalityTraits: string;
  appearanceTraits: string;
  education: string;
  careerIndustry: string;
  wealthLevel: string;
  relationshipsMarriage: string;
  majorEvents: MajorLifeEvent[];
  validationNotes: string;
  linkedTags: string[];
  scenarioPacks: string[];
  isSample: boolean;
  updatedAt: string;
}

export interface DriveSyncJob {
  id: string;
  driveFileId: string;
  fileName: string;
  mimeType: string;
  status: "pending" | "processing" | "completed" | "failed" | "dry_run";
  processedAt: string | null;
  errorMessage: string;
}

export interface AppDatabaseSnapshot {
  version: number;
  exportedAt: string;
  teachers: Teacher[];
  categories: LearningCategory[];
  knowledgePoints: KnowledgePoint[];
  notes: StudyNote[];
  charts: ChartRecord[];
  practiceSessions: PracticeSession[];
  caseFeedbacks: CaseFeedback[];
  driveSyncJobs: DriveSyncJob[];
}

export interface ContextSelection {
  type: "palace" | "star" | "mansion" | "tag";
  label: string;
  palace?: PalaceData;
  star?: StarPlacement;
  tags: string[];
}

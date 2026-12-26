import {
  CaseFeedback,
  ChartRecord,
  EphemerisSource,
  KnowledgePoint,
} from "@/types/domain";

export interface SamePatternQuery {
  tags: string[]; // AND query: case must match all selected tags
  ephemerisSource?: EphemerisSource | "ALL";
  includeSamples?: boolean;
}

export interface MatchedCaseItem {
  chart: ChartRecord;
  feedback: CaseFeedback | null;
  matchedTags: string[];
  allTags: string[];
}

export function normalizeTag(tag: string): string {
  const trimmed = tag.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

/**
 * Finds all charts + real-life feedbacks matching ALL requested tags (AND semantics)
 * and optional ephemeris source filter (preventing accidental mixing of incompatible standards).
 */
export function findSamePatternCases(
  charts: ChartRecord[],
  feedbacks: CaseFeedback[],
  query: SamePatternQuery
): MatchedCaseItem[] {
  const feedbackByChart = new Map<string, CaseFeedback>();
  for (const fb of feedbacks) {
    feedbackByChart.set(fb.chartId, fb);
  }

  const requiredTags = query.tags.map(normalizeTag).filter(Boolean);

  return charts
    .filter((chart) => {
      if (query.includeSamples === false && chart.isSample) return false;
      if (
        query.ephemerisSource &&
        query.ephemerisSource !== "ALL" &&
        chart.ephemerisSource !== query.ephemerisSource
      ) {
        return false;
      }

      const fb = feedbackByChart.get(chart.id);
      const combinedTags = new Set([
        ...chart.autoTags.map(normalizeTag),
        ...(fb?.linkedTags.map(normalizeTag) ?? []),
      ]);

      return requiredTags.every((req) => combinedTags.has(req));
    })
    .map((chart) => {
      const fb = feedbackByChart.get(chart.id) ?? null;
      const allTags = Array.from(
        new Set([
          ...chart.autoTags.map(normalizeTag),
          ...(fb?.linkedTags.map(normalizeTag) ?? []),
        ])
      );
      return {
        chart,
        feedback: fb,
        matchedTags: requiredTags,
        allTags,
      };
    });
}

/**
 * Finds canonical knowledge points related to a clicked palace, star, or tag set.
 */
export function findMatchingKnowledgePoints(
  knowledgePoints: KnowledgePoint[],
  tags: string[]
): KnowledgePoint[] {
  const normalizedSet = new Set(tags.map(normalizeTag).filter(Boolean));
  if (normalizedSet.size === 0) return [];

  return knowledgePoints.filter((kp) => {
    const kpTag = normalizeTag(kp.canonicalTag);
    if (normalizedSet.has(kpTag)) return true;
    for (const t of normalizedSet) {
      const bare = t.replace(/^#/, "");
      if (kp.titleZh.includes(bare) || kpTag.includes(bare)) return true;
    }
    return false;
  });
}

/**
 * Collects all unique tags across charts, feedbacks, and knowledge points sorted by frequency.
 */
export function collectPopularTags(
  charts: ChartRecord[],
  feedbacks: CaseFeedback[],
  knowledgePoints: KnowledgePoint[]
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();

  for (const chart of charts) {
    const fb = feedbacks.find((f) => f.chartId === chart.id);
    const uniqueForChart = new Set([
      ...chart.autoTags.map(normalizeTag),
      ...(fb?.linkedTags.map(normalizeTag) ?? []),
    ]);
    for (const tag of uniqueForChart) {
      if (!tag) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  for (const kp of knowledgePoints) {
    const tag = normalizeTag(kp.canonicalTag);
    if (tag && !counts.has(tag)) {
      counts.set(tag, 0);
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

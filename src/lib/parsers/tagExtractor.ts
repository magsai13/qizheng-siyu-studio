import { PalaceData } from "@/types/domain";

/**
 * Generates canonical Qizheng Siyu pattern tags from a parsed or calculated 12-palace chart.
 * These tags power Area 1 <-> Area 2 <-> Area 3 cross-referencing and 同象不同验 comparisons.
 */
export function extractChartAutoTags(
  palaces: PalaceData[],
  lifeMansion?: string
): string[] {
  const tags = new Set<string>();
  tags.add("#命宫与命度主");

  if (lifeMansion) {
    const mansionName = lifeMansion.split(/\s+/)[0];
    if (mansionName) {
      tags.add(`#命度在${mansionName}`);
    }
  }

  for (const palace of palaces) {
    const starNames = palace.stars.map((s) => s.star);

    // Life Palace signatures
    if (palace.role === "命宫") {
      if (starNames.includes("紫气")) tags.add("#紫气守命");
      if (starNames.includes("月孛")) tags.add("#月孛入命");
      if (starNames.includes("火星")) tags.add("#火星守命");
      if (starNames.includes("罗睺") || starNames.includes("计都")) tags.add("#罗计冲克");
    }

    // Spouse Palace signatures
    if (palace.role === "夫妻") {
      if (starNames.includes("火星")) tags.add("#火星入夫妻");
      if (starNames.includes("罗睺") || starNames.includes("计都")) tags.add("#罗计冲克");
      if (starNames.includes("金星")) tags.add("#金星入夫妻");
    }

    // Career / Wealth signatures
    if (palace.role === "官禄" && (starNames.includes("太阳") || starNames.includes("木星"))) {
      tags.add("#学业事业");
    }
    if (palace.role === "财帛" && (starNames.includes("金星") || starNames.includes("木星"))) {
      tags.add("#财富层级");
    }

    // Classical multi-planet formations within the same palace
    if (starNames.includes("木星") && starNames.includes("紫气")) {
      tags.add("#木气同宫");
    }
    if (starNames.includes("金星") && starNames.includes("水星")) {
      tags.add("#金水相涵");
    }
    if (starNames.includes("火星") && starNames.includes("罗睺")) {
      tags.add("#罗计冲克");
    }
  }

  return Array.from(tags);
}

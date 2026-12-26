import { describe, expect, it } from "vitest";
import { parseMoiraText } from "@/lib/parsers/moiraParser";

describe("Moira Text Parser", () => {
  it("normalizes Traditional Chinese Moira output and extracts palaces, stars, and auto-tags", () => {
    const sampleMoiraTraditional = `
      姓名: 測試案例甲
      性別: 坤造
      1992-05-18 09:30 真太陽時
      命宮: 辰
      命度: 亢金龍 4.2度
      紫氣: 辰宮 亢金龍 4.2°
      木星: 辰宮 角木蛟 8.1°
      火星: 戌宮 婁金狗 5.3°
      羅睺: 寅宮 箕水豹 3.1°
    `;

    const result = parseMoiraText(sampleMoiraTraditional);

    expect(result.success).toBe(true);
    expect(result.detectedStarCount).toBe(4);
    expect(result.chartDraft.ephemerisSource).toBe("Moira");
    expect(result.chartDraft.gender).toBe("female");
    expect(result.chartDraft.birthInfo.lifePalaceBranch).toBe("辰");
    expect(result.chartDraft.birthInfo.lifeMansion).toContain("亢金龙");
    expect(result.chartDraft.autoTags).toContain("#紫气守命");
    expect(result.chartDraft.autoTags).toContain("#木气同宫");
    expect(result.chartDraft.autoTags).toContain("#火星入夫妻");
    expect(result.chartDraft.autoTags).toContain("#命度在亢金龙");
  });

  it("supports palace-per-line syntax with ShenSha", () => {
    const palaceDump = `
      命宫: 申
      申宫(命宫): 月孛 | 神煞: 驿马, 文昌
      酉宫(相貌): 金星, 水星 | 神煞: 禄勋
    `;

    const result = parseMoiraText(palaceDump);
    expect(result.success).toBe(true);
    expect(result.detectedStarCount).toBe(3);
    expect(result.chartDraft.autoTags).toContain("#月孛入命");
    expect(result.chartDraft.autoTags).toContain("#金水相涵");
  });
});

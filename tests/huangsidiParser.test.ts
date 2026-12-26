import { describe, expect, it } from "vitest";
import {
  buildChartsFromCsvRows,
  exportChartsToHuangsidiCsv,
  parseHuangsidiSummary,
  previewHuangsidiCsv,
} from "@/lib/parsers/huangsidiParser";
import { INITIAL_SAMPLE_CHARTS } from "@/lib/seed/sampleData";

describe("huangsidi Parser & CSV Workflow", () => {
  it("parses single-chart 文字概要 and detects sidereal ephemeris standard", () => {
    const summary = `
      命造：匿名案例B 乾造 1989年11月4日 20:15 恆星今制
      命宮：辰 命度：亢金龍 7.8度
      紫氣在辰宮亢金龍7.8度，火星在戌宮奎木狼9.4度，羅睺在戌宮婁金狗2度
    `;

    const result = parseHuangsidiSummary(summary);
    expect(result.success).toBe(true);
    expect(result.chartDraft.ephemerisSource).toBe("huangsidi-恒星今制");
    expect(result.chartDraft.gender).toBe("male");
    expect(result.chartDraft.autoTags).toContain("#紫气守命");
    expect(result.chartDraft.autoTags).toContain("#火星入夫妻");
    expect(result.chartDraft.autoTags).toContain("#罗计冲克");
  });

  it("previews and builds batch charts from huangsidi v7.3+ CSV", () => {
    const csv = `姓名,性別,公曆日期,時間,曆制,命宮,命度,備註
案例一,女,1992-05-18,09:30,回歸黃道,辰,亢金龍 4.2°,測試備註1
案例二,男,1988-03-10,21:00,恆星古制,申,參水猿 3.0°,測試備註2`;

    const preview = previewHuangsidiCsv(csv);
    expect(preview.headers.length).toBe(8);
    expect(preview.rows.length).toBe(2);
    expect(preview.suggestedMapping.labelCol).toBe("姓名");
    expect(preview.suggestedMapping.ephemerisCol).toBe("曆制");

    const charts = buildChartsFromCsvRows(preview.rows, preview.suggestedMapping);
    expect(charts.length).toBe(2);
    expect(charts[0].ephemerisSource).toBe("huangsidi-回归黄道");
    expect(charts[1].ephemerisSource).toBe("huangsidi-恒星古制");
    expect(charts[1].birthInfo.lifePalaceBranch).toBe("申");
  });

  it("exports charts back to UTF-8 CSV", () => {
    const csv = exportChartsToHuangsidiCsv(INITIAL_SAMPLE_CHARTS);
    expect(csv).toContain("姓名,性别,公历日期,时间,历制,命宫,命度,自动标签,备注");
    expect(csv).toContain("huangsidi-回归黄道");
    expect(csv).toContain("Moira");
  });
});

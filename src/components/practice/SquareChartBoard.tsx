"use client";

import React, { useState } from "react";
import { ChartRecord, EarthlyBranch, PalaceData, StarPlacement } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { shortPalaceLabel, shortStarLabel } from "@/lib/i18n/dictionary";

// Standard huangsidi / classical South-at-top 4x4 perimeter mapping
const GRID_POSITIONS: Array<{ branch: EarthlyBranch; row: number; col: number }> = [
  { branch: "巳", row: 1, col: 1 },
  { branch: "午", row: 1, col: 2 },
  { branch: "未", row: 1, col: 3 },
  { branch: "申", row: 1, col: 4 },
  { branch: "辰", row: 2, col: 1 },
  { branch: "酉", row: 2, col: 4 },
  { branch: "卯", row: 3, col: 1 },
  { branch: "戌", row: 3, col: 4 },
  { branch: "寅", row: 4, col: 1 },
  { branch: "丑", row: 4, col: 2 },
  { branch: "子", row: 4, col: 3 },
  { branch: "亥", row: 4, col: 4 },
];

const OPPOSITE_BRANCH: Record<EarthlyBranch, EarthlyBranch> = {
  子: "午",
  丑: "未",
  寅: "申",
  卯: "酉",
  辰: "戌",
  巳: "亥",
  午: "子",
  未: "丑",
  申: "寅",
  酉: "卯",
  戌: "辰",
  亥: "巳",
};

const TRINE_GROUPS: EarthlyBranch[][] = [
  ["申", "子", "辰"],
  ["寅", "午", "戌"],
  ["巳", "酉", "丑"],
  ["亥", "卯", "未"],
];

function getStarColor(star: string): string {
  if (star === "火星" || star === "罗睺" || star === "计都") return "#C24136";
  if (star === "紫气" || star === "木星" || star === "金星") return "#4F9D8A";
  if (star === "太阳" || star === "太阴") return "#C9A45C";
  return "#7CA5D8";
}

function buildTagsForPalace(palace: PalaceData, chart: ChartRecord): string[] {
  const tags = new Set<string>();
  if (palace.role === "命宫") {
    tags.add("#命宫与命度主");
    const mansion = chart.birthInfo.lifeMansion.split(/\s+/)[0];
    if (mansion) tags.add(`#命度在${mansion}`);
  }
  for (const s of palace.stars) {
    if (palace.role === "命宫" && s.star === "紫气") tags.add("#紫气守命");
    if (palace.role === "命宫" && s.star === "月孛") tags.add("#月孛入命");
    if (palace.role === "夫妻" && s.star === "火星") tags.add("#火星入夫妻");
    if (s.star === "罗睺" || s.star === "计都") tags.add("#罗计冲克");
  }
  if (palace.stars.some((s) => s.star === "木星") && palace.stars.some((s) => s.star === "紫气")) {
    tags.add("#木气同宫");
  }
  if (palace.stars.some((s) => s.star === "金星") && palace.stars.some((s) => s.star === "水星")) {
    tags.add("#金水相涵");
  }
  if (tags.size === 0) tags.add("#十二宫职联动");
  return Array.from(tags);
}

export function SquareChartBoard({
  chart,
  targetYear,
}: {
  chart: ChartRecord;
  targetYear: number;
}) {
  const { lang, setContextSelection } = useApp();
  const [activeBranch, setActiveBranch] = useState<EarthlyBranch | null>(
    chart.birthInfo.lifePalaceBranch
  );

  const palaceByBranch = new Map<EarthlyBranch, PalaceData>();
  for (const p of chart.palaces) {
    palaceByBranch.set(p.branch, p);
  }

  const activeTrine = activeBranch
    ? TRINE_GROUPS.find((g) => g.includes(activeBranch)) ?? []
    : [];
  const activeOpposite = activeBranch ? OPPOSITE_BRANCH[activeBranch] : null;

  function handleSelectPalace(palace: PalaceData) {
    setActiveBranch(palace.branch);
    setContextSelection({
      type: "palace",
      label: `${palace.branch}宫 · ${palace.role}`,
      palace,
      tags: buildTagsForPalace(palace, chart),
    });
  }

  function handleSelectStar(e: React.MouseEvent, palace: PalaceData, star: StarPlacement) {
    e.stopPropagation();
    setActiveBranch(palace.branch);
    const tags = buildTagsForPalace(palace, chart);
    setContextSelection({
      type: "star",
      label: `${star.star} · ${palace.branch}宫(${palace.role}) · ${star.mansion} ${star.mansionDegree}°`,
      palace,
      star,
      tags,
    });
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[600px] grid grid-cols-4 grid-rows-4 gap-1.5 bg-[var(--bg-secondary)] p-2 rounded-xl border border-[var(--border-subtle)]">
        {/* 12 Perimeter Palaces */}
        {GRID_POSITIONS.map(({ branch, row, col }) => {
          const palace = palaceByBranch.get(branch);
          if (!palace) return null;

          const isLife = palace.role === "命宫";
          const isSelected = activeBranch === branch;
          const isOpposite = activeOpposite === branch;
          const isTrine = activeTrine.includes(branch) && !isSelected;

          return (
            <div
              key={branch}
              onClick={() => handleSelectPalace(palace)}
              style={{ gridRow: row, gridColumn: col }}
              className={`min-h-[126px] p-2.5 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "bg-[#C9A45C]/15 border-[#C9A45C] ring-1 ring-[#C9A45C]"
                  : isOpposite
                    ? "bg-[#C24136]/10 border-[#C24136]/60"
                    : isTrine
                      ? "bg-[#4F9D8A]/10 border-[#4F9D8A]/50"
                      : "bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#C9A45C]/70"
              }`}
            >
              {/* Top row: Branch + Palace Role + Lord */}
              <div className="flex items-center justify-between gap-1 border-b border-[var(--border-subtle)] pb-1">
                <div className="flex items-center gap-1">
                  <span className="font-serif-cjk font-bold text-sm text-[#C9A45C]">
                    {palace.branch}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-1.5 py-0.2 rounded ${
                      isLife
                        ? "bg-[#C9A45C] text-[#0D1321]"
                        : "text-[var(--text-primary)]"
                    }`}
                  >
                    {shortPalaceLabel(palace.role, lang)}
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-secondary)]">
                  {lang === "zh" ? `${palace.lord}主` : shortStarLabel(palace.lord, lang)}
                </span>
              </div>

              {/* Stars in this palace */}
              <div className="my-1.5 flex flex-wrap gap-1">
                {palace.stars.length === 0 ? (
                  <span className="text-[10px] text-[var(--text-secondary)] opacity-50">
                    {lang === "zh" ? "空宫" : "Empty"}
                  </span>
                ) : (
                  palace.stars.map((s) => (
                    <button
                      key={`${branch}-${s.star}`}
                      type="button"
                      onClick={(e) => handleSelectStar(e, palace, s)}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-[var(--bg-primary)]/70 border hover:scale-105 transition cursor-pointer"
                      style={{
                        borderColor: `${getStarColor(s.star)}66`,
                        color: getStarColor(s.star),
                      }}
                      title={`${s.star} ${s.mansion} ${s.mansionDegree}°`}
                    >
                      <span>{shortStarLabel(s.star, lang)}</span>
                      <span className="text-[9px] opacity-80">
                        {s.mansion.slice(0, 1)}
                        {s.mansionDegree}°
                      </span>
                      {s.dignity && (
                        <span className="text-[9px] px-0.5 rounded bg-white/10">
                          {s.dignity}
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>

              {/* Bottom row: Mansions, ShenSha & Major Limit */}
              <div className="space-y-0.5 pt-1 border-t border-[var(--border-subtle)]/50">
                <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
                  <span className="truncate">{palace.mansions.map((m) => m[0]).join("·")}宿</span>
                  <span className="text-[#C9A45C]/90 shrink-0">{palace.majorLimitAgeRange}</span>
                </div>
                {palace.shenSha.length > 0 && (
                  <div className="text-[9px] text-[#4F9D8A] truncate">
                    {palace.shenSha.join(" · ")}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Central Metadata Panel (rows 2-3, cols 2-3) */}
        <div
          style={{ gridRow: "2 / span 2", gridColumn: "2 / span 2" }}
          className="p-4 rounded-lg bg-[var(--bg-primary)] border border-[#C9A45C]/40 flex flex-col justify-between text-xs"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded bg-[#C9A45C]/20 text-[#C9A45C] text-[10px] font-semibold">
                {chart.ephemerisSource}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)]">
                {chart.birthInfo.dayNight === "day"
                  ? lang === "zh"
                    ? "昼生盘"
                    : "Day Chart"
                  : lang === "zh"
                    ? "夜生盘"
                    : "Night Chart"}
              </span>
            </div>
            <h3 className="font-serif-cjk text-base font-bold text-[#C9A45C]">
              {chart.label}
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {chart.birthInfo.date} {chart.birthInfo.time} · {chart.birthInfo.birthplace}
            </p>
            <p className="text-[11px] text-[#4F9D8A]">{chart.birthInfo.trueSolarTimeNote}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 py-2 my-2 border-y border-[var(--border-subtle)] text-[11px]">
            <div>
              <span className="text-[var(--text-secondary)] block">
                {lang === "zh" ? "命宫 / 命度" : "Life Palace / Mansion"}
              </span>
              <strong className="text-[var(--text-primary)]">
                {chart.birthInfo.lifePalaceBranch}宫 · {chart.birthInfo.lifeMansion}
              </strong>
            </div>
            <div>
              <span className="text-[var(--text-secondary)] block">
                {lang === "zh" ? "命度主 / 推运流年" : "Degree Lord / Target Year"}
              </span>
              <strong className="text-[#C9A45C]">
                {chart.birthInfo.lifeDegreeLord} · {targetYear}年
              </strong>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] text-[var(--text-secondary)]">
              {lang === "zh"
                ? "点击任意宫位或星曜，右侧弹出多师知识点与同象案例（红框=对宫冲照，青框=三方拱照）"
                : "Click any palace or star to inspect multi-teacher notes & same-pattern cases (Red=Opposition, Jade=Trine)."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { ChartRecord, EarthlyBranch, PalaceData } from "@/types/domain";
import { useApp } from "@/context/AppContext";
import { EARTHLY_BRANCHES } from "@/lib/seed/sampleData";

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

export function CircularChartBoard({
  chart,
  targetYear,
}: {
  chart: ChartRecord;
  targetYear: number;
}) {
  const { lang, setContextSelection } = useApp();
  const [selectedBranch, setSelectedBranch] = useState<EarthlyBranch>(
    chart.birthInfo.lifePalaceBranch
  );

  const cx = 260;
  const cy = 260;
  const rOuter = 240;
  const rMansion = 195;
  const rStar = 152;
  const rInner = 92;

  const palaceByBranch = new Map<EarthlyBranch, PalaceData>();
  for (const p of chart.palaces) palaceByBranch.set(p.branch, p);

  function handleSelectPalace(palace: PalaceData) {
    setSelectedBranch(palace.branch);
    const tags = new Set<string>();
    if (palace.role === "命宫") tags.add("#命宫与命度主");
    if (palace.stars.some((s) => s.star === "紫气") && palace.role === "命宫") tags.add("#紫气守命");
    if (palace.stars.some((s) => s.star === "火星") && palace.role === "夫妻") tags.add("#火星入夫妻");
    if (palace.stars.some((s) => s.star === "月孛") && palace.role === "命宫") tags.add("#月孛入命");
    if (tags.size === 0) tags.add("#十二宫职联动");

    setContextSelection({
      type: "palace",
      label: `${palace.branch}宫 · ${palace.role}`,
      palace,
      tags: Array.from(tags),
    });
  }

  return (
    <div className="celestial-card p-4 flex flex-col items-center">
      <svg
        viewBox="0 0 520 520"
        className="w-full max-w-[520px] h-auto select-none"
        role="img"
        aria-label="Circular Qizheng Siyu Astrolabe Wheel"
      >
        {/* Background rings */}
        <circle cx={cx} cy={cy} r={rOuter} fill="#0D1321" stroke="#C9A45C" strokeWidth="2" />
        <circle cx={cx} cy={cy} r={rMansion} fill="none" stroke="#C9A45C" strokeWidth="1" strokeOpacity="0.45" />
        <circle cx={cx} cy={cy} r={rStar} fill="none" stroke="#C9A45C" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.35" />
        <circle cx={cx} cy={cy} r={rInner} fill="#131B2E" stroke="#C9A45C" strokeWidth="1.5" />

        {/* 12 Palace Sectors (午 at top = 0°/360°) */}
        {EARTHLY_BRANCHES.map((branch, idx) => {
          const palace = palaceByBranch.get(branch);
          if (!palace) return null;

          // Position 午 (idx=6) centered at top (0°), advancing clockwise
          const offsetIdx = (idx - 6 + 12) % 12;
          const startDeg = offsetIdx * 30 - 15;
          const endDeg = startDeg + 30;
          const midDeg = startDeg + 15;

          const isSelected = selectedBranch === branch;
          const isLife = palace.role === "命宫";

          const path = describeSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg);
          const branchPos = polarToCartesian(cx, cy, 218, midDeg);
          const mansionPos = polarToCartesian(cx, cy, 174, midDeg);
          const starBasePos = polarToCartesian(cx, cy, 124, midDeg);

          return (
            <g
              key={branch}
              onClick={() => handleSelectPalace(palace)}
              className="cursor-pointer transition-opacity hover:opacity-95"
            >
              <path
                d={path}
                fill={
                  isSelected
                    ? "rgba(201, 164, 92, 0.24)"
                    : isLife
                      ? "rgba(79, 157, 138, 0.14)"
                      : "transparent"
                }
                stroke="#C9A45C"
                strokeOpacity={isSelected ? "0.95" : "0.35"}
                strokeWidth={isSelected ? "2" : "1"}
              />

              {/* Outer ring: Branch + Palace Role */}
              <text
                x={branchPos.x}
                y={branchPos.y - 4}
                textAnchor="middle"
                fill={isLife ? "#C9A45C" : "#F4EFE6"}
                fontSize="12"
                fontWeight="bold"
              >
                {palace.branch}·{palace.role}
              </text>
              <text
                x={branchPos.x}
                y={branchPos.y + 10}
                textAnchor="middle"
                fill="#9CA8C2"
                fontSize="9"
              >
                {palace.majorLimitAgeRange}
              </text>

              {/* Middle ring: 28 Lunar Mansions */}
              <text
                x={mansionPos.x}
                y={mansionPos.y + 3}
                textAnchor="middle"
                fill="#C9A45C"
                fontSize="9.5"
                opacity="0.9"
              >
                {palace.mansions.map((m) => m[0]).join("·")}宿
              </text>

              {/* Inner ring: Stars */}
              <text
                x={starBasePos.x}
                y={starBasePos.y + 3}
                textAnchor="middle"
                fill="#4F9D8A"
                fontSize="10.5"
                fontWeight="600"
              >
                {palace.stars.map((s) => s.star.slice(0, 1)).join(" ") || "—"}
              </text>
            </g>
          );
        })}

        {/* Center Astrolabe Medallion */}
        <text x={cx} y={cy - 26} textAnchor="middle" fill="#C9A45C" fontSize="11" fontWeight="bold">
          {chart.ephemerisSource}
        </text>
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#F4EFE6" fontSize="13" fontWeight="bold">
          命宫 {chart.birthInfo.lifePalaceBranch} · {chart.birthInfo.lifeDegreeLord}度
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="#4F9D8A" fontSize="10">
          {chart.birthInfo.lifeMansion}
        </text>
        <text x={cx} y={cy + 34} textAnchor="middle" fill="#9CA8C2" fontSize="10">
          {lang === "zh" ? `推运流年：${targetYear}` : `Target Year: ${targetYear}`}
        </text>
      </svg>
      <p className="text-[11px] text-[var(--text-secondary)] mt-2 text-center">
        {lang === "zh"
          ? "Moira 风格同心圆盘（外环十二宫 · 中环二十八宿 · 内环十一星），点击任意扇区联动查看知识点与同象案例。"
          : "Moira-style concentric wheel (12 Palaces · 28 Mansions · 11 Stars). Click any sector to open linked notes and cases."}
      </p>
    </div>
  );
}

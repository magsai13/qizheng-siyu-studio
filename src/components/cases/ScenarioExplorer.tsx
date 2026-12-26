"use client";

import React, { useState } from "react";
import { Briefcase, Coins, Flame, Heart, ShieldAlert } from "lucide-react";
import { useApp } from "@/context/AppContext";

const SCENARIO_PACKS = [
  {
    id: "career-pivot",
    titleZh: "事业转型与职场晋升",
    titleEn: "Career Pivot & Promotion",
    descZh: "观察官禄宫主、天禄天权化曜与行限换宫如何在现实中触发赛道切换或管理晋升。",
    descEn: "See how Career Palace lords, Hua Yao, and Major Limit shifts trigger promotions or pivots.",
    icon: <Briefcase className="w-5 h-5 text-[#C9A45C]" />,
    tags: ["#学业事业", "#紫气守命", "#金水相涵"],
  },
  {
    id: "marriage-timing",
    titleZh: "早婚晚婚与感情磨合",
    titleEn: "Late vs. Early Marriage & Partner Dynamics",
    descZh: "对比火星、罗计入夫妻宫时，因恩难庙陷不同而呈现的配偶特质与婚期差异。",
    descEn: "Contrast how Mars/Rahu in the Spouse Palace manifest differently based on dignity and affinity.",
    icon: <Heart className="w-5 h-5 text-[#C24136]" />,
    tags: ["#火星入夫妻", "#罗计冲克"],
  },
  {
    id: "wealth-fluctuations",
    titleZh: "财富层级与周期起伏",
    titleEn: "Wealth Tiers & Financial Cycles",
    descZh: "结合财帛宫、田宅宫与流年天耗/天禄，分辨稳健积累与波动型财运。",
    descEn: "Distinguish steady asset building from volatile cashflow across Wealth and Property Palaces.",
    icon: <Coins className="w-5 h-5 text-[#4F9D8A]" />,
    tags: ["#财富层级", "#命度主受克"],
  },
  {
    id: "health-alerts",
    titleZh: "健康预警与五行偏枯",
    titleEn: "Health Alerts & Elemental Imbalance",
    descZh: "围绕疾厄宫与难星直克年份，复盘身体预警与作息调养窗口。",
    descEn: "Review Health Palace afflictions and annual transit stress windows.",
    icon: <ShieldAlert className="w-5 h-5 text-[#e57368]" />,
    tags: ["#健康灾厄", "#命度主受克"],
  },
  {
    id: "annual-triggers",
    titleZh: "流年飞星应期实录",
    titleEn: "Annual Trigger Case Studies",
    descZh: "以具体干支年份为例，串联原局矛盾、洞微行限与流年太岁触发机制。",
    descEn: "Trace concrete Ganzhi years connecting natal chart tension, Major Limits, and annual triggers.",
    icon: <Flame className="w-5 h-5 text-[#C9A45C]" />,
    tags: ["#流年飞星", "#行限大运"],
  },
];

export function ScenarioExplorer() {
  const { lang, db, jumpToChartInWorkbench, jumpToSamePatternComparator } = useApp();
  const [selectedPackId, setSelectedPackId] = useState<string>("marriage-timing");

  const activePack = SCENARIO_PACKS.find((p) => p.id === selectedPackId) ?? SCENARIO_PACKS[0];
  const matchingFeedbacks = db.caseFeedbacks.filter((f) =>
    f.scenarioPacks.includes(activePack.id)
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {SCENARIO_PACKS.map((pack) => {
          const active = pack.id === selectedPackId;
          const count = db.caseFeedbacks.filter((f) => f.scenarioPacks.includes(pack.id)).length;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => setSelectedPackId(pack.id)}
              className={`p-4 rounded-xl border text-left transition cursor-pointer space-y-2 ${
                active
                  ? "bg-[#C9A45C]/15 border-[#C9A45C]"
                  : "bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#C9A45C]/60"
              }`}
            >
              <div className="flex items-center justify-between">
                {pack.icon}
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {count} {lang === "zh" ? "例" : "cases"}
                </span>
              </div>
              <h3 className="font-serif-cjk text-sm font-bold">
                {lang === "zh" ? pack.titleZh : pack.titleEn}
              </h3>
              <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">
                {lang === "zh" ? pack.descZh : pack.descEn}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Scenario Pack Cases */}
      <div className="celestial-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h3 className="font-serif-cjk text-base font-bold text-[#C9A45C]">
              {lang === "zh" ? activePack.titleZh : activePack.titleEn}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === "zh" ? activePack.descZh : activePack.descEn}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activePack.tags.map((tg) => (
              <button
                key={tg}
                type="button"
                onClick={() => jumpToSamePatternComparator([tg])}
                className="px-2.5 py-1 rounded-full text-xs bg-[#C9A45C]/15 text-[#C9A45C] hover:bg-[#C9A45C]/25 cursor-pointer"
              >
                {tg}
              </button>
            ))}
          </div>
        </div>

        {matchingFeedbacks.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            {lang === "zh"
              ? "该场景包下暂无案例，可在录入真实反馈时勾选此场景标签。"
              : "No cases tagged with this scenario yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchingFeedbacks.map((fb) => {
              const chart = db.charts.find((c) => c.id === fb.chartId);
              if (!chart) return null;
              return (
                <div
                  key={fb.id}
                  className="p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-semibold text-[#C9A45C]">{chart.label}</h4>
                    <button
                      type="button"
                      onClick={() => jumpToChartInWorkbench(chart.id)}
                      className="text-[11px] text-[#4F9D8A] hover:underline cursor-pointer"
                    >
                      {lang === "zh" ? "打开星盘 →" : "Open Chart →"}
                    </button>
                  </div>
                  <p className="text-[var(--text-secondary)]">{fb.validationNotes || fb.careerIndustry}</p>
                  {fb.majorEvents.slice(0, 2).map((ev) => (
                    <p key={ev.id} className="text-[11px] text-[var(--text-primary)]">
                      • <strong>{ev.year} {ev.ganzhi}</strong>: {ev.description}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

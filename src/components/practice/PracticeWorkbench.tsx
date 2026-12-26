"use client";

import React, { useState } from "react";
import { CircleDot, Grid2X2, PlusCircle, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { ChartLayoutMode } from "@/types/domain";
import { SquareChartBoard } from "@/components/practice/SquareChartBoard";
import { CircularChartBoard } from "@/components/practice/CircularChartBoard";
import { ReadingSopChecklist } from "@/components/practice/ReadingSopChecklist";
import { ChartInputModal } from "@/components/practice/ChartInputModal";

export function PracticeWorkbench() {
  const {
    lang,
    db,
    selectedChartId,
    setSelectedChartId,
    jumpToSamePatternComparator,
  } = useApp();

  const [layoutMode, setLayoutMode] = useState<ChartLayoutMode>("square");
  const [targetYear, setTargetYear] = useState<number>(2026);
  const [importOpen, setImportOpen] = useState(false);

  const activeChart =
    db.charts.find((c) => c.id === selectedChartId) ?? db.charts[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-cjk text-xl sm:text-2xl font-bold text-[#C9A45C]">
            {t(lang, "area2Title")}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
            {t(lang, "area2Subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Square / Circular Toggle */}
          <div className="inline-flex rounded-lg bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setLayoutMode("square")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                layoutMode === "square"
                  ? "bg-[#C9A45C] text-[#0D1321]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              {t(lang, "layoutSquare")}
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("circular")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                layoutMode === "circular"
                  ? "bg-[#C9A45C] text-[#0D1321]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <CircleDot className="w-3.5 h-3.5" />
              {t(lang, "layoutCircular")}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] text-xs font-semibold cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            {t(lang, "importOrCreateChart")}
          </button>
        </div>
      </div>

      {/* Chart Selector Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {db.charts.map((chart) => {
          const active = activeChart?.id === chart.id;
          return (
            <button
              key={chart.id}
              type="button"
              onClick={() => setSelectedChartId(chart.id)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? "bg-[#C9A45C]/20 border-[#C9A45C] text-[#C9A45C] font-semibold"
                  : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#C9A45C]/60"
              }`}
            >
              <span>{chart.label}</span>
              <span className="text-[10px] opacity-75">[{chart.ephemerisSource}]</span>
            </button>
          );
        })}
      </div>

      {!activeChart ? (
        <div className="celestial-card p-10 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === "zh"
              ? "当前星盘库为空。点击「新建 / 导入星盘」开始排盘或导入 Moira / huangsidi 案例。"
              : "No charts yet. Click New / Import Chart to calculate or import a Moira / huangsidi chart."}
          </p>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#C9A45C] text-[#0D1321] text-xs font-semibold cursor-pointer"
          >
            {t(lang, "importOrCreateChart")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive 12-Palace Chart Board */}
          <div className="xl:col-span-7 space-y-3">
            {layoutMode === "square" ? (
              <SquareChartBoard chart={activeChart} targetYear={targetYear} />
            ) : (
              <CircularChartBoard chart={activeChart} targetYear={targetYear} />
            )}

            {/* Auto-Detected Pattern Tags Strip */}
            <div className="celestial-card p-3.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-[var(--text-secondary)] font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                {lang === "zh" ? "自动识别格局标签（点击同象对比）：" : "Auto-detected tags (click to compare):"}
              </span>
              {activeChart.autoTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => jumpToSamePatternComparator([tag])}
                  className="px-2.5 py-0.5 rounded-full bg-[#C9A45C]/15 border border-[#C9A45C]/40 text-[#C9A45C] hover:bg-[#C9A45C]/25 cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Right: 5-Step Guo Lao SOP Checklist & Blind-First Practice */}
          <div className="xl:col-span-5">
            <ReadingSopChecklist
              chart={activeChart}
              targetYear={targetYear}
              onTargetYearChange={setTargetYear}
            />
          </div>
        </div>
      )}

      <ChartInputModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}

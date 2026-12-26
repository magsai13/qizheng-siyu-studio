"use client";

import React, { useState } from "react";
import { Compass, Layers, MessageSquarePlus, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { SamePatternComparator } from "@/components/cases/SamePatternComparator";
import { ScenarioExplorer } from "@/components/cases/ScenarioExplorer";

export function CasesExplorer() {
  const { lang, db, setFeedbackModalChartId, jumpToChartInWorkbench } = useApp();
  const [subTab, setSubTab] = useState<"comparator" | "scenarios" | "archive">("comparator");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-cjk text-xl sm:text-2xl font-bold text-[#C9A45C]">
            {t(lang, "area3Title")}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
            {t(lang, "area3Subtitle")}
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setSubTab("comparator")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              subTab === "comparator"
                ? "bg-[#C9A45C] text-[#0D1321]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {t(lang, "tabComparator")}
          </button>
          <button
            type="button"
            onClick={() => setSubTab("scenarios")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              subTab === "scenarios"
                ? "bg-[#C9A45C] text-[#0D1321]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t(lang, "tabScenarios")}
          </button>
          <button
            type="button"
            onClick={() => setSubTab("archive")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              subTab === "archive"
                ? "bg-[#C9A45C] text-[#0D1321]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {t(lang, "tabCaseList")} ({db.charts.length})
          </button>
        </div>
      </div>

      {subTab === "comparator" && <SamePatternComparator />}
      {subTab === "scenarios" && <ScenarioExplorer />}
      {subTab === "archive" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {db.charts.map((chart) => {
            const fb = db.caseFeedbacks.find((f) => f.chartId === chart.id);
            return (
              <div key={chart.id} className="celestial-card p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif-cjk font-bold text-sm text-[#C9A45C]">
                      {chart.label}
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {chart.birthInfo.date} {chart.birthInfo.time} · {chart.ephemerisSource}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => jumpToChartInWorkbench(chart.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-subtle)] hover:border-[#C9A45C] cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-[#C9A45C]" />
                      <span>{lang === "zh" ? "看盘" : "Chart"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackModalChartId(chart.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#4F9D8A] text-white cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>{fb ? (lang === "zh" ? "更新反馈" : "Edit") : (lang === "zh" ? "录入反馈" : "Add")}</span>
                    </button>
                  </div>
                </div>
                <p className="text-[var(--text-secondary)]">
                  {fb ? fb.validationNotes || fb.personalityTraits : chart.notes}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

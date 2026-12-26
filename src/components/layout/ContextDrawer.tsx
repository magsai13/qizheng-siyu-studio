"use client";

import React from "react";
import { ArrowUpRight, BookOpen, Sparkles, Users, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t, termLabel } from "@/lib/i18n/dictionary";
import {
  findMatchingKnowledgePoints,
  findSamePatternCases,
} from "@/lib/matching/samePatternMatcher";

export function ContextDrawer() {
  const {
    lang,
    db,
    contextSelection,
    setContextSelection,
    jumpToKnowledgePoint,
    jumpToSamePatternComparator,
    jumpToChartInWorkbench,
  } = useApp();

  if (!contextSelection) return null;

  const matchingKps = findMatchingKnowledgePoints(
    db.knowledgePoints,
    contextSelection.tags
  );

  const matchingCases =
    contextSelection.tags.length > 0
      ? findSamePatternCases(db.charts, db.caseFeedbacks, {
          tags: [contextSelection.tags[0]],
        })
      : [];

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-full max-w-md bg-[var(--bg-primary)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col">
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-secondary)]">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#C9A45C]">
            {t(lang, "contextDrawerTitle")}
          </p>
          <h3 className="font-serif-cjk text-base font-bold">{contextSelection.label}</h3>
        </div>
        <button
          type="button"
          onClick={() => setContextSelection(null)}
          className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Clicked Palace Details */}
        {contextSelection.palace && (
          <div className="celestial-card p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#C9A45C]">
                {contextSelection.palace.branch}宫 · {termLabel(contextSelection.palace.role, lang)}
              </span>
              <span className="text-[var(--text-secondary)]">
                {lang === "zh" ? "宫主：" : "Lord: "}
                {termLabel(contextSelection.palace.lord, lang)}
              </span>
            </div>
            <p className="text-[var(--text-secondary)]">
              {lang === "zh" ? "所辖星宿：" : "Mansions: "}
              {contextSelection.palace.mansions.join(" / ")}
            </p>
            <p className="text-[var(--text-secondary)]">
              {lang === "zh" ? "行限大运：" : "Major Limit: "}
              {contextSelection.palace.majorLimitAgeRange}
            </p>
            {contextSelection.palace.shenSha.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {contextSelection.palace.shenSha.map((ss) => (
                  <span
                    key={ss}
                    className="px-2 py-0.5 rounded bg-[#4F9D8A]/15 text-[#4F9D8A] text-[11px]"
                  >
                    {ss}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Active Tags */}
        <div className="flex flex-wrap gap-1.5">
          {contextSelection.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => jumpToSamePatternComparator([tag])}
              className="px-2.5 py-1 rounded-full text-xs bg-[#C9A45C]/15 border border-[#C9A45C]/40 text-[#C9A45C] hover:bg-[#C9A45C]/25 cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Matching Area 1 Knowledge Points (Multi-Teacher Comparison) */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C9A45C]">
            <BookOpen className="w-4 h-4" />
            <span>
              {t(lang, "matchingKnowledge")} ({matchingKps.length})
            </span>
          </div>
          {matchingKps.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === "zh"
                ? "暂未匹配到对应知识点，可在学习中心新增相关标签笔记。"
                : "No matching knowledge points yet."}
            </p>
          ) : (
            matchingKps.map((kp) => {
              const relatedNotes = db.notes.filter(
                (n) => n.knowledgePointId === kp.id || n.tags.includes(kp.canonicalTag)
              );
              return (
                <div key={kp.id} className="celestial-card p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-[#C9A45C]">{kp.canonicalTag}</span>
                      <h4 className="text-sm font-semibold">
                        {lang === "zh" ? kp.titleZh : kp.titleEn}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToKnowledgePoint(kp.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#4F9D8A] hover:underline shrink-0 cursor-pointer"
                    >
                      {t(lang, "openInLearning")}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {lang === "zh" ? kp.summaryZh : kp.summaryEn}
                  </p>
                  {kp.mySynthesis && (
                    <div className="p-2.5 rounded-md bg-[#C9A45C]/10 border border-[#C9A45C]/30 text-xs">
                      <span className="font-semibold text-[#C9A45C] block mb-0.5">
                        {t(lang, "mySynthesis")}
                      </span>
                      {kp.mySynthesis}
                    </div>
                  )}
                  <div className="text-[11px] text-[var(--text-secondary)] flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-[#C9A45C]" />
                    <span>
                      {lang === "zh"
                        ? `关联多师笔记 ${relatedNotes.length} 条`
                        : `${relatedNotes.length} linked teacher note(s)`}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Matching Area 3 Real-Life Cases (同象对比) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4F9D8A]">
              <Users className="w-4 h-4" />
              <span>
                {t(lang, "matchingCases")} ({matchingCases.length})
              </span>
            </div>
            {contextSelection.tags.length > 0 && (
              <button
                type="button"
                onClick={() => jumpToSamePatternComparator([contextSelection.tags[0]])}
                className="text-[11px] text-[#C9A45C] hover:underline cursor-pointer"
              >
                {t(lang, "openInCases")} →
              </button>
            )}
          </div>

          {matchingCases.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === "zh" ? "暂无同象案例记录。" : "No same-pattern cases yet."}
            </p>
          ) : (
            matchingCases.map(({ chart, feedback }) => (
              <div key={chart.id} className="celestial-card p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{chart.label}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] text-[10px] text-[#C9A45C]">
                    {chart.ephemerisSource}
                  </span>
                </div>
                {feedback && (
                  <p className="text-[var(--text-secondary)] line-clamp-3">
                    {feedback.validationNotes || feedback.personalityTraits}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => jumpToChartInWorkbench(chart.id)}
                  className="text-[11px] text-[#4F9D8A] hover:underline cursor-pointer"
                >
                  {t(lang, "openInPractice")} →
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </aside>
  );
}

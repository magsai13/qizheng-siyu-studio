"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, BookOpen, Calendar, Compass, Edit3, Filter } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { EphemerisSource } from "@/types/domain";
import {
  collectPopularTags,
  findSamePatternCases,
} from "@/lib/matching/samePatternMatcher";

export function SamePatternComparator() {
  const {
    lang,
    db,
    comparatorTags,
    setComparatorTags,
    jumpToChartInWorkbench,
    jumpToKnowledgePoint,
    setFeedbackModalChartId,
  } = useApp();

  const [ephemerisFilter, setEphemerisFilter] = useState<EphemerisSource | "ALL">("ALL");

  const popularTags = useMemo(
    () => collectPopularTags(db.charts, db.caseFeedbacks, db.knowledgePoints),
    [db.charts, db.caseFeedbacks, db.knowledgePoints]
  );

  const matchedCases = useMemo(
    () =>
      findSamePatternCases(db.charts, db.caseFeedbacks, {
        tags: comparatorTags,
        ephemerisSource: ephemerisFilter,
      }),
    [db.charts, db.caseFeedbacks, comparatorTags, ephemerisFilter]
  );

  function toggleTag(tag: string) {
    if (comparatorTags.includes(tag)) {
      setComparatorTags(comparatorTags.filter((x) => x !== tag));
    } else {
      setComparatorTags([...comparatorTags, tag]);
    }
  }

  return (
    <div className="space-y-5">
      {/* Multi-Tag & Ephemeris Filter Panel */}
      <div className="celestial-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C9A45C]">
            <Filter className="w-4 h-4" />
            <span>
              {lang === "zh"
                ? "多标签组合检索（AND 交集匹配，直观对比同象不同验）"
                : "Multi-Tag AND Query (Compare Same-Pattern Variance)"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-secondary)]">{t(lang, "ephemerisFilter")}:</span>
            <select
              value={ephemerisFilter}
              onChange={(e) => setEphemerisFilter(e.target.value as EphemerisSource | "ALL")}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs"
            >
              <option value="ALL">{t(lang, "allEphemeris")}</option>
              <option value="huangsidi-回归黄道">huangsidi-回归黄道</option>
              <option value="huangsidi-恒星今制">huangsidi-恒星今制</option>
              <option value="huangsidi-恒星古制">huangsidi-恒星古制</option>
              <option value="Moira">Moira</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>

        {/* Tag Chips */}
        <div className="flex flex-wrap gap-1.5">
          {popularTags.slice(0, 20).map(({ tag, count }) => {
            const active = comparatorTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-2.5 py-1 rounded-full text-xs border transition cursor-pointer ${
                  active
                    ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C] font-semibold"
                    : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#C9A45C]"
                }`}
              >
                {tag} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
          {comparatorTags.length > 0 && (
            <button
              type="button"
              onClick={() => setComparatorTags([])}
              className="px-2.5 py-1 rounded-full text-xs bg-[#C24136]/15 text-[#ff9b93] border border-[#C24136]/30 cursor-pointer"
            >
              {lang === "zh" ? "清空已选" : "Clear"}
            </button>
          )}
        </div>
      </div>

      {/* Side-by-Side Comparison Grid */}
      {matchedCases.length === 0 ? (
        <div className="celestial-card p-8 text-center text-sm text-[var(--text-secondary)]">
          {t(lang, "noMatchingCases")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {matchedCases.map(({ chart, feedback, allTags }) => {
            const linkedKp = db.knowledgePoints.find((kp) =>
              comparatorTags.includes(kp.canonicalTag)
            );
            return (
              <article
                key={chart.id}
                className="celestial-card gold-ring p-4 sm:p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="px-2 py-0.5 rounded bg-[#C9A45C]/20 text-[#C9A45C] text-[10px] font-semibold">
                          {chart.ephemerisSource}
                        </span>
                        {chart.isSample && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C24136]/15 text-[#ff9b93] text-[10px]">
                            <AlertTriangle className="w-3 h-3" />
                            {t(lang, "sampleCaseBadge")}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif-cjk text-base font-bold">{chart.label}</h3>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        命宫 {chart.birthInfo.lifePalaceBranch} · {chart.birthInfo.lifeMansion} · 命度主{" "}
                        {chart.birthInfo.lifeDegreeLord}
                      </p>
                    </div>
                  </div>

                  {/* Structured Real-Life Manifestation Comparison */}
                  {feedback ? (
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1.5">
                        <p>
                          <strong className="text-[#C9A45C]">
                            {lang === "zh" ? "性格外貌：" : "Personality: "}
                          </strong>
                          {feedback.personalityTraits}
                        </p>
                        <p>
                          <strong className="text-[#C9A45C]">
                            {lang === "zh" ? "学业事业：" : "Career: "}
                          </strong>
                          {feedback.careerIndustry} ({feedback.education})
                        </p>
                        <p>
                          <strong className="text-[#C9A45C]">
                            {lang === "zh" ? "财富层级：" : "Wealth: "}
                          </strong>
                          {feedback.wealthLevel}
                        </p>
                        <p>
                          <strong className="text-[#C9A45C]">
                            {lang === "zh" ? "感情婚姻：" : "Marriage: "}
                          </strong>
                          {feedback.relationshipsMarriage}
                        </p>
                      </div>

                      {/* Timestamped Major Life Events */}
                      {feedback.majorEvents.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-[#4F9D8A] flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {lang === "zh" ? "重大流年应事" : "Major Annual Events"}
                          </span>
                          {feedback.majorEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="p-2 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[11px]"
                            >
                              <span className="font-semibold text-[#C9A45C]">
                                {ev.year} {ev.ganzhi}
                              </span>{" "}
                              <span className="text-[#4F9D8A]">({ev.activeTransit})</span>
                              <p className="text-[var(--text-secondary)] mt-0.5">{ev.description}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {feedback.validationNotes && (
                        <div className="p-2.5 rounded-lg bg-[#4F9D8A]/10 border border-[#4F9D8A]/35 text-[11px]">
                          <strong className="text-[#4F9D8A] block mb-0.5">
                            {lang === "zh" ? "同象不同验复盘：" : "Variance Analysis:"}
                          </strong>
                          {feedback.validationNotes}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-secondary)] italic">
                      {lang === "zh" ? "尚未录入此案例的真实人生反馈。" : "No outcome feedback recorded yet."}
                    </p>
                  )}

                  {/* Pattern Tags */}
                  <div className="flex flex-wrap gap-1">
                    {allTags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          comparatorTags.includes(tag)
                            ? "bg-[#C9A45C] text-[#0D1321] font-semibold"
                            : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Deep Links back to Area 1 & Area 2 */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => jumpToChartInWorkbench(chart.id)}
                    className="inline-flex items-center gap-1 text-[#C9A45C] hover:underline font-medium cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    {t(lang, "openInPractice")}
                  </button>
                  {linkedKp && (
                    <button
                      type="button"
                      onClick={() => jumpToKnowledgePoint(linkedKp.id)}
                      className="inline-flex items-center gap-1 text-[#4F9D8A] hover:underline font-medium cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {t(lang, "openInLearning")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFeedbackModalChartId(chart.id)}
                    className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[#C9A45C] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {lang === "zh" ? "编辑反馈" : "Edit"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

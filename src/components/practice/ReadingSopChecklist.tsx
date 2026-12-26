"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquarePlus,
  Save,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import {
  ChartRecord,
  MasteryStatus,
  PracticeSession,
  SopChecklistState,
} from "@/types/domain";

const EMPTY_SOP: SopChecklistState = {
  step1ClimateAndLords: "",
  step2AffinityEnmity: "",
  step3FormationsShenSha: "",
  step4LimitsAndTransits: "",
  step5FinalJudgment: "",
  completedSteps: [],
};

const SOP_STEPS: Array<{
  num: number;
  field: keyof Omit<SopChecklistState, "completedSteps">;
  titleZh: string;
  titleEn: string;
  hintZh: string;
  hintEn: string;
}> = [
  {
    num: 1,
    field: "step1ClimateAndLords",
    titleZh: "1. 看气象 / 命主与命度主",
    titleEn: "1. Chart Climate, Life Palace & Life Degree Lord",
    hintZh: "评估昼夜盘喜忌、命宫主与命度主庙旺陷弱及受生受克。",
    hintEn: "Assess day/night sect, Life Palace Lord & Life Degree Lord dignity and afflictions.",
  },
  {
    num: 2,
    field: "step2AffinityEnmity",
    titleZh: "2. 抓核心矛盾 (恩仇难用)",
    titleEn: "2. Primary Tension (En / Chou / Nan / Yong)",
    hintZh: "定位对命度主构威胁的难星、解救的恩星以及全盘焦点宫位。",
    hintEn: "Identify the primary afflicting (Nan) vs. mediating (En) planets and contested houses.",
  },
  {
    num: 3,
    field: "step3FormationsShenSha",
    titleZh: "3. 看格局与神煞",
    titleEn: "3. Classical Formations & Auxiliary Stars",
    hintZh: "核查木气同宫、金水相涵、化曜取象及核心神煞加减分。",
    hintEn: "Inspect classical patterns (Wood-Qi, Venus-Mercury), Hua Yao, and key Shen Sha.",
  },
  {
    num: 4,
    field: "step4LimitsAndTransits",
    titleZh: "4. 看行限大运与流年应期",
    titleEn: "4. Major Limit Periods & Annual Triggers",
    hintZh: "结合目标推运年份，查看行限宫主与流年飞星如何引动原局。",
    hintEn: "Examine how the active Major Limit and target year's Annual Flying Stars trigger natal points.",
  },
  {
    num: 5,
    field: "step5FinalJudgment",
    titleZh: "5. 综合断语与盲测思路存档",
    titleEn: "5. Final Judgment (Before Checking Outcome)",
    hintZh: "在查看真实反馈前写下核心结论与信心评估，避免事后诸葛亮。",
    hintEn: "Commit your reading judgment & confidence notes BEFORE revealing real-life feedback.",
  },
];

export function ReadingSopChecklist({
  chart,
  targetYear,
  onTargetYearChange,
}: {
  chart: ChartRecord;
  targetYear: number;
  onTargetYearChange: (year: number) => void;
}) {
  const { lang, db, upsertPracticeSession, setFeedbackModalChartId } = useApp();

  const existing = db.practiceSessions.find((s) => s.chartId === chart.id);
  const existingFeedback = db.caseFeedbacks.find((f) => f.chartId === chart.id);

  const [sop, setSop] = useState<SopChecklistState>(existing?.sopChecklist ?? EMPTY_SOP);
  const [blindMode, setBlindMode] = useState(true);
  const [revealed, setRevealed] = useState(existing?.revealedFeedback ?? false);
  const [mastery, setMastery] = useState<MasteryStatus>(existing?.masteryStatus ?? "unpracticed");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const found = db.practiceSessions.find((s) => s.chartId === chart.id);
    setSop(found?.sopChecklist ?? EMPTY_SOP);
    setRevealed(found?.revealedFeedback ?? false);
    setMastery(found?.masteryStatus ?? "unpracticed");
  }, [chart.id, db.practiceSessions]);

  function toggleStepDone(num: number) {
    setSop((prev) => {
      const exists = prev.completedSteps.includes(num);
      return {
        ...prev,
        completedSteps: exists
          ? prev.completedSteps.filter((n) => n !== num)
          : [...prev.completedSteps, num],
      };
    });
  }

  function saveSession(nextRevealed = revealed, nextMastery = mastery) {
    const session: PracticeSession = {
      id: existing?.id ?? `practice-${chart.id}`,
      chartId: chart.id,
      linkedKnowledgePointId: existing?.linkedKnowledgePointId ?? null,
      targetYear,
      sopChecklist: sop,
      learnerReasoning: sop.step5FinalJudgment,
      revealedFeedback: nextRevealed,
      masteryStatus: nextMastery,
      completedAt: nextRevealed ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    };
    upsertPracticeSession(session);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  }

  function handleReveal() {
    setRevealed(true);
    const nextMastery = mastery === "unpracticed" ? "practicing" : mastery;
    setMastery(nextMastery);
    saveSession(true, nextMastery);
  }

  return (
    <div className="celestial-card p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="font-serif-cjk text-base font-bold text-[#C9A45C]">
            {t(lang, "sopTitle")}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">
            {lang === "zh"
              ? `已完成 ${sop.completedSteps.length}/5 步 · 掌握度状态可随时更新`
              : `${sop.completedSteps.length}/5 steps checked`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span>{t(lang, "targetYear")}</span>
            <input
              type="number"
              min={1950}
              max={2099}
              value={targetYear}
              onChange={(e) => onTargetYearChange(Number(e.target.value) || 2026)}
              className="w-20 px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            />
          </label>

          <button
            type="button"
            onClick={() => setBlindMode((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer ${
              blindMode
                ? "bg-[#C9A45C]/15 border-[#C9A45C]/50 text-[#C9A45C]"
                : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{t(lang, "blindMode")}</span>
          </button>
        </div>
      </div>

      {/* 5 SOP Steps */}
      <div className="space-y-3">
        {SOP_STEPS.map((step) => {
          const checked = sop.completedSteps.includes(step.num);
          return (
            <div
              key={step.num}
              className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleStepDone(step.num)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-left cursor-pointer"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      checked ? "text-[#4F9D8A]" : "text-[var(--text-secondary)] opacity-50"
                    }`}
                  />
                  <span>{lang === "zh" ? step.titleZh : step.titleEn}</span>
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] pl-6">
                {lang === "zh" ? step.hintZh : step.hintEn}
              </p>
              <textarea
                rows={2}
                value={sop[step.field]}
                onChange={(e) => setSop({ ...sop, [step.field]: e.target.value })}
                placeholder={lang === "zh" ? "记录你的推演思路..." : "Write your analysis notes..."}
                className="w-full p-2 rounded-md text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C]"
              />
            </div>
          );
        })}
      </div>

      {/* Mastery & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-1.5 text-xs">
          {(
            [
              ["unpracticed", t(lang, "masteryUnpracticed")],
              ["practicing", t(lang, "masteryPracticing")],
              ["mastered", t(lang, "masteryMastered")],
            ] as Array<[MasteryStatus, string]>
          ).map(([status, label]) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setMastery(status);
                saveSession(revealed, status);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                mastery === status
                  ? "bg-[#4F9D8A] text-white border-[#4F9D8A]"
                  : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => saveSession()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A45C] text-[#0D1321] text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savedNotice ? t(lang, "saved") : lang === "zh" ? "保存推演记录" : "Save Notes"}
          </button>

          <button
            type="button"
            onClick={() => setFeedbackModalChartId(chart.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#4F9D8A] text-[#4F9D8A] hover:bg-[#4F9D8A]/15 text-xs font-semibold cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            {t(lang, "recordFeedbackBtn")}
          </button>
        </div>
      </div>

      {/* Blind-First Outcome Reveal Panel */}
      <div className="p-4 rounded-lg border border-[#C9A45C]/40 bg-[#C9A45C]/5 space-y-2.5">
        {blindMode && !revealed ? (
          <div className="space-y-2.5">
            <p className="text-xs text-[var(--text-secondary)]">{t(lang, "blindModeHint")}</p>
            <button
              type="button"
              onClick={handleReveal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4F9D8A] hover:bg-[#5eb09c] text-white text-xs font-semibold cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              {t(lang, "revealOutcome")}
            </button>
          </div>
        ) : existingFeedback ? (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#4F9D8A]">
                {lang === "zh" ? "真实案例反馈对照（已揭晓）" : "Real-Life Outcome Feedback (Revealed)"}
              </span>
              {existingFeedback.isSample && (
                <span className="px-2 py-0.5 rounded bg-[#C24136]/15 text-[#ff9b93] text-[10px]">
                  {t(lang, "sampleCaseBadge")}
                </span>
              )}
            </div>
            <p><strong>{lang === "zh" ? "性格：" : "Personality: "}</strong>{existingFeedback.personalityTraits}</p>
            <p><strong>{lang === "zh" ? "事业：" : "Career: "}</strong>{existingFeedback.careerIndustry}</p>
            <p><strong>{lang === "zh" ? "感情婚姻：" : "Marriage: "}</strong>{existingFeedback.relationshipsMarriage}</p>
            {existingFeedback.validationNotes && (
              <p className="p-2 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[#C9A45C]">
                <strong>{lang === "zh" ? "复盘要点：" : "Validation Notes: "}</strong>
                {existingFeedback.validationNotes}
              </p>
            )}
          </div>
        ) : (
          <div className="text-xs text-[var(--text-secondary)] flex items-center justify-between gap-2">
            <span>
              {lang === "zh"
                ? "此星盘尚未录入真实人生反馈。"
                : "No real-life outcome feedback recorded for this chart yet."}
            </span>
            <button
              type="button"
              onClick={() => setFeedbackModalChartId(chart.id)}
              className="text-[#4F9D8A] font-semibold hover:underline cursor-pointer"
            >
              {lang === "zh" ? "立即录入" : "Record Now"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

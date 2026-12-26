"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CaseFeedback, MajorLifeEvent } from "@/types/domain";

const SCENARIO_OPTIONS = [
  { id: "career-pivot", zh: "事业转型与晋升", en: "Career Pivot & Promotion" },
  { id: "marriage-timing", zh: "早婚晚婚与感情磨合", en: "Marriage Timing & Dynamics" },
  { id: "wealth-fluctuations", zh: "财富格局与起伏", en: "Wealth Fluctuations" },
  { id: "health-alerts", zh: "健康预警与养护", en: "Health Alerts" },
  { id: "annual-triggers", zh: "流年飞星应期实录", en: "Annual Trigger Case Studies" },
];

export function FeedbackFormModal() {
  const {
    lang,
    db,
    feedbackModalChartId,
    setFeedbackModalChartId,
    upsertCaseFeedback,
  } = useApp();

  const chart = db.charts.find((c) => c.id === feedbackModalChartId) ?? null;
  const existing = db.caseFeedbacks.find((f) => f.chartId === feedbackModalChartId) ?? null;

  const [personalityTraits, setPersonalityTraits] = useState("");
  const [appearanceTraits, setAppearanceTraits] = useState("");
  const [education, setEducation] = useState("");
  const [careerIndustry, setCareerIndustry] = useState("");
  const [wealthLevel, setWealthLevel] = useState("");
  const [relationshipsMarriage, setRelationshipsMarriage] = useState("");
  const [validationNotes, setValidationNotes] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [scenarioPacks, setScenarioPacks] = useState<string[]>([]);
  const [majorEvents, setMajorEvents] = useState<MajorLifeEvent[]>([]);

  useEffect(() => {
    if (!chart) return;
    setPersonalityTraits(existing?.personalityTraits ?? "");
    setAppearanceTraits(existing?.appearanceTraits ?? "");
    setEducation(existing?.education ?? "");
    setCareerIndustry(existing?.careerIndustry ?? "");
    setWealthLevel(existing?.wealthLevel ?? "");
    setRelationshipsMarriage(existing?.relationshipsMarriage ?? "");
    setValidationNotes(existing?.validationNotes ?? "");
    setTagsText((existing?.linkedTags ?? chart.autoTags).join(" "));
    setScenarioPacks(existing?.scenarioPacks ?? []);
    setMajorEvents(existing?.majorEvents ?? []);
  }, [chart, existing]);

  if (!feedbackModalChartId || !chart) return null;

  function addEventRow() {
    setMajorEvents((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        year: 2024,
        ganzhi: "甲辰年",
        category: "career",
        activeTransit: "",
        description: "",
      },
    ]);
  }

  function updateEventRow(idx: number, patch: Partial<MajorLifeEvent>) {
    setMajorEvents((prev) => prev.map((ev, i) => (i === idx ? { ...ev, ...patch } : ev)));
  }

  function removeEventRow(idx: number) {
    setMajorEvents((prev) => prev.filter((_, i) => i !== idx));
  }

  function toggleScenario(id: string) {
    setScenarioPacks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!chart) return;
    const parsedTags = tagsText
      .split(/[\s,，]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.startsWith("#") ? s : `#${s}`));

    const payload: CaseFeedback = {
      id: existing?.id ?? `fb-${chart.id}`,
      chartId: chart.id,
      personalityTraits,
      appearanceTraits,
      education,
      careerIndustry,
      wealthLevel,
      relationshipsMarriage,
      majorEvents,
      validationNotes,
      linkedTags: Array.from(new Set([...chart.autoTags, ...parsedTags])),
      scenarioPacks,
      isSample: false,
      updatedAt: new Date().toISOString(),
    };

    upsertCaseFeedback(payload);
    setFeedbackModalChartId(null);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto celestial-card gold-ring p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <p className="text-[11px] text-[#4F9D8A] font-semibold">
              {chart.label} · {chart.ephemerisSource}
            </p>
            <h2 className="font-serif-cjk text-lg font-bold text-[#C9A45C]">
              {lang === "zh" ? "录入真实人生反馈（匿名档案）" : "Record Real-Life Case Feedback"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackModalChartId(null)}
            className="p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "性格特征" : "Personality Traits"}
              </label>
              <textarea
                rows={2}
                value={personalityTraits}
                onChange={(e) => setPersonalityTraits(e.target.value)}
                className="w-full p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "外貌体态特征" : "Appearance Traits"}
              </label>
              <textarea
                rows={2}
                value={appearanceTraits}
                onChange={(e) => setAppearanceTraits(e.target.value)}
                className="w-full p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "学历背景" : "Education"}
              </label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "事业行业" : "Career / Industry"}
              </label>
              <input
                type="text"
                value={careerIndustry}
                onChange={(e) => setCareerIndustry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "财富层级与结构" : "Wealth Level"}
              </label>
              <input
                type="text"
                value={wealthLevel}
                onChange={(e) => setWealthLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[var(--text-secondary)]">
                {lang === "zh" ? "感情与婚姻（配偶画像/婚期）" : "Relationships & Marriage"}
              </label>
              <input
                type="text"
                value={relationshipsMarriage}
                onChange={(e) => setRelationshipsMarriage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
            </div>
          </div>

          {/* Timestamped Major Life Events */}
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#C9A45C]">
                {lang === "zh" ? "重大流年应事记录" : "Timestamped Major Life Events"}
              </span>
              <button
                type="button"
                onClick={addEventRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[#C9A45C] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "zh" ? "添加流年事件" : "Add Event"}
              </button>
            </div>
            {majorEvents.map((ev, idx) => (
              <div
                key={ev.id}
                className="p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="number"
                  value={ev.year}
                  onChange={(e) => updateEventRow(idx, { year: Number(e.target.value) })}
                  className="sm:col-span-2 px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                  placeholder="2022"
                />
                <input
                  type="text"
                  value={ev.ganzhi}
                  onChange={(e) => updateEventRow(idx, { ganzhi: e.target.value })}
                  className="sm:col-span-2 px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                  placeholder="壬寅年"
                />
                <input
                  type="text"
                  value={ev.activeTransit}
                  onChange={(e) => updateEventRow(idx, { activeTransit: e.target.value })}
                  className="sm:col-span-3 px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                  placeholder={lang === "zh" ? "对应行限/流年飞星" : "Active transit"}
                />
                <input
                  type="text"
                  value={ev.description}
                  onChange={(e) => updateEventRow(idx, { description: e.target.value })}
                  className="sm:col-span-4 px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                  placeholder={lang === "zh" ? "实际应验事件描述" : "Event outcome"}
                />
                <button
                  type="button"
                  onClick={() => removeEventRow(idx)}
                  className="sm:col-span-1 text-[#C24136] flex justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Validation Notes */}
          <div>
            <label className="block mb-1 text-[var(--text-secondary)]">
              {lang === "zh" ? "复盘对照笔记（预测 vs 真实差异）" : "Validation Notes & Discrepancies"}
            </label>
            <textarea
              rows={2}
              value={validationNotes}
              onChange={(e) => setValidationNotes(e.target.value)}
              className="w-full p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            />
          </div>

          {/* Linked Tags & Scenario Packs */}
          <div className="space-y-2">
            <label className="block text-[var(--text-secondary)]">
              {lang === "zh" ? "关联检索标签（空格分隔）" : "Linked Pattern Tags (space-separated)"}
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SCENARIO_OPTIONS.map((sc) => {
                const active = scenarioPacks.includes(sc.id);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => toggleScenario(sc.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                      active
                        ? "bg-[#4F9D8A] text-white border-[#4F9D8A]"
                        : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {lang === "zh" ? sc.zh : sc.en}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] font-semibold cursor-pointer"
          >
            {lang === "zh" ? "保存真实案例反馈" : "Save Case Feedback"}
          </button>
        </form>
      </div>
    </div>
  );
}

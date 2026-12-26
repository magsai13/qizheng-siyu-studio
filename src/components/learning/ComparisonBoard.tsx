"use client";

import React, { useState } from "react";
import { AlertTriangle, Check, Clock, Compass, Save, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { KnowledgePoint } from "@/types/domain";

export function ComparisonBoard({
  knowledgePoints,
}: {
  knowledgePoints: KnowledgePoint[];
}) {
  const {
    lang,
    db,
    updateKnowledgePointSynthesis,
    jumpToSamePatternComparator,
    setActiveArea,
  } = useApp();

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  function handleSaveSynthesis(kpId: string, currentValue: string) {
    updateKnowledgePointSynthesis(kpId, currentValue);
    setSavedIds((prev) => ({ ...prev, [kpId]: true }));
    setTimeout(() => {
      setSavedIds((prev) => ({ ...prev, [kpId]: false }));
    }, 1500);
  }

  // Primary comparison teachers (凡焱, 谢之念, plus any additional teachers that have notes)
  const displayTeachers = db.teachers.slice(0, 3);

  return (
    <div className="space-y-5">
      {knowledgePoints.map((kp) => {
        const linkedNotes = db.notes.filter(
          (n) => n.knowledgePointId === kp.id || n.tags.includes(kp.canonicalTag)
        );
        const synthesisValue = drafts[kp.id] ?? kp.mySynthesis;
        const relatedCaseCount = db.charts.filter((c) =>
          c.autoTags.includes(kp.canonicalTag)
        ).length;

        return (
          <article
            key={kp.id}
            id={`kp-${kp.id}`}
            className="celestial-card gold-ring overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#C9A45C]/20 text-[#C9A45C] border border-[#C9A45C]/40">
                    {kp.canonicalTag}
                  </span>
                  <h3 className="font-serif-cjk text-base sm:text-lg font-bold">
                    {lang === "zh" ? kp.titleZh : kp.titleEn}
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {lang === "zh" ? kp.summaryZh : kp.summaryEn}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSamePatternComparator([kp.canonicalTag])}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#4F9D8A]/50 text-[#4F9D8A] hover:bg-[#4F9D8A]/15 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {lang === "zh"
                      ? `同象案例 (${relatedCaseCount})`
                      : `Cases (${relatedCaseCount})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveArea("practice")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#C9A45C]/50 text-[#C9A45C] hover:bg-[#C9A45C]/15 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{lang === "zh" ? "去练盘" : "Practice"}</span>
                </button>
              </div>
            </div>

            {/* Multi-Teacher Side-by-Side Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)]">
              {displayTeachers.map((teacher) => {
                const teacherNotes = linkedNotes.filter((n) => n.teacherId === teacher.id);
                return (
                  <div key={teacher.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${teacher.colorAccent}22`,
                          color: teacher.colorAccent,
                          border: `1px solid ${teacher.colorAccent}55`,
                        }}
                      >
                        {teacher.name} ({teacher.englishName})
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        {teacherNotes.length} {lang === "zh" ? "条笔记" : "note(s)"}
                      </span>
                    </div>

                    {teacherNotes.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)] italic py-3">
                        {lang === "zh"
                          ? `尚未导入 ${teacher.name} 关于 ${kp.canonicalTag} 的笔记。`
                          : `No notes yet from ${teacher.englishName} on ${kp.canonicalTag}.`}
                      </p>
                    ) : (
                      teacherNotes.map((note) => (
                        <div key={note.id} className="space-y-2 text-xs">
                          {note.isSample && (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C24136]/15 border border-[#C24136]/35 text-[10px] text-[#ff9b93]">
                              <AlertTriangle className="w-3 h-3" />
                              <span>{t(lang, "sampleBadge")}</span>
                            </div>
                          )}
                          <h4 className="font-semibold text-[var(--text-primary)]">{note.title}</h4>
                          {note.mnemonicKoujue && (
                            <div className="p-2 rounded bg-[#C9A45C]/10 border border-[#C9A45C]/25">
                              <span className="font-semibold text-[#C9A45C] block text-[11px]">
                                {t(lang, "koujue")}
                              </span>
                              <p className="mt-0.5 whitespace-pre-wrap">{note.mnemonicKoujue}</p>
                            </div>
                          )}
                          <p className="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
                            {note.explanationMd}
                          </p>
                          {note.caveatsMd && (
                            <div className="p-2 rounded bg-[#C24136]/10 border border-[#C24136]/25 text-[11px]">
                              <span className="font-semibold text-[#e57368] block">
                                {t(lang, "caveats")}
                              </span>
                              {note.caveatsMd}
                            </div>
                          )}
                          {note.videoTimestamps.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {note.videoTimestamps.map((ts, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[10px] text-[var(--text-secondary)]"
                                >
                                  <Clock className="w-3 h-3 text-[#C9A45C]" />
                                  {ts.time} · {ts.label}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>

            {/* Editable "我的融会贯通" (My Synthesis) */}
            <div className="p-4 sm:p-5 border-t border-[var(--border-subtle)] bg-[#C9A45C]/5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#C9A45C]">
                  {t(lang, "mySynthesis")}
                </label>
                <button
                  type="button"
                  onClick={() => handleSaveSynthesis(kp.id, synthesisValue)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] text-xs font-semibold cursor-pointer"
                >
                  {savedIds[kp.id] ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {t(lang, "saved")}
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      {t(lang, "saveSynthesis")}
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={2}
                value={synthesisValue}
                onChange={(e) =>
                  setDrafts((prev) => ({ ...prev, [kp.id]: e.target.value }))
                }
                placeholder={
                  lang === "zh"
                    ? "结合凡焱与谢之念两位老师的观点，沉淀你自己的看盘判断优先级与实战心得..."
                    : "Record your own synthesized takeaway reconciling multiple teachers..."
                }
                className="w-full p-2.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C]"
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}

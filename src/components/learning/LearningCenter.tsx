"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Columns2,
  FolderPlus,
  List,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { ComparisonBoard } from "@/components/learning/ComparisonBoard";
import { IngestPanel } from "@/components/learning/IngestPanel";

export function LearningCenter() {
  const {
    lang,
    db,
    globalSearch,
    selectedKnowledgePointId,
    setSelectedKnowledgePointId,
    deleteStudyNote,
  } = useApp();

  const [viewMode, setViewMode] = useState<"comparison" | "category">("comparison");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");
  const [showIngest, setShowIngest] = useState(false);

  const filteredKps = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return db.knowledgePoints.filter((kp) => {
      if (selectedKnowledgePointId && kp.id === selectedKnowledgePointId) return true;
      if (selectedCategoryId !== "ALL" && kp.categoryId !== selectedCategoryId) return false;
      if (!q) return true;
      return (
        kp.canonicalTag.toLowerCase().includes(q) ||
        kp.titleZh.toLowerCase().includes(q) ||
        kp.titleEn.toLowerCase().includes(q) ||
        kp.mySynthesis.toLowerCase().includes(q)
      );
    });
  }, [db.knowledgePoints, selectedCategoryId, globalSearch, selectedKnowledgePointId]);

  const filteredNotes = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return db.notes.filter((note) => {
      if (selectedCategoryId !== "ALL" && note.categoryId !== selectedCategoryId) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.explanationMd.toLowerCase().includes(q) ||
        note.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [db.notes, selectedCategoryId, globalSearch]);

  // Prioritize knowledge points that have notes or synthesis when viewing ALL in Comparison mode
  const orderedComparisonKps = useMemo(() => {
    if (selectedKnowledgePointId) {
      return filteredKps.filter((kp) => kp.id === selectedKnowledgePointId);
    }
    return [...filteredKps].sort((a, b) => {
      const aCount = db.notes.filter(
        (n) => n.knowledgePointId === a.id || n.tags.includes(a.canonicalTag)
      ).length;
      const bCount = db.notes.filter(
        (n) => n.knowledgePointId === b.id || n.tags.includes(b.canonicalTag)
      ).length;
      return bCount - aCount;
    });
  }, [filteredKps, db.notes, selectedKnowledgePointId]);

  return (
    <div className="space-y-6">
      {/* Section Header & View Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-cjk text-xl sm:text-2xl font-bold text-[#C9A45C]">
            {t(lang, "area1Title")}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
            {t(lang, "area1Subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setViewMode("comparison")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewMode === "comparison"
                  ? "bg-[#C9A45C] text-[#0D1321]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {t(lang, "viewComparison")}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("category")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewMode === "category"
                  ? "bg-[#C9A45C] text-[#0D1321]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              {t(lang, "viewCategory")}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowIngest((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F9D8A] hover:bg-[#5eb09c] text-white text-xs font-semibold cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            {t(lang, "ingestMaterials")}
          </button>
        </div>
      </div>

      {/* Collapsible Ingestion & Google Drive Sync Panel */}
      {showIngest && <IngestPanel onClose={() => setShowIngest(false)} />}

      {/* 7 Learning Categories Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedCategoryId("ALL");
            setSelectedKnowledgePointId(null);
          }}
          className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
            selectedCategoryId === "ALL" && !selectedKnowledgePointId
              ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C] font-semibold"
              : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#C9A45C]"
          }`}
        >
          {lang === "zh" ? "全部 7 大专题" : "All 7 Categories"} ({db.knowledgePoints.length})
        </button>

        {db.categories.map((cat) => {
          const active = selectedCategoryId === cat.id && !selectedKnowledgePointId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategoryId(cat.id);
                setSelectedKnowledgePointId(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                active
                  ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C] font-semibold"
                  : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#C9A45C]"
              }`}
            >
              {cat.orderIndex}. {lang === "zh" ? cat.titleZh : cat.titleEn}
            </button>
          );
        })}

        {selectedKnowledgePointId && (
          <button
            type="button"
            onClick={() => setSelectedKnowledgePointId(null)}
            className="px-3 py-1.5 rounded-full text-xs bg-[#C24136]/20 border border-[#C24136]/40 text-[#ff9b93] cursor-pointer"
          >
            {lang === "zh" ? "清除单知识点聚焦 ✕" : "Clear Focus ✕"}
          </button>
        )}
      </div>

      {/* Main Content */}
      {viewMode === "comparison" ? (
        <ComparisonBoard knowledgePoints={orderedComparisonKps} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.length === 0 ? (
            <div className="col-span-full celestial-card p-8 text-center text-sm text-[var(--text-secondary)]">
              {lang === "zh"
                ? "当前分类暂无笔记，点击右上角「导入资料」粘贴讲义或连接 Google Drive。"
                : "No notes in this category yet. Use Ingest Materials above to add study notes."}
            </div>
          ) : (
            filteredNotes.map((note) => {
              const teacher = db.teachers.find((tc) => tc.id === note.teacherId);
              return (
                <div key={note.id} className="celestial-card p-4 space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {teacher && (
                          <span
                            className="text-[11px] font-semibold px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: `${teacher.colorAccent}22`,
                              color: teacher.colorAccent,
                            }}
                          >
                            {teacher.name}
                          </span>
                        )}
                        {note.isSample && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#C24136]/15 text-[10px] text-[#ff9b93]">
                            <AlertTriangle className="w-3 h-3" />
                            {t(lang, "sampleBadge")}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteStudyNote(note.id)}
                        className="text-[var(--text-secondary)] hover:text-[#C24136] p-1 cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h4 className="font-serif-cjk font-bold text-sm">{note.title}</h4>
                    <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap line-clamp-4">
                      {note.explanationMd}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full text-[10px] bg-[#C9A45C]/15 text-[#C9A45C]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

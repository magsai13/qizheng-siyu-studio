"use client";

import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FolderSync,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { exportChartsToHuangsidiCsv } from "@/lib/parsers/huangsidiParser";
import { AppDatabaseSnapshot } from "@/types/domain";

export function SettingsModal() {
  const {
    lang,
    db,
    settingsOpen,
    setSettingsOpen,
    clearAllSampleData,
    resetSampleData,
    importFullSnapshot,
    addTeacher,
    storageMode,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [teacherName, setTeacherName] = useState("");
  const [teacherEn, setTeacherEn] = useState("");
  const [teacherBio, setTeacherBio] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  if (!settingsOpen) return null;

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qizheng-siyu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(lang === "zh" ? "已导出完整 JSON 备份。" : "Exported full JSON backup.");
  }

  function handleExportCsv() {
    const csv = exportChartsToHuangsidiCsv(db.charts);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qizheng-siyu-charts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(lang === "zh" ? "已导出兼容 huangsidi 的 CSV 案例表。" : "Exported huangsidi-compatible CSV.");
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppDatabaseSnapshot;
        if (!parsed.knowledgePoints || !parsed.charts) {
          setStatusMsg(lang === "zh" ? "JSON 文件格式无效。" : "Invalid backup JSON format.");
          return;
        }
        importFullSnapshot(parsed);
        setStatusMsg(lang === "zh" ? "已成功恢复完整备份数据。" : "Backup snapshot restored.");
      } catch {
        setStatusMsg(lang === "zh" ? "解析 JSON 失败。" : "Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function handleClearSamples() {
    if (window.confirm(t(lang, "clearSamplesConfirm"))) {
      clearAllSampleData();
      setStatusMsg(lang === "zh" ? "已清空所有示范数据，保留了您的自建记录。" : "All sample records cleared.");
    }
  }

  function handleAddTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (!teacherName.trim()) return;
    addTeacher(teacherName, teacherEn, teacherBio);
    setTeacherName("");
    setTeacherEn("");
    setTeacherBio("");
    setStatusMsg(lang === "zh" ? "已添加新老师/笔记来源。" : "Added new teacher/source.");
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto celestial-card gold-ring p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-serif-cjk text-lg font-bold text-[#C9A45C]">
            {t(lang, "settings")}
          </h2>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="p-1 rounded-md hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-lg bg-[#4F9D8A]/15 border border-[#4F9D8A]/40 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F9D8A]" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* 1. Storage & Google Drive Setup Checklist */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <FolderSync className="w-4 h-4 text-[#C9A45C]" />
            {lang === "zh" ? "云端存储与 Google Drive 接入清单" : "Cloud Storage & Google Drive Setup Checklist"}
          </h3>
          <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs space-y-1.5 text-[var(--text-secondary)]">
            <p>
              <strong className="text-[var(--text-primary)]">
                {lang === "zh" ? "当前数据库模式：" : "Storage Mode: "}
              </strong>
              {storageMode === "demo-local" ? "Demo Mode (localStorage)" : "Supabase PostgreSQL"}
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                {lang === "zh"
                  ? "Supabase：执行 supabase/migrations/001_init.sql 并在 Vercel 配置 NEXT_PUBLIC_SUPABASE_URL 与 NEXT_PUBLIC_SUPABASE_ANON_KEY。"
                  : "Supabase: Apply supabase/migrations/001_init.sql and set NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY."}
              </li>
              <li>
                {lang === "zh"
                  ? "Google Drive：配置 GOOGLE_DRIVE_FOLDER_ID 与 GOOGLE_DRIVE_FOLDER_URL 后即可对接课程视频/音频/讲义目录。"
                  : "Google Drive: Set GOOGLE_DRIVE_FOLDER_ID & GOOGLE_DRIVE_FOLDER_URL to connect your future study folder."}
              </li>
              <li>
                {lang === "zh"
                  ? "AI 提炼适配器：当前使用内置 Stub 解析器，后续在 src/lib/ai/noteProcessor.ts 接入 Gemini/OpenAI Key 即可自动转写。"
                  : "AI Adapter: Built-in Stub extractor active; plug in Gemini/OpenAI in src/lib/ai/noteProcessor.ts when ready."}
              </li>
            </ul>
          </div>
        </section>

        {/* 2. Data Portability & Sample Data Cleanup */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">
            {lang === "zh" ? "数据备份、导出与示范数据管理" : "Backup, Export & Sample Data Management"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[#C9A45C] text-xs font-medium cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C9A45C]" />
              {t(lang, "exportJson")}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[#C9A45C] text-xs font-medium cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#4F9D8A]" />
              {t(lang, "importJson")}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[#C9A45C] text-xs font-medium cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#4F9D8A]" />
              {t(lang, "exportCsv")}
            </button>

            <button
              type="button"
              onClick={handleClearSamples}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#C24136]/15 border border-[#C24136]/40 hover:bg-[#C24136]/25 text-xs font-medium text-[#ff9b93] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              {t(lang, "clearSamples")}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              resetSampleData();
              setStatusMsg(lang === "zh" ? "已恢复初始示范数据。" : "Restored default sample data.");
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[#C9A45C] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === "zh" ? "恢复初始示范数据" : "Restore default sample seed"}
          </button>
        </section>

        {/* 3. Extensible Teachers Manager */}
        <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="text-sm font-semibold">
            {lang === "zh" ? "老师与笔记来源管理（可扩展）" : "Teachers & Note Sources (Extensible)"}
          </h3>
          <div className="flex flex-wrap gap-2">
            {db.teachers.map((teacher) => (
              <span
                key={teacher.id}
                className="px-2.5 py-1 rounded-full text-xs border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
              >
                {teacher.name} ({teacher.englishName})
              </span>
            ))}
          </div>
          <form onSubmit={handleAddTeacher} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder={lang === "zh" ? "老师中文名 / 来源" : "Teacher Name (ZH)"}
              className="px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            />
            <input
              type="text"
              value={teacherEn}
              onChange={(e) => setTeacherEn(e.target.value)}
              placeholder={lang === "zh" ? "英文名（选填）" : "English Name"}
              className="px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A45C] text-[#0D1321] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t(lang, "addTeacher")}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

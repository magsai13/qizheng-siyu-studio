"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  FileText,
  RefreshCw,
  Sparkles,
  Upload,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { StructuredNoteDraft } from "@/lib/ai/noteProcessor";

interface DriveStatusResponse {
  configured: boolean;
  folderId: string | null;
  folderUrl: string | null;
  supportedTypes: string[];
  checklist: string[];
}

export function IngestPanel({ onClose }: { onClose?: () => void }) {
  const { lang, db, addStudyNote } = useApp();
  const [driveStatus, setDriveStatus] = useState<DriveStatusResponse | null>(null);
  const [syncMessage, setSyncMessage] = useState("");
  const [syncing, setSyncing] = useState(false);

  const [sourceTitle, setSourceTitle] = useState("");
  const [teacherId, setTeacherId] = useState(db.teachers[0]?.id ?? "teacher-fanyan");
  const [categoryId, setCategoryId] = useState(db.categories[1]?.id ?? "cat-2");
  const [rawText, setRawText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [draft, setDraft] = useState<StructuredNoteDraft | null>(null);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    fetch("/api/drive/sync")
      .then((r) => r.json())
      .then((data: DriveStatusResponse) => setDriveStatus(data))
      .catch(() => {});
  }, []);

  async function handleDriveSync() {
    setSyncing(true);
    setSyncMessage("");
    try {
      const res = await fetch("/api/drive/sync", { method: "POST" });
      const data = (await res.json()) as { message?: string };
      setSyncMessage(data.message || "Sync checked.");
    } catch {
      setSyncMessage(lang === "zh" ? "同步请求失败" : "Sync request failed");
    } finally {
      setSyncing(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSourceTitle(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(String(reader.result ?? ""));
    };
    reader.readAsText(file);
  }

  async function handleProcessAi() {
    if (!rawText.trim()) return;
    setProcessing(true);
    setSavedNotice("");
    try {
      const res = await fetch("/api/ingest/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, sourceTitle, teacherId, categoryId }),
      });
      const data = (await res.json()) as { ok?: boolean; draft?: StructuredNoteDraft };
      if (data.ok && data.draft) {
        setDraft(data.draft);
      }
    } finally {
      setProcessing(false);
    }
  }

  function handleSaveDraft() {
    if (!draft) return;
    addStudyNote({
      teacherId: draft.teacherId,
      categoryId: draft.categoryId,
      knowledgePointId: draft.knowledgePointId,
      title: draft.title,
      sourceFile: draft.sourceFile,
      videoTimestamps: draft.videoTimestamps,
      mnemonicKoujue: draft.mnemonicKoujue,
      explanationMd: draft.explanationMd,
      caveatsMd: draft.caveatsMd,
      tags: draft.tags,
      isSample: false,
    });
    setDraft(null);
    setRawText("");
    setSourceTitle("");
    setSavedNotice(lang === "zh" ? "笔记已入库并关联到对应知识点！" : "Note saved and linked to knowledge point!");
    if (onClose) {
      setTimeout(() => onClose(), 800);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: Google Drive Future-Proof Sync Card */}
      <div className="celestial-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h3 className="font-serif-cjk text-base font-bold">{t(lang, "driveSyncTitle")}</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {driveStatus?.configured
                  ? `Folder ID: ${driveStatus.folderId}`
                  : lang === "zh"
                    ? "尚未连接 Google Drive 文件夹（零报错安全运行中）"
                    : "Drive folder not yet connected (running cleanly in ready state)"}
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] border border-[#C9A45C]/40 text-[#C9A45C]">
            {driveStatus?.configured ? "Configured" : "Ready / Unconfigured"}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs space-y-1.5">
          <p className="font-medium text-[#C9A45C]">
            {lang === "zh" ? "支持素材格式：" : "Supported formats:"}{" "}
            <span className="text-[var(--text-secondary)]">
              {(driveStatus?.supportedTypes ?? [".mp4", ".mp3", ".m4a", ".txt", ".md", ".docx", ".pdf"]).join(" · ")}
            </span>
          </p>
          <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
            {(driveStatus?.checklist ?? []).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={handleDriveSync}
          disabled={syncing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C9A45C]/50 hover:bg-[#C9A45C]/15 text-xs font-medium text-[#C9A45C] transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
          {lang === "zh" ? "检查 Google Drive 同步状态" : "Check Google Drive Sync Status"}
        </button>

        {syncMessage && (
          <p className="text-xs p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            {syncMessage}
          </p>
        )}
      </div>

      {/* Right: Manual Paste / Upload Transcript -> /api/ingest/process */}
      <div className="celestial-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#4F9D8A]" />
            <h3 className="font-serif-cjk text-base font-bold">{t(lang, "manualPasteTitle")}</h3>
          </div>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border border-[var(--border-subtle)] hover:border-[#C9A45C] cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>{lang === "zh" ? "上传 .md/.txt" : "Upload .md/.txt"}</span>
            <input type="file" accept=".md,.txt" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            value={sourceTitle}
            onChange={(e) => setSourceTitle(e.target.value)}
            placeholder={lang === "zh" ? "课程/讲义标题" : "Source title"}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
          />
          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
          >
            {db.teachers.map((tc) => (
              <option key={tc.id} value={tc.id}>
                {tc.name} ({tc.englishName})
              </option>
            ))}
          </select>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
          >
            {db.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {lang === "zh" ? cat.titleZh : cat.titleEn}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={
            lang === "zh"
              ? "粘贴课程逐字稿或 Markdown 笔记（支持带时间戳如 [00:12:30] 以及「口诀：」「禁忌：」与 #紫气守命 标签）..."
              : "Paste transcript or Markdown notes (supports timestamps like [00:12:30], 口诀/禁忌 lines, and #tags)..."
          }
          className="w-full p-3 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C]"
        />

        <button
          type="button"
          onClick={handleProcessAi}
          disabled={processing || !rawText.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          {processing ? (lang === "zh" ? "正在提炼..." : "Extracting...") : t(lang, "processWithAi")}
        </button>

        {savedNotice && (
          <div className="p-2.5 rounded-lg bg-[#4F9D8A]/15 border border-[#4F9D8A]/40 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F9D8A]" />
            <span>{savedNotice}</span>
          </div>
        )}

        {draft && (
          <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border border-[#C9A45C]/50 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#C9A45C]">{draft.title}</span>
              <span className="text-[10px] text-[var(--text-secondary)]">{draft.providerUsed}</span>
            </div>
            <p>
              <strong>{t(lang, "koujue")}：</strong>
              {draft.mnemonicKoujue}
            </p>
            <p>
              <strong>{t(lang, "caveats")}：</strong>
              {draft.caveatsMd}
            </p>
            <div className="flex flex-wrap gap-1">
              {draft.tags.map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-full bg-[#C9A45C]/20 text-[#C9A45C] text-[10px]">
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="mt-2 px-3 py-1.5 rounded-md bg-[#4F9D8A] text-white font-medium cursor-pointer"
            >
              {lang === "zh" ? "确认保存至知识库" : "Confirm & Save Note"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

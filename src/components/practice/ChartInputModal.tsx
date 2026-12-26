"use client";

import React, { useState } from "react";
import { Calculator, FileSpreadsheet, FileText, Upload, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { EphemerisSource } from "@/types/domain";
import { defaultEphemerisAdapter } from "@/lib/ephemeris/astronomyEngineAdapter";
import { parseMoiraText, MoiraParseResult } from "@/lib/parsers/moiraParser";
import {
  buildChartsFromCsvRows,
  CsvColumnMapping,
  CsvPreviewResult,
  parseHuangsidiSummary,
  HuangsidiTextParseResult,
  previewHuangsidiCsv,
} from "@/lib/parsers/huangsidiParser";

type TabId = "manual" | "moira" | "huangsidi";

export function ChartInputModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { lang, addChart, addChartsBatch } = useApp();
  const [tab, setTab] = useState<TabId>("manual");

  // Tab 1: Manual Birth-Time state
  const [label, setLabel] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "unknown">("female");
  const [calendarType, setCalendarType] = useState<"gregorian" | "lunar">("gregorian");
  const [date, setDate] = useState("1995-08-15");
  const [time, setTime] = useState("10:30");
  const [birthplace, setBirthplace] = useState("上海");
  const [longitude, setLongitude] = useState(121.47);
  const latitude = 31.23;
  const [ephemerisSource, setEphemerisSource] = useState<EphemerisSource>("Manual");

  // Tab 2: Moira state
  const [moiraText, setMoiraText] = useState("");
  const [moiraPreview, setMoiraPreview] = useState<MoiraParseResult | null>(null);

  // Tab 3: huangsidi state
  const [hsText, setHsText] = useState("");
  const [hsPreview, setHsPreview] = useState<HuangsidiTextParseResult | null>(null);
  const [csvPreview, setCsvPreview] = useState<CsvPreviewResult | null>(null);
  const [csvMapping, setCsvMapping] = useState<CsvColumnMapping | null>(null);

  if (!open) return null;

  function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    const calc = defaultEphemerisAdapter.calculateChart({
      date,
      time,
      longitude: Number(longitude) || 120,
      latitude: Number(latitude) || 31,
      birthplace,
      calendarType,
      ephemerisSource,
    });
    addChart({
      label: label.trim() || `手动排盘 (${date} ${time})`,
      gender,
      birthInfo: calc.birthInfo,
      ephemerisSource,
      palaces: calc.palaces,
      autoTags: calc.autoTags,
      notes: `由内置 ${calc.engineName} 实时计算生成`,
      isSample: false,
    });
    onClose();
  }

  function handleMoiraPreview() {
    if (!moiraText.trim()) return;
    setMoiraPreview(parseMoiraText(moiraText));
  }

  function handleCommitMoira() {
    if (!moiraPreview) return;
    addChart(moiraPreview.chartDraft);
    setMoiraPreview(null);
    setMoiraText("");
    onClose();
  }

  function handleHsTextPreview() {
    if (!hsText.trim()) return;
    setHsPreview(parseHuangsidiSummary(hsText));
  }

  function handleCommitHsText() {
    if (!hsPreview) return;
    addChart(hsPreview.chartDraft);
    setHsPreview(null);
    setHsText("");
    onClose();
  }

  function handleCsvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const preview = previewHuangsidiCsv(String(reader.result ?? ""));
      setCsvPreview(preview);
      setCsvMapping(preview.suggestedMapping);
    };
    reader.readAsText(file);
  }

  function handleCommitCsv() {
    if (!csvPreview || !csvMapping) return;
    const drafts = buildChartsFromCsvRows(csvPreview.rows, csvMapping);
    if (drafts.length > 0) {
      addChartsBatch(drafts);
      setCsvPreview(null);
      setCsvMapping(null);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto celestial-card gold-ring p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-serif-cjk text-lg font-bold text-[#C9A45C]">
            {lang === "zh" ? "新建 / 多源导入星盘" : "Create / Multi-Source Chart Importer"}
          </h2>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Tabs */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab("manual")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              tab === "manual"
                ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C]"
                : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            {lang === "zh" ? "手动生辰排盘" : "Manual Birth Entry"}
          </button>
          <button
            type="button"
            onClick={() => setTab("moira")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              tab === "moira"
                ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C]"
                : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Moira 文本导入
          </button>
          <button
            type="button"
            onClick={() => setTab("huangsidi")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              tab === "huangsidi"
                ? "bg-[#C9A45C] text-[#0D1321] border-[#C9A45C]"
                : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            huangsidi 概要/CSV
          </button>
        </div>

        {/* TAB 1: Manual Birth-Time Entry with astronomy-engine */}
        {tab === "manual" && (
          <form onSubmit={handleCreateManual} className="space-y-3 text-xs">
            <p className="text-[var(--text-secondary)]">
              {lang === "zh"
                ? "内置 astronomy-engine 天文引擎计算日月五星真实黄道经度与四余古典公式，自动换算真太阳时并标注历制来源。"
                : "Powered by astronomy-engine for real planetary ecliptic longitudes + classical Four Remainders & True Solar Time."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "匿名代号 / 命盘名称" : "Anonymized Label"}
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={lang === "zh" ? "如：案例-M01 (匿名)" : "e.g. Case-M01"}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "排盘历制标记（必填）" : "Ephemeris Source Tag"}
                </label>
                <select
                  value={ephemerisSource}
                  onChange={(e) => setEphemerisSource(e.target.value as EphemerisSource)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                >
                  <option value="Manual">Manual (回归黄道默认)</option>
                  <option value="huangsidi-回归黄道">huangsidi-回归黄道</option>
                  <option value="huangsidi-恒星今制">huangsidi-恒星今制</option>
                  <option value="huangsidi-恒星古制">huangsidi-恒星古制</option>
                  <option value="Moira">Moira</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "出生日期" : "Birth Date"}
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "出生时间 (24小时制)" : "Birth Time"}
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "性别 / 历法" : "Gender & Calendar"}
                </label>
                <div className="flex gap-2">
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as "male" | "female" | "unknown")}
                    className="flex-1 px-2.5 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                  >
                    <option value="female">{lang === "zh" ? "坤造 (女)" : "Female"}</option>
                    <option value="male">{lang === "zh" ? "乾造 (男)" : "Male"}</option>
                    <option value="unknown">{lang === "zh" ? "未知" : "Unknown"}</option>
                  </select>
                  <select
                    value={calendarType}
                    onChange={(e) => setCalendarType(e.target.value as "gregorian" | "lunar")}
                    className="flex-1 px-2.5 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                  >
                    <option value="gregorian">{lang === "zh" ? "公历" : "Gregorian"}</option>
                    <option value="lunar">{lang === "zh" ? "农历" : "Lunar"}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block mb-1 text-[var(--text-secondary)]">
                  {lang === "zh" ? "出生地与经度 (用于真太阳时)" : "Birthplace & Longitude"}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={birthplace}
                    onChange={(e) => setBirthplace(e.target.value)}
                    className="flex-1 px-2.5 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    className="w-24 px-2.5 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                    title="Longitude (East +)"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] font-semibold cursor-pointer"
            >
              {lang === "zh" ? "计算并生成星盘" : "Calculate & Create Chart"}
            </button>
          </form>
        )}

        {/* TAB 2: Moira Text Importer */}
        {tab === "moira" && (
          <div className="space-y-3 text-xs">
            <p className="text-[var(--text-secondary)]">
              {lang === "zh"
                ? "粘贴 Moira 桌面版或 Web 版导出的繁/简体中文文本，系统自动转换简繁并预览识别结果。"
                : "Paste Moira Chinese text output (Traditional or Simplified). Auto-normalizes and previews before saving."}
            </p>
            <textarea
              rows={6}
              value={moiraText}
              onChange={(e) => setMoiraText(e.target.value)}
              placeholder={`姓名: 匿名案例01\n性别: 女\n1992-05-18 09:30 真太阳时\n命宫: 辰\n命度: 亢金龙 4.2°\n紫气: 辰宫 亢金龙 4.2°\n木星: 辰宫 角木蛟 8.1°\n火星: 戌宫 娄金狗 5.3°`}
              className="w-full p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] font-mono"
            />
            <button
              type="button"
              onClick={handleMoiraPreview}
              className="px-4 py-2 rounded-lg bg-[#4F9D8A] text-white font-semibold cursor-pointer"
            >
              {lang === "zh" ? "解析并预览" : "Parse & Preview"}
            </button>

            {moiraPreview && (
              <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border border-[#C9A45C]/50 space-y-2">
                <p className="font-semibold text-[#C9A45C]">
                  {moiraPreview.chartDraft.label} · {moiraPreview.chartDraft.ephemerisSource} ·{" "}
                  {lang === "zh"
                    ? `识别到 ${moiraPreview.detectedStarCount} 颗星曜`
                    : `${moiraPreview.detectedStarCount} stars detected`}
                </p>
                {moiraPreview.warnings.map((w, i) => (
                  <p key={i} className="text-[#ff9b93]">{w}</p>
                ))}
                <div className="flex flex-wrap gap-1">
                  {moiraPreview.chartDraft.autoTags.map((tg) => (
                    <span key={tg} className="px-2 py-0.5 rounded bg-[#C9A45C]/20 text-[#C9A45C] text-[10px]">
                      {tg}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCommitMoira}
                  className="px-4 py-1.5 rounded bg-[#C9A45C] text-[#0D1321] font-semibold cursor-pointer"
                >
                  {lang === "zh" ? "确认导入至工作台" : "Confirm Import"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: huangsidi 文字概要 & Batch CSV */}
        {tab === "huangsidi" && (
          <div className="space-y-4 text-xs">
            {/* Single-chart 文字概要 */}
            <div className="space-y-2">
              <h4 className="font-semibold text-[#C9A45C]">
                {lang === "zh" ? "方式 A：单盘「文字概要」粘贴导入" : "Option A: Single-Chart Text Summary"}
              </h4>
              <textarea
                rows={4}
                value={hsText}
                onChange={(e) => setHsText(e.target.value)}
                placeholder={`命造：匿名案例02 坤造 1994年6月12日 14:20 回归黄道\n命宫：辰 命度：亢金龙5度\n紫气在辰宫亢金龙5度，火星在戌宫娄金狗6度，金星在巳宫轸水蚓8度`}
                className="w-full p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
              />
              <button
                type="button"
                onClick={handleHsTextPreview}
                className="px-3.5 py-1.5 rounded-lg bg-[#4F9D8A] text-white font-semibold cursor-pointer"
              >
                {lang === "zh" ? "解析文字概要" : "Parse Summary"}
              </button>
              {hsPreview && (
                <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[#C9A45C]/50 space-y-2">
                  <p className="font-semibold text-[#C9A45C]">
                    {hsPreview.chartDraft.label} · {hsPreview.chartDraft.ephemerisSource} ({hsPreview.detectedStarCount} 星)
                  </p>
                  {hsPreview.warnings.map((w, i) => (
                    <p key={i} className="text-[#ff9b93]">{w}</p>
                  ))}
                  <button
                    type="button"
                    onClick={handleCommitHsText}
                    className="px-3.5 py-1.5 rounded bg-[#C9A45C] text-[#0D1321] font-semibold cursor-pointer"
                  >
                    {lang === "zh" ? "确认导入" : "Confirm Import"}
                  </button>
                </div>
              )}
            </div>

            {/* Batch CSV Importer */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-[#C9A45C]">
                  {lang === "zh" ? "方式 B：huangsidi v7.3+ CSV 批量导入（含列映射预览）" : "Option B: Batch CSV Import with Column Mapping"}
                </h4>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C9A45C]/50 text-[#C9A45C] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === "zh" ? "选择 CSV 文件" : "Upload CSV"}</span>
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
                </label>
              </div>

              {csvPreview && csvMapping && (
                <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-3">
                  <p className="font-medium">
                    {lang === "zh"
                      ? `检测到 ${csvPreview.rows.length} 条案例记录，请核对列映射：`
                      : `Detected ${csvPreview.rows.length} rows. Verify column mapping:`}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        ["labelCol", "姓名/代号"],
                        ["genderCol", "性别"],
                        ["dateCol", "日期"],
                        ["timeCol", "时间"],
                        ["ephemerisCol", "历制"],
                        ["lifePalaceCol", "命宫"],
                        ["lifeMansionCol", "命度"],
                        ["notesCol", "备注"],
                      ] as Array<[keyof CsvColumnMapping, string]>
                    ).map(([field, title]) => (
                      <div key={field}>
                        <label className="block text-[10px] text-[var(--text-secondary)] mb-0.5">
                          {title}
                        </label>
                        <select
                          value={csvMapping[field]}
                          onChange={(e) =>
                            setCsvMapping({ ...csvMapping, [field]: e.target.value })
                          }
                          className="w-full px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[11px]"
                        >
                          <option value="">-- 未映射 --</option>
                          {csvPreview.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleCommitCsv}
                    className="px-4 py-1.5 rounded bg-[#C9A45C] text-[#0D1321] font-semibold cursor-pointer"
                  >
                    {lang === "zh"
                      ? `批量导入 ${csvPreview.rows.length} 条星盘`
                      : `Import ${csvPreview.rows.length} Charts`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  AppArea,
  AppDatabaseSnapshot,
  CaseFeedback,
  ChartRecord,
  ContextSelection,
  Language,
  PracticeSession,
  StudyNote,
  Teacher,
  ThemeMode,
} from "@/types/domain";
import { createInitialSnapshot } from "@/lib/seed/sampleData";
import { getAppRepository, StorageBackendMode } from "@/lib/db/repository";

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeArea: AppArea;
  setActiveArea: (area: AppArea) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  db: AppDatabaseSnapshot;
  isLoaded: boolean;
  storageMode: StorageBackendMode;
  selectedChartId: string;
  setSelectedChartId: (id: string) => void;
  selectedKnowledgePointId: string | null;
  setSelectedKnowledgePointId: (id: string | null) => void;
  comparatorTags: string[];
  setComparatorTags: (tags: string[]) => void;
  contextSelection: ContextSelection | null;
  setContextSelection: (sel: ContextSelection | null) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  feedbackModalChartId: string | null;
  setFeedbackModalChartId: (chartId: string | null) => void;
  // Mutations
  updateKnowledgePointSynthesis: (kpId: string, synthesis: string) => void;
  addStudyNote: (note: Omit<StudyNote, "id" | "createdAt" | "updatedAt">) => void;
  deleteStudyNote: (noteId: string) => void;
  addTeacher: (name: string, englishName: string, bio: string) => void;
  addChart: (chart: Omit<ChartRecord, "id" | "createdAt" | "updatedAt">) => ChartRecord;
  addChartsBatch: (charts: Array<Omit<ChartRecord, "id" | "createdAt" | "updatedAt">>) => number;
  upsertPracticeSession: (session: PracticeSession) => void;
  upsertCaseFeedback: (feedback: CaseFeedback) => void;
  clearAllSampleData: () => void;
  resetSampleData: () => void;
  importFullSnapshot: (snapshot: AppDatabaseSnapshot) => void;
  jumpToKnowledgePoint: (kpId: string) => void;
  jumpToSamePatternComparator: (tags: string[]) => void;
  jumpToChartInWorkbench: (chartId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("zh");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeArea, setActiveArea] = useState<AppArea>("learning");
  const [globalSearch, setGlobalSearch] = useState("");
  const [db, setDb] = useState<AppDatabaseSnapshot>(() => createInitialSnapshot());
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageMode, setStorageMode] = useState<StorageBackendMode>("demo-local");
  const [selectedChartId, setSelectedChartId] = useState<string>("chart-sample-a");
  const [selectedKnowledgePointId, setSelectedKnowledgePointId] = useState<string | null>(null);
  const [comparatorTags, setComparatorTags] = useState<string[]>(["#紫气守命", "#火星入夫妻"]);
  const [contextSelection, setContextSelection] = useState<ContextSelection | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedbackModalChartId, setFeedbackModalChartId] = useState<string | null>(null);

  useEffect(() => {
    const repo = getAppRepository();
    setStorageMode(repo.mode);
    repo.loadSnapshot().then((snapshot) => {
      setDb(snapshot);
      if (snapshot.charts.length > 0) {
        setSelectedChartId(snapshot.charts[0].id);
      }
      setIsLoaded(true);
    });

    const savedLang = window.localStorage.getItem("qzsy_lang") as Language | null;
    if (savedLang === "zh" || savedLang === "en") setLangState(savedLang);

    const savedTheme = window.localStorage.getItem("qzsy_theme") as ThemeMode | null;
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("light", savedTheme === "light");
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }, []);

  const persist = useCallback((next: AppDatabaseSnapshot) => {
    setDb(next);
    getAppRepository().saveSnapshot(next);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("qzsy_lang", nextLang);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("light", next === "light");
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem("qzsy_theme", next);
      return next;
    });
  }, []);

  const updateKnowledgePointSynthesis = useCallback(
    (kpId: string, synthesis: string) => {
      const now = new Date().toISOString();
      persist({
        ...db,
        knowledgePoints: db.knowledgePoints.map((kp) =>
          kp.id === kpId ? { ...kp, mySynthesis: synthesis, updatedAt: now } : kp
        ),
      });
    },
    [db, persist]
  );

  const addStudyNote = useCallback(
    (note: Omit<StudyNote, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const created: StudyNote = {
        ...note,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      persist({ ...db, notes: [created, ...db.notes] });
    },
    [db, persist]
  );

  const deleteStudyNote = useCallback(
    (noteId: string) => {
      persist({ ...db, notes: db.notes.filter((n) => n.id !== noteId) });
    },
    [db, persist]
  );

  const addTeacher = useCallback(
    (name: string, englishName: string, bio: string) => {
      const teacher: Teacher = {
        id: `teacher-${Date.now()}`,
        name: name.trim(),
        englishName: englishName.trim() || name.trim(),
        bio: bio.trim(),
        colorAccent: "#9B7EDE",
        isDefault: false,
        createdAt: new Date().toISOString(),
      };
      persist({ ...db, teachers: [...db.teachers, teacher] });
    },
    [db, persist]
  );

  const addChart = useCallback(
    (chart: Omit<ChartRecord, "id" | "createdAt" | "updatedAt">): ChartRecord => {
      const now = new Date().toISOString();
      const created: ChartRecord = {
        ...chart,
        id: `chart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      persist({ ...db, charts: [created, ...db.charts] });
      setSelectedChartId(created.id);
      return created;
    },
    [db, persist]
  );

  const addChartsBatch = useCallback(
    (charts: Array<Omit<ChartRecord, "id" | "createdAt" | "updatedAt">>): number => {
      const now = new Date().toISOString();
      const created: ChartRecord[] = charts.map((c, idx) => ({
        ...c,
        id: `chart-${Date.now()}-${idx}`,
        createdAt: now,
        updatedAt: now,
      }));
      persist({ ...db, charts: [...created, ...db.charts] });
      if (created[0]) setSelectedChartId(created[0].id);
      return created.length;
    },
    [db, persist]
  );

  const upsertPracticeSession = useCallback(
    (session: PracticeSession) => {
      const exists = db.practiceSessions.some((s) => s.id === session.id);
      const next = exists
        ? db.practiceSessions.map((s) => (s.id === session.id ? session : s))
        : [session, ...db.practiceSessions];
      persist({ ...db, practiceSessions: next });
    },
    [db, persist]
  );

  const upsertCaseFeedback = useCallback(
    (feedback: CaseFeedback) => {
      const exists = db.caseFeedbacks.some((f) => f.chartId === feedback.chartId);
      const next = exists
        ? db.caseFeedbacks.map((f) => (f.chartId === feedback.chartId ? feedback : f))
        : [feedback, ...db.caseFeedbacks];
      persist({ ...db, caseFeedbacks: next });
    },
    [db, persist]
  );

  const clearAllSampleData = useCallback(() => {
    const remainingCharts = db.charts.filter((c) => !c.isSample);
    const remainingChartIds = new Set(remainingCharts.map((c) => c.id));
    persist({
      ...db,
      notes: db.notes.filter((n) => !n.isSample),
      charts: remainingCharts,
      caseFeedbacks: db.caseFeedbacks.filter((f) => !f.isSample && remainingChartIds.has(f.chartId)),
      practiceSessions: db.practiceSessions.filter((p) => remainingChartIds.has(p.chartId)),
    });
    setSelectedChartId(remainingCharts[0]?.id ?? "");
  }, [db, persist]);

  const resetSampleData = useCallback(() => {
    getAppRepository()
      .resetToSamples()
      .then((snap) => {
        setDb(snap);
        setSelectedChartId(snap.charts[0]?.id ?? "");
      });
  }, []);

  const importFullSnapshot = useCallback(
    (snapshot: AppDatabaseSnapshot) => {
      persist(snapshot);
      if (snapshot.charts[0]) setSelectedChartId(snapshot.charts[0].id);
    },
    [persist]
  );

  const jumpToKnowledgePoint = useCallback((kpId: string) => {
    setSelectedKnowledgePointId(kpId);
    setActiveArea("learning");
    setContextSelection(null);
  }, []);

  const jumpToSamePatternComparator = useCallback((tags: string[]) => {
    setComparatorTags(tags);
    setActiveArea("cases");
    setContextSelection(null);
  }, []);

  const jumpToChartInWorkbench = useCallback((chartId: string) => {
    setSelectedChartId(chartId);
    setActiveArea("practice");
    setContextSelection(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        activeArea,
        setActiveArea,
        globalSearch,
        setGlobalSearch,
        db,
        isLoaded,
        storageMode,
        selectedChartId,
        setSelectedChartId,
        selectedKnowledgePointId,
        setSelectedKnowledgePointId,
        comparatorTags,
        setComparatorTags,
        contextSelection,
        setContextSelection,
        settingsOpen,
        setSettingsOpen,
        feedbackModalChartId,
        setFeedbackModalChartId,
        updateKnowledgePointSynthesis,
        addStudyNote,
        deleteStudyNote,
        addTeacher,
        addChart,
        addChartsBatch,
        upsertPracticeSession,
        upsertCaseFeedback,
        clearAllSampleData,
        resetSampleData,
        importFullSnapshot,
        jumpToKnowledgePoint,
        jumpToSamePatternComparator,
        jumpToChartInWorkbench,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

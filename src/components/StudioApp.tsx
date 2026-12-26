"use client";

import React from "react";
import { AppProvider, useApp } from "@/context/AppContext";
import { TopBar } from "@/components/layout/TopBar";
import { SettingsModal } from "@/components/layout/SettingsModal";
import { ContextDrawer } from "@/components/layout/ContextDrawer";
import { LearningCenter } from "@/components/learning/LearningCenter";
import { PracticeWorkbench } from "@/components/practice/PracticeWorkbench";
import { CasesExplorer } from "@/components/cases/CasesExplorer";
import { FeedbackFormModal } from "@/components/cases/FeedbackFormModal";

function StudioShell() {
  const { activeArea } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {activeArea === "learning" && <LearningCenter />}
        {activeArea === "practice" && <PracticeWorkbench />}
        {activeArea === "cases" && <CasesExplorer />}
      </main>
      <ContextDrawer />
      <SettingsModal />
      <FeedbackFormModal />
    </div>
  );
}

export function StudioApp() {
  return (
    <AppProvider>
      <StudioShell />
    </AppProvider>
  );
}

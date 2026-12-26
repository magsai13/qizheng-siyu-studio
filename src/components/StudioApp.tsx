"use client";

import React, { useEffect, useState } from "react";
import { AppProvider, useApp } from "@/context/AppContext";
import { TopBar } from "@/components/layout/TopBar";
import { SettingsModal } from "@/components/layout/SettingsModal";
import { ContextDrawer } from "@/components/layout/ContextDrawer";
import { LearningCenter } from "@/components/learning/LearningCenter";
import { PracticeWorkbench } from "@/components/practice/PracticeWorkbench";
import { CasesExplorer } from "@/components/cases/CasesExplorer";
import { FeedbackFormModal } from "@/components/cases/FeedbackFormModal";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { clearClientSession, getClientSession } from "@/lib/auth/clientAuth";

function StudioShell({ onLogout }: { onLogout: () => void }) {
  const { activeArea } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar onLogout={onLogout} />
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
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    setAuthenticated(Boolean(getClientSession()));
    setChecked(true);
  }, []);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xs text-[var(--text-secondary)]">
        正在载入七政四余工作台...
      </div>
    );
  }

  if (!authenticated) {
    return <LoginScreen onAuthenticated={() => setAuthenticated(true)} />;
  }

  return (
    <AppProvider>
      <StudioShell
        onLogout={() => {
          clearClientSession();
          setAuthenticated(false);
        }}
      />
    </AppProvider>
  );
}

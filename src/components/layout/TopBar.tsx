"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Compass,
  Database,
  Globe,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n/dictionary";
import { AppArea } from "@/types/domain";

export function TopBar({ onLogout }: { onLogout?: () => void }) {
  const router = useRouter();
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    activeArea,
    setActiveArea,
    globalSearch,
    setGlobalSearch,
    setSettingsOpen,
    storageMode,
  } = useApp();

  function handleLogout() {
    if (onLogout) {
      onLogout();
    } else {
      router.push("/login");
    }
  }

  const navItems: Array<{ id: AppArea; label: string; icon: React.ReactNode }> = [
    { id: "learning", label: t(lang, "navLearning"), icon: <BookOpen className="w-4 h-4" /> },
    { id: "practice", label: t(lang, "navPractice"), icon: <Compass className="w-4 h-4" /> },
    { id: "cases", label: t(lang, "navCases"), icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur">
      {/* Subtle Demo vs Cloud Mode Banner */}
      <div className="px-4 py-1.5 text-[11px] border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[var(--text-secondary)] truncate">
          <Database className="w-3.5 h-3.5 text-[#C9A45C] shrink-0" />
          <span className="truncate">
            {storageMode === "demo-local" ? t(lang, "demoBanner") : t(lang, "cloudBanner")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="text-[#C9A45C] hover:underline shrink-0 font-medium cursor-pointer"
        >
          {t(lang, "settings")}
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#C9A45C]/15 border border-[#C9A45C]/50 flex items-center justify-center text-[#C9A45C] shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif-cjk text-base sm:text-lg font-bold tracking-wide leading-tight">
              {t(lang, "appName")}
            </h1>
            <p className="text-[11px] text-[var(--text-secondary)] hidden sm:block">
              {t(lang, "appSubtitle")}
            </p>
          </div>
        </div>

        {/* 3 Primary Areas Nav */}
        <nav className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-lg border border-[var(--border-subtle)]">
          {navItems.map((item) => {
            const active = activeArea === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveArea(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#C9A45C] text-[#0D1321] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Search + Utility Controls */}
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          <div className="relative flex-1 sm:w-56 md:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={t(lang, "searchPlaceholder")}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C]"
            />
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === "zh" ? "en" : "zh")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-[var(--border-subtle)] hover:border-[#C9A45C] transition cursor-pointer"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span className="font-medium">{lang === "zh" ? "EN" : "中文"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#C9A45C] transition cursor-pointer"
            title="Toggle Light / Dark Theme"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-[#C9A45C]" />
            ) : (
              <Moon className="w-4 h-4 text-[#9E7B32]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#C9A45C] transition cursor-pointer"
            title={t(lang, "settings")}
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#C24136] hover:text-[#C24136] transition cursor-pointer"
            title={t(lang, "logout")}
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

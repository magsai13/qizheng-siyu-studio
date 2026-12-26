"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Globe, Lock, ShieldCheck, User } from "lucide-react";
import { Language } from "@/types/domain";
import { t } from "@/lib/i18n/dictionary";
import { setClientSession, verifyClientCredentials } from "@/lib/auth/clientAuth";

export function LoginScreen({ onAuthenticated }: { onAuthenticated?: () => void }) {
  const router = useRouter();
  const [lang, setLang] = useState<Language>("zh");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const ok = await verifyClientCredentials(username, password);
      if (!ok) {
        setError(
          lang === "zh"
            ? "账号或密码不正确，请重试。"
            : "Invalid login ID or password."
        );
        setSubmitting(false);
        return;
      }
      setClientSession(username);
      if (onAuthenticated) {
        onAuthenticated();
      } else {
        router.push("/");
      }
    } catch {
      setError(lang === "zh" ? "验证异常，请重试" : "Verification error, please try again");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[radial-gradient(ellipse_at_top,_rgba(201,164,92,0.16),_transparent_60%)]">
      <div className="w-full max-w-md celestial-card gold-ring p-7 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#C9A45C]/15 border border-[#C9A45C]/50 flex items-center justify-center text-[#C9A45C]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C9A45C]">
                果老星宗 · GUO LAO XING ZONG
              </p>
              <h1 className="font-serif-cjk text-lg font-semibold leading-tight">
                {t(lang, "loginTitle")}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "zh" ? "en" : "zh"))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border border-[var(--border-subtle)] hover:border-[#C9A45C] transition cursor-pointer"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>{lang === "zh" ? "EN" : "中文"}</span>
          </button>
        </div>

        <p className="text-sm text-[var(--text-secondary)] mb-6">
          {t(lang, "loginSubtitle")}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t(lang, "loginIdLabel")}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#C9A45C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={lang === "zh" ? "请输入登录账号" : "Enter your login ID"}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C] text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t(lang, "loginPasswordLabel")}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C9A45C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === "zh" ? "请输入密码" : "Enter your password"}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C9A45C] text-sm"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#C24136]/15 border border-[#C24136]/40 text-xs text-[#ff9b93]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-[#C9A45C] hover:bg-[#d6b36c] text-[#0D1321] font-semibold text-sm transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? t(lang, "loginSigningIn") : t(lang, "loginSubmit")}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <ShieldCheck className="w-4 h-4 text-[#4F9D8A] shrink-0" />
          <span>
            {lang === "zh"
              ? "采用 SHA-256 摘要校验与本地会话保护，您的研习笔记与案例保存在您的浏览器或私有 Supabase 中。"
              : "Protected via SHA-256 digest verification; your notes and cases stay in your browser or private Supabase."}
          </span>
        </div>
      </div>
    </div>
  );
}

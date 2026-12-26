# 七政四余学习和实践看星盘 · Qi Zheng Si Yu Learning & Chart Practice Studio

A bilingual (Simplified Chinese / English), installable **Progressive Web App (PWA)** built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **astronomy-engine**, and **Supabase** for mastering **果老星宗 (Guo Lao Xing Zong)** Seven Governors & Four Remainders (七政四余).

---

## 核心闭环架构 / Closed-Loop Architecture

1. **学习中心 (Area 1 — Learning Center)**
   - 7 大果老星宗专题分类与 24 个规范知识点注册表（`#紫气守命`、`#命宫与命度主`、`#火星入夫妻` 等）。
   - **同知识点多师对照汇总 (`凡焱` vs. `谢之念`，可扩展更多老师/自记)** + 内联可编辑 **「我的融会贯通」**。
   - 预留 **Google Drive 资料同步面板** (`/api/drive/sync`) + **手动粘贴/上传 `.md`/`.txt` 讲义** 并经 `/api/ingest/process`（可插拔 AI 适配器，当前内置 Stub 解析器）提炼口诀、时间戳与标签。
2. **实战看盘与练习工作台 (Area 2 — Interactive Practice Workbench)**
   - **多源排盘导入**：手动生辰排盘（内置 `astronomy-engine` + 四余古典公式 + 真太阳时换算，隔离在 `EphemerisEngineAdapter` 之后）、**Moira 文本导入**（繁简自动归一化 + 预览）、**huangsidi 文字概要 & v7.3+ CSV 批量导入**（含列映射预览）。
   - **强制历制标记**：每张星盘绑定 `Moira` / `huangsidi-回归黄道` / `huangsidi-恒星今制` / `huangsidi-恒星古制` / `Manual`，防止跨历制误比。
   - **双视图交互式十二宫星盘**：传统方形十二宫盘（巳午未申居上，支持对宫冲照与三方拱照高亮） + Moira 风格圆形同心星盘，点击任意宫位或星曜即弹出双向关联抽屉。
   - **果老星宗五步看盘向导 (SOP)** + **盲测练习模式**（先提交推演思路，再揭晓真实反馈并记录掌握度）+ 一键跳转录入真实反馈。
3. **真实案例与场景探索 (Area 3 — Real-Life Examples & Scenarios Explorer)**
   - **同象不同验对比器 (`Same-Pattern Variance Comparator`)**：支持单标签 / 多标签组合 `AND` 检索 + 历制筛选，并排对比同一星象在不同现实人生中的差异应验。
   - **5 大生活场景探索包**（事业转型、婚期磨合、财富起伏、健康预警、流年应期）+ 结构化匿名反馈档案 + 完整 **JSON 备份/恢复** 与 **huangsidi 兼容 CSV 导出**。

---

## 1. 本地运行 / Local Development

```bash
npm install
cp .env.example .env.local
# 在 .env.local 中设置您的个人登录账号与密码：
# APP_AUTH_USERNAME=lisalisa
# APP_AUTH_PASSWORD=your_password
# APP_AUTH_SECRET=any_32_char_random_hex_string

npm run dev
```

打开 `http://localhost:3000` 并使用配置的账号密码登录。未配置 Supabase 时，应用自动以 **Demo Mode (localStorage)** 零报错运行，并预置带有 `[Sample / 示范数据]` 徽章的示范模板。

---

## 2. Supabase 数据库配置 / Supabase Cloud Setup

1. 在 [Supabase](https://supabase.com/) 创建新项目。
2. 打开 **SQL Editor**，复制并执行 [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) 创建 8 张规范表与索引。
3. 在 Supabase **Project Settings → API** 中获取 `Project URL` 与 `anon public key`。
4. 将以下变量填入 `.env.local`（本地）或 Vercel Environment Variables（线上）：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 3. 部署至 Vercel / Deploy to Vercel via GitHub

1. 登录 [Vercel](https://vercel.com/) → **Add New Project** → 导入私有仓库 `magsai13/qizheng-siyu-studio`。
2. 在 **Environment Variables** 中添加：
   - `APP_AUTH_USERNAME`（例如 `lisalisa`）
   - `APP_AUTH_PASSWORD`（您的私人登录密码）
   - `APP_AUTH_SECRET`（任意 32 位以上随机字符串，用于签发 HttpOnly 会话 Cookie）
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`（如启用云端同步）
   - `GOOGLE_DRIVE_FOLDER_ID` & `GOOGLE_DRIVE_FOLDER_URL`（后续接入 Google Drive 时填写）
3. 点击 **Deploy** 即可完成部署；移动端 Safari/Chrome 可通过「添加到主屏幕」安装为 PWA。

---

## 4. 后续接入 Google Drive 与真实数据 / Connecting Materials & Real Charts

- **清空示范数据**：进入右上角 **「设置与数据」** → 点击 **「一键清空所有示范数据」**（仅移除 `[Sample / 示范数据]`，保留您的自建内容）。
- **接入 Google Drive**：将课程文件夹 ID 填入 `GOOGLE_DRIVE_FOLDER_ID`，并在 `src/lib/ai/noteProcessor.ts` 中将 `StubNoteProcessor` 替换为 Gemini / OpenAI 适配器即可自动处理音视频与讲义。
- **导入真实星盘**：在「实战看盘」点击 **「新建 / 导入星盘」**，粘贴 Moira 文本、huangsidi 文字概要或上传 v7.3+ CSV 即可。

---

## Verification Commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

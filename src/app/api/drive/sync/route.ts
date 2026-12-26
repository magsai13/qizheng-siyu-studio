import { NextResponse } from "next/server";

export async function GET() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID || "";
  const folderUrl = process.env.GOOGLE_DRIVE_FOLDER_URL || "";
  const configured = Boolean(folderId || folderUrl);

  return NextResponse.json({
    configured,
    folderId: folderId || null,
    folderUrl: folderUrl || null,
    mode: "stub-ready",
    supportedTypes: [".mp4", ".mp3", ".m4a", ".txt", ".md", ".docx", ".pdf"],
    checklist: [
      "在 Google Drive 创建课程资料文件夹（存放凡焱、谢之念老师的音频/视频/讲义）",
      "在 .env.local 或 Vercel 环境变量中设置 GOOGLE_DRIVE_FOLDER_ID 与 GOOGLE_DRIVE_FOLDER_URL",
      "后续接入 Google Drive API 凭证与 AI_PROVIDER (Gemini/OpenAI) 即可自动批量拉取并提炼笔记",
      "当前可直接在下方「手动粘贴 / 上传文本」面板导入 .md / .txt 讲义或逐字稿",
    ],
  });
}

export async function POST() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID || "";
  if (!folderId) {
    return NextResponse.json({
      ok: true,
      mode: "unconfigured",
      message:
        "Google Drive 文件夹尚未配置（GOOGLE_DRIVE_FOLDER_ID 为空）。当前为预留同步演练模式，应用运行正常；请先使用手动粘贴/上传功能，或完成环境变量配置后再同步。",
      jobs: [],
    });
  }

  return NextResponse.json({
    ok: true,
    mode: "dry_run",
    message: `已检测到文件夹 ID (${folderId})。当前为 Stub 同步模式，后续接入 googleapis 凭证后将自动拉取并调用 /api/ingest/process。`,
    jobs: [
      {
        id: `job-${Date.now()}`,
        driveFileId: folderId,
        fileName: "Dry-Run Folder Check",
        mimeType: "application/vnd.google-apps.folder",
        status: "dry_run",
        processedAt: new Date().toISOString(),
        errorMessage: "",
      },
    ],
  });
}

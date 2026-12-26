import { VideoTimestampRef } from "@/types/domain";
import { INITIAL_KNOWLEDGE_POINTS } from "@/lib/seed/sampleData";

export interface RawNoteIngestionInput {
  rawText: string;
  sourceTitle?: string;
  teacherId: string;
  categoryId?: string;
}

export interface StructuredNoteDraft {
  title: string;
  teacherId: string;
  categoryId: string;
  knowledgePointId: string | null;
  sourceFile: string;
  videoTimestamps: VideoTimestampRef[];
  mnemonicKoujue: string;
  explanationMd: string;
  caveatsMd: string;
  tags: string[];
  providerUsed: string;
}

/**
 * Modular provider interface so Gemini API, OpenAI, or Whisper STT
 * can be plugged in later without rewriting /api/ingest/process or UI.
 */
export interface NoteProcessorAdapter {
  readonly providerName: string;
  process(input: RawNoteIngestionInput): Promise<StructuredNoteDraft>;
}

/**
 * Deterministic stub/mock processor: extracts timestamps ([00:12:30]),
 * detects 口诀/禁忌 sections, and maps canonical Qizheng Siyu tags locally.
 */
export class StubNoteProcessor implements NoteProcessorAdapter {
  readonly providerName = "stub-local-extractor";

  async process(input: RawNoteIngestionInput): Promise<StructuredNoteDraft> {
    const text = input.rawText.trim();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    // Extract timestamps like [00:12:30] or 12:30
    const videoTimestamps: VideoTimestampRef[] = [];
    const tsRegex = /\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(.*)/;
    for (const line of lines) {
      const m = line.match(tsRegex);
      if (m) {
        videoTimestamps.push({
          time: m[1],
          label: (m[2] || "课程重点片段").slice(0, 60),
        });
      }
    }

    // Detect 口诀 / 禁忌 lines
    const koujueLines = lines.filter((l) => /口诀|断语|要诀|核心/.test(l));
    const caveatLines = lines.filter((l) => /禁忌|切忌|注意|误区|不可/.test(l));

    // Auto-match canonical knowledge points
    const matchedKps = INITIAL_KNOWLEDGE_POINTS.filter((kp) => {
      const bare = kp.canonicalTag.replace(/^#/, "");
      return text.includes(bare) || text.includes(kp.titleZh.slice(0, 4));
    });

    const explicitHashtags = Array.from(text.matchAll(/#([\u4e00-\u9fa5A-Za-z0-9_]+)/g)).map(
      (m) => `#${m[1]}`
    );

    const tags = Array.from(
      new Set([
        ...explicitHashtags,
        ...matchedKps.map((kp) => kp.canonicalTag),
      ])
    );
    if (tags.length === 0) tags.push("#命宫与命度主");

    const primaryKp = matchedKps[0] ?? null;
    const inferredTitle =
      input.sourceTitle?.trim() ||
      lines[0]?.replace(/^#+\s*/, "").slice(0, 50) ||
      "导入研习笔记";

    return {
      title: inferredTitle,
      teacherId: input.teacherId,
      categoryId: input.categoryId || primaryKp?.categoryId || "cat-2",
      knowledgePointId: primaryKp?.id ?? null,
      sourceFile: input.sourceTitle?.trim() || "手动粘贴 / 上传文本",
      videoTimestamps: videoTimestamps.slice(0, 8),
      mnemonicKoujue:
        koujueLines.join("\n") ||
        "（Stub AI 提示：原文未检测到「口诀」关键词，可在此手动提炼核心断语）",
      explanationMd: text,
      caveatsMd:
        caveatLines.join("\n") ||
        "（Stub AI 提示：原文未检测到「禁忌/注意」关键词，可按需补充看盘前提）",
      tags,
      providerUsed: this.providerName,
    };
  }
}

export function getNoteProcessor(): NoteProcessorAdapter {
  // Future providers (gemini / openai) plug in cleanly here via process.env.AI_PROVIDER
  return new StubNoteProcessor();
}

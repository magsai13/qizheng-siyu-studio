import { NextRequest, NextResponse } from "next/server";
import { getNoteProcessor } from "@/lib/ai/noteProcessor";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      rawText?: string;
      sourceTitle?: string;
      teacherId?: string;
      categoryId?: string;
    };

    if (!body.rawText || !body.rawText.trim()) {
      return NextResponse.json(
        { error: "rawText is required / 请提供待处理的文本或讲义内容" },
        { status: 400 }
      );
    }

    const processor = getNoteProcessor();
    const draft = await processor.process({
      rawText: body.rawText,
      sourceTitle: body.sourceTitle,
      teacherId: body.teacherId || "teacher-fanyan",
      categoryId: body.categoryId,
    });

    return NextResponse.json({ ok: true, draft });
  } catch {
    return NextResponse.json(
      { error: "Failed to process note content" },
      { status: 500 }
    );
  }
}

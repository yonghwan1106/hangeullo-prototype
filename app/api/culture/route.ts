// /api/culture — ③ 문화맥락 카드 + 모국어 설명(Claude) + krdict 다국어 단어카드(실호출)
import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { krdictLookupMany } from "@/lib/krdict";
import { CULTURE_CARDS } from "@/lib/data/cultureCards";
import { l1Profile } from "@/lib/data/l1Errors";
import type { L1Code } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { cardId, l1 } = (await req.json()) as { cardId: string; l1: L1Code };
    const card = CULTURE_CARDS.find((c) => c.id === cardId) ?? CULTURE_CARDS[0];
    if (!card) return NextResponse.json({ error: "card not found" }, { status: 404 });

    const prof = l1Profile(l1 ?? "en");
    const langLabel = prof?.nativeLabel ?? "English";
    const langName = prof?.l1Name ?? "영어권";

    // 모국어 설명 (Claude) — krdict 조회는 병렬
    const explainPrompt = `다음은 외국인 한국어 학습자를 위한 한국 문화 설명입니다. 이것을 ${langName} 학습자가 이해하기 쉽도록 학습자의 모국어(${langLabel})로 자연스럽게 다시 설명해 주세요. 핵심을 3~4문장으로, 따뜻하고 친절한 톤으로. 모국어(${langLabel})로만 작성하세요.

제목: ${card.title}
질문: ${card.question}
핵심: ${card.shortAnswer}
문화 배경: ${card.culturalContext}`;

    const [explanation, krdictCards] = await Promise.all([
      callClaude(explainPrompt, { maxTokens: 600, temperature: 0.3 }),
      krdictLookupMany(card.relatedKrdict ?? [], l1 ?? "en"),
    ]);

    return NextResponse.json({
      card: { ...card, l1Explanation: explanation?.trim() || card.culturalContext },
      krdictCards,
      mode: explanation ? "real" : "mock",
    });
  } catch (e) {
    console.error("[/api/culture]", String(e).slice(0, 200));
    return NextResponse.json({ error: "culture lookup failed" }, { status: 500 });
  }
}

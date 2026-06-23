// /api/krdict — 한국어기초사전 다국어 단어카드 실호출
import { NextRequest, NextResponse } from "next/server";
import { krdictLookupMany } from "@/lib/krdict";
import type { L1Code } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { words, l1 } = (await req.json()) as { words: string[]; l1: L1Code };
    if (!Array.isArray(words) || words.length === 0) {
      return NextResponse.json({ cards: [] });
    }
    const cards = await krdictLookupMany(words, l1 ?? "en");
    return NextResponse.json({ cards });
  } catch (e) {
    console.error("[/api/krdict]", String(e).slice(0, 200));
    return NextResponse.json({ cards: [], error: "krdict lookup failed" }, { status: 500 });
  }
}

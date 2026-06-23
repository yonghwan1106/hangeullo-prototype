// /api/correct — 한글로 3단 AI 파이프라인 핵심
//  ① L1별 오류 진단·교정 (Claude few-shot)
//  ② 교재 화이트리스트 사후검증·재생성 (rejection sampling, 결정론 가드레일)
//  ③ 문화맥락 트리거 매칭
import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJson, hasAnthropicKey } from "@/lib/anthropic";
import { checkWhitelist } from "@/lib/whitelist";
import { l1Profile } from "@/lib/data/l1Errors";
import { CULTURE_CARDS } from "@/lib/data/cultureCards";
import type { CorrectionError, GuardrailAttempt, CorrectionResult, L1Code, L1Profile } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_REGEN = 3;

interface ClaudeCorrection {
  corrected: string;
  errors: CorrectionError[];
  l1Coaching: string;
}

function firstPrompt(text: string, prof: L1Profile | undefined, l1: string, level: string): string {
  const fs = prof
    ? prof.frequentErrors
        .slice(0, 3)
        .map((e) => `- [${e.typeCode} ${e.typeLabel}] 예: "${e.examples[0]?.wrong}" → "${e.examples[0]?.correct}" (원인: ${e.why})`)
        .join("\n")
    : "";
  const langName = prof?.l1Name ?? l1;
  const langLabel = prof?.nativeLabel ?? "English";

  return `당신은 외국인 한국어 학습자의 작문을 교정하는 전문 튜터입니다.
학습자 정보 — 모국어: ${langName}, 진도 수준: ${level}.

[${langName} 학습자의 빈발오류 패턴 — 진단 참고]
${fs}

[오류 유형 코드(택소노미)]
PARTICLE(조사) TENSE(시제) HONORIFIC(높임법) ENDING(종결어미) SPELLING(맞춤법) SPACING(띄어쓰기) WORDORDER(어순) WORDCHOICE(어휘선택)

[교정 규칙 — 반드시 준수]
1) 학습자는 ${level} 수준입니다. **${level} 수준에서 배우는 쉽고 기초적인 어휘로만** 교정하세요. 학습자가 아직 안 배웠을 어려운 어휘·추상어·고급 표현은 절대 쓰지 마세요.
2) 원문의 의도와 의미를 유지하고, 가장 자연스러우면서도 학습자가 이해할 수 있는 쉬운 한국어로 고치세요.
3) 각 오류의 reason(이유)은 반드시 학습자의 모국어(${langLabel})로 작성하세요.
4) l1Coaching은 이 학습자의 모국어 배경에서 특히 주의할 점을 모국어(${langLabel})로 1~2문장.
5) 오류가 없으면 errors는 빈 배열, corrected는 원문 그대로.

학습자 문장: "${text}"

아래 JSON으로만 응답하세요(추가 설명 금지):
{"corrected":"교정된 전체 문장","errors":[{"span":"오류 부분 원문","typeCode":"코드","correction":"교정된 표현","reason":"모국어 설명","isL1Frequent":true}],"l1Coaching":"모국어 코칭 한두 문장"}`;
}

function regenPrompt(text: string, prev: string, violations: string[], level: string): string {
  return `다음은 ${level} 한국어 학습자를 위한 교정문입니다:
"${prev}"

그런데 아래 어휘는 ${level} 학습자가 아직 배우지 않은 어려운 어휘입니다(진도 초과):
${violations.join(", ")}

위 어휘를 사용하지 말고, ${level} 수준의 더 쉬운 표현으로 같은 의미를 유지해 다시 교정하세요.
원문은 "${text}" 입니다.
아래 JSON으로만 응답하세요:
{"corrected":"더 쉬운 어휘로 다시 쓴 교정문"}`;
}

function matchCulture(text: string): string | undefined {
  for (const c of CULTURE_CARDS) {
    for (const t of c.triggerWords) {
      if (t && t.length >= 2 && text.includes(t)) return c.id;
    }
  }
  return undefined;
}

export async function POST(req: NextRequest) {
  if (!hasAnthropicKey()) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY가 설정되지 않았습니다. 본 데모는 Claude 실연동 전용입니다." },
      { status: 503 }
    );
  }

  let body: { text?: string; l1?: L1Code; level?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  const l1 = (body.l1 ?? "en") as L1Code;
  const level = body.level ?? "초급2";
  if (!text) return NextResponse.json({ error: "문장을 입력하세요." }, { status: 400 });

  const prof = l1Profile(l1);
  const t0 = Date.now();

  // ① 1차 교정
  const raw1 = await callClaude(firstPrompt(text, prof, l1, level), { maxTokens: 1600, temperature: 0.2 });
  const parsed = extractJson<ClaudeCorrection>(raw1);
  if (!parsed?.corrected) {
    return NextResponse.json({ error: "교정 생성에 실패했습니다 (Claude 응답 파싱 불가)." }, { status: 502 });
  }

  // ② 화이트리스트 가드레일 — 위반 시 재생성 루프 (결정론적 판정)
  let corrected = parsed.corrected.trim();
  const guardrail: GuardrailAttempt[] = [];
  for (let attempt = 1; attempt <= MAX_REGEN; attempt++) {
    const rep = checkWhitelist(corrected, level);
    const willRegen = !rep.passed && attempt < MAX_REGEN;
    guardrail.push({
      attempt,
      candidate: corrected,
      violations: rep.violations,
      violationRate: rep.violationRate,
      passed: rep.passed,
      regenerated: willRegen,
    });
    if (rep.passed || attempt === MAX_REGEN) break;

    const raw2 = await callClaude(regenPrompt(text, corrected, rep.violations, level), {
      maxTokens: 800,
      temperature: 0.2,
    });
    const p2 = extractJson<{ corrected: string }>(raw2);
    if (!p2?.corrected) break;
    corrected = p2.corrected.trim();
  }
  const finalRep = checkWhitelist(corrected, level);

  // ③ 문화맥락 트리거
  const culturalTriggerId = matchCulture(`${corrected} ${text}`);

  const result: CorrectionResult = {
    original: text,
    corrected,
    errors: Array.isArray(parsed.errors) ? parsed.errors : [],
    l1Coaching: parsed.l1Coaching ?? "",
    guardrail,
    finalViolationRate: finalRep.violationRate,
    level: level as CorrectionResult["level"],
    l1,
    culturalTriggerId,
    mode: "real",
    elapsedMs: Date.now() - t0,
  };
  return NextResponse.json(result);
}

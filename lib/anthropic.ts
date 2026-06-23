// Claude(Anthropic) 실연동 호출 헬퍼 — SDK 없이 fetch 직접 호출 (Vercel 서버리스 경량)
// hanamuni·vguard 등 동일 환경에서 검증된 패턴.

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const ENDPOINT = "https://api.anthropic.com/v1/messages";

export function hasAnthropicKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export interface ClaudeCallOptions {
  maxTokens?: number;
  temperature?: number;
  system?: string;
  model?: string;
}

// Claude 호출 → 응답 텍스트. 실패 시 null (호출부에서 처리).
export async function callClaude(prompt: string, opts: ClaudeCallOptions = {}): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const body: Record<string, unknown> = {
    model: opts.model || MODEL,
    max_tokens: opts.maxTokens ?? 1024,
    messages: [{ role: "user", content: prompt }],
  };
  if (opts.temperature !== undefined) body.temperature = opts.temperature;
  if (opts.system) body.system = opts.system;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error("[anthropic] status=", res.status, (await res.text()).slice(0, 200));
      return null;
    }
    const data = await res.json();
    return data.content?.[0]?.text ?? null;
  } catch (e) {
    console.error("[anthropic] threw:", String(e).slice(0, 200));
    return null;
  }
}

// 응답 텍스트에서 첫 JSON 객체를 견고하게 추출
export function extractJson<T = unknown>(text: string | null): T | null {
  if (!text) return null;
  // ```json ... ``` 코드펜스 우선 제거
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const m = candidate.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]) as T;
  } catch {
    // 흔한 깨짐(후행 콤마) 보정 후 재시도
    try {
      return JSON.parse(m[0].replace(/,\s*([}\]])/g, "$1")) as T;
    } catch {
      return null;
    }
  }
}

export const ACTIVE_MODEL = MODEL;

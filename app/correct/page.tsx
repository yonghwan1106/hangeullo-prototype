"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import { Footer, TypeBadge } from "@/components/Bits";
import { L1_OPTIONS, LEVELS } from "@/lib/ui";
import { LEARNER_SCENARIOS } from "@/lib/data/demoScenarios";
import type { CorrectionResult } from "@/lib/types";

export default function CorrectPage() {
  const [l1, setL1] = useState<string>("vi");
  const [level, setLevel] = useState<string>("초급2");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const demos = LEARNER_SCENARIOS.filter((s) => s.l1Code === l1).slice(0, 4);
  const fallbackDemos = demos.length ? demos : LEARNER_SCENARIOS.slice(0, 4);

  async function run() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, l1, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "교정에 실패했습니다.");
      } else {
        setResult(data);
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 py-10">
        <p className="text-xs font-bold tracking-[0.2em] text-gold-dk mb-2">WRITING CORRECTION</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-hangeul-dk">작문 교정</h1>
        <p className="text-sub mt-2 leading-relaxed">
          학습자가 쓴 문장을 <strong className="text-gold-dk">① 모국어별 빈발오류로 진단·교정</strong>하고,{" "}
          <strong className="text-mint">② 진도 화이트리스트로 검증·재생성</strong>한 뒤,{" "}
          <strong className="text-hangeul-dk">③ 문화맥락</strong>까지 연결합니다.
        </p>
        <div className="visual-shell mt-6">
          <Image
            src="/hangeullo-visuals/pipeline-guardrail-text-v2.png"
            alt="교정 후보를 진도 어휘 화이트리스트로 검증하고 통과할 때까지 재생성하는 한글로 파이프라인"
            width={1672}
            height={941}
            sizes="(min-width: 768px) 768px, 100vw"
            className="visual-media"
          />
        </div>

        {/* 컨트롤 */}
        <div className="card p-5 mt-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-bold text-ink">학습자 모국어 (L1)</span>
              <select
                value={l1}
                onChange={(e) => setL1(e.target.value)}
                className="mt-1.5 w-full border border-line2 rounded-lg px-3 py-2 bg-white font-semibold"
              >
                {L1_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.flag} {o.name} ({o.native})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-ink">진도 수준</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1.5 w-full border border-line2 rounded-lg px-3 py-2 bg-white font-semibold"
              >
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* 데모 칩 */}
          <div className="mt-4">
            <span className="text-xs font-bold text-sub">예시 문장 (클릭하면 자동 입력)</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {fallbackDemos.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setL1(s.l1Code);
                    setLevel(s.level);
                    setText(s.input);
                  }}
                  className="chip text-left text-[13px] rounded-lg px-3 py-1.5"
                  title={`${s.persona} · ${s.topic}`}
                >
                  “{s.input}”
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="한국어로 직접 쓴 문장을 입력하세요. 예) 어제 부산에 갔다 왔어요"
            rows={3}
            className="mt-4 w-full border border-line2 rounded-lg px-4 py-3 text-[15px] resize-y focus:outline-none focus:ring-2 focus:ring-hangeul/40"
          />

          <button
            onClick={run}
            disabled={loading || !text.trim()}
            className="mt-3 btn-primary font-bold px-6 py-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {loading ? "교정 중…" : "교정받기"}
          </button>
        </div>

        {error && (
          <div className="card border-l-4 border-l-red bg-red-lt p-4 mt-5 text-sm">
            <strong className="em-red">오류 · </strong>
            {error}
          </div>
        )}

        {loading && (
          <div className="card p-6 mt-5 text-center text-sub">
            <div className="pulse-guard text-lg font-bold text-hangeul">3단 파이프라인 실행 중…</div>
            <p className="text-xs mt-2">① 오류 진단 → ② 화이트리스트 검증·재생성 → ③ 문화맥락 연결</p>
          </div>
        )}

        {result && <ResultView result={result} l1={l1} />}
      </main>
      <Footer />
    </>
  );
}

function ResultView({ result, l1 }: { result: CorrectionResult; l1: string }) {
  return (
    <div className="mt-6 space-y-5 fade-up">
      {/* 원문 → 교정문 */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-sub mb-3">원문 → 진도 적합 교정문</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-bgsoft border border-line rounded-lg px-4 py-3">
            <div className="text-[11px] font-bold text-sub mb-1">학습자 원문</div>
            <p className="text-[15px] leading-relaxed">{result.original}</p>
          </div>
          <div className="bg-mint-lt border border-mint/40 rounded-lg px-4 py-3">
            <div className="text-[11px] font-bold text-mint mb-1">교정문 ✓</div>
            <p className="text-[15px] leading-relaxed font-semibold text-ink">{result.corrected}</p>
          </div>
        </div>
      </div>

      {/* ① 오류 진단 */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl font-extrabold text-gold-dk">①</span>
          <h2 className="text-lg font-bold text-gold-dk">오류 진단·교정</h2>
          <span className="text-xs text-sub">— 학습자 오류 말뭉치 기반</span>
        </div>
        {result.errors.length === 0 ? (
          <p className="text-sm text-mint font-semibold">오류가 발견되지 않았습니다. 잘 쓰셨어요!</p>
        ) : (
          <ul className="space-y-3">
            {result.errors.map((e, i) => (
              <li key={i} className="border border-line rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge code={e.typeCode} />
                  {e.isL1Frequent && (
                    <span className="text-[11px] font-bold text-red bg-red-lt px-2 py-0.5 rounded-full">
                      {L1_OPTIONS.find((o) => o.code === l1)?.name} 빈발오류
                    </span>
                  )}
                </div>
                <div className="mt-2 text-[15px]">
                  <span className="line-through text-red/80">{e.span}</span>
                  <span className="mx-2 text-sub">→</span>
                  <span className="font-bold text-mint-dk">{e.correction}</span>
                </div>
                {e.reason && <p className="text-[13px] text-sub mt-1.5 leading-relaxed">💬 {e.reason}</p>}
              </li>
            ))}
          </ul>
        )}
        {result.l1Coaching && (
          <div className="mt-4 bg-gold-lt border border-gold/30 rounded-lg px-4 py-3">
            <div className="text-[11px] font-bold text-gold-dk mb-1">모국어 코칭</div>
            <p className="text-[13px] leading-relaxed">{result.l1Coaching}</p>
          </div>
        )}
      </div>

      {/* ② 가드레일 */}
      <GuardrailView result={result} />

      {/* ③ 문화맥락 */}
      {result.culturalTriggerId && (
        <div className="card p-5 border-l-4 border-l-hangeul">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl font-extrabold text-hangeul-dk">③</span>
            <h2 className="text-lg font-bold text-hangeul-dk">문화맥락 연결</h2>
          </div>
          <p className="text-sm text-ink">
            이 문장과 관련된 한국 문화 배경이 있습니다. 모국어 설명과 krdict 다국어 단어카드를 확인하세요.
          </p>
          <Link
            href={`/culture?card=${result.culturalTriggerId}&l1=${l1}`}
            className="btn-primary inline-block mt-3 text-sm font-bold px-4 py-2 rounded-lg"
          >
            🎎 문화맥락 카드 보기 →
          </Link>
        </div>
      )}

      <p className="text-[11px] text-sub text-right">
        {result.mode === "real" ? "Claude 실연동" : "데모"} · 처리 {result.elapsedMs ?? 0}ms · 최종 위반율{" "}
        {result.finalViolationRate}%
      </p>
    </div>
  );
}

function GuardrailView({ result }: { result: CorrectionResult }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-2xl font-extrabold text-mint">②</span>
        <h2 className="text-lg font-bold text-mint">화이트리스트 가드레일</h2>
        <span className="text-xs text-sub">— 형태소 대조 → 위반 시 재생성 (결정론)</span>
      </div>
      <p className="text-[13px] text-sub mb-3">
        교정안을 진도({result.level}) 어휘로 형태소 대조합니다. 학습자가 아직 안 배운 어휘가 있으면 그 어휘를 금지하고 재생성합니다.
      </p>
      <div className="space-y-2">
        {result.guardrail.map((g, i) => (
          <div
            key={i}
            className={`rounded-lg border px-4 py-3 ${
              g.passed ? "border-mint/50 bg-mint-lt" : "border-red/40 bg-red-lt"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sub">시도 {g.attempt}</span>
              <span className={`text-xs font-bold ${g.passed ? "text-mint" : "text-red"}`}>
                위반율 {g.violationRate}% {g.passed ? "· 통과 ✓" : "· 미달"}
              </span>
            </div>
            <p className="text-[14px] mt-1.5 leading-relaxed">{g.candidate}</p>
            {g.violations.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-red">진도 밖 어휘:</span>
                {g.violations.map((v, j) => (
                  <span key={j} className="text-[11px] font-bold bg-white text-red border border-red/30 rounded px-1.5 py-0.5">
                    {v}
                  </span>
                ))}
              </div>
            )}
            {i < result.guardrail.length - 1 && (
              <div className="mt-2 text-[12px] font-bold text-red">↻ 위반 어휘를 금지하고 재생성 →</div>
            )}
            {i === result.guardrail.length - 1 && !g.passed && (
              <div className="mt-2 text-[12px] font-semibold text-sub">※ 최대 재생성 횟수 도달 — 남은 위반 어휘를 강조 표시합니다.</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

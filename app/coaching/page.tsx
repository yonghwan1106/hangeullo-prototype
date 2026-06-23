"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { Footer, TypeBadge } from "@/components/Bits";
import { L1_PROFILES } from "@/lib/data/l1Errors";

export default function CoachingPage() {
  const [l1, setL1] = useState(L1_PROFILES[0].l1Code);
  const prof = L1_PROFILES.find((p) => p.l1Code === l1) ?? L1_PROFILES[0];

  return (
    <>
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 py-10">
        <p className="text-xs font-bold tracking-[0.2em] text-gold-dk mb-2">L1 COACHING</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-hangeul-dk">L1별 빈발오류 선제 코칭</h1>
        <p className="text-sub mt-2 leading-relaxed">
          학습자 오류 말뭉치를 모국어(L1)별로 집계하면, 같은 실수를 하기 전에 미리 알려줄 수 있습니다. 모국어마다 자주 틀리는
          패턴은 <strong>모국어 간섭(L1 transfer)</strong>에서 비롯됩니다.
        </p>

        {/* L1 탭 */}
        <div className="flex flex-wrap gap-2 mt-6">
          {L1_PROFILES.map((p) => (
            <button
              key={p.l1Code}
              onClick={() => setL1(p.l1Code)}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors ${
                p.l1Code === l1
                  ? "bg-hangeul text-white border-hangeul"
                  : "bg-white text-sub border-line hover:bg-hangeul-lt"
              }`}
            >
              {p.flag} {p.l1Name}
            </button>
          ))}
        </div>

        {/* 요약 */}
        <div className="card p-5 mt-5 border-l-4 border-l-gold bg-gold-lt">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{prof.flag}</span>
            <div>
              <div className="font-extrabold text-hangeul-dk">
                {prof.l1Name} <span className="text-sub font-semibold">({prof.nativeLabel})</span>
              </div>
              <div className="flex gap-1.5 mt-1">
                {prof.topErrorTypes.map((t) => (
                  <TypeBadge key={t} code={t} />
                ))}
              </div>
            </div>
          </div>
          <p className="text-[14px] text-ink mt-3 leading-relaxed">{prof.summary}</p>
        </div>

        {/* 빈발오류 상세 */}
        <div className="space-y-4 mt-5">
          {prof.frequentErrors.map((fe, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center gap-2">
                <TypeBadge code={fe.typeCode} />
                <h3 className="font-bold text-ink">{fe.typeLabel}</h3>
              </div>
              <p className="text-[13px] text-sub mt-2 leading-relaxed">
                <strong className="text-hangeul-dk">왜 자주 틀릴까 — </strong>
                {fe.why}
              </p>
              <div className="mt-3 space-y-2">
                {fe.examples.map((ex, j) => (
                  <div key={j} className="bg-bgsoft border border-line rounded-lg px-3 py-2.5">
                    <div className="text-[14px]">
                      <span className="line-through text-red/80">{ex.wrong}</span>
                      <span className="mx-2 text-sub">→</span>
                      <span className="font-bold text-mint-dk">{ex.correct}</span>
                      <span className="ml-2 text-[11px] text-sub bg-white border border-line rounded px-1.5 py-0.5">
                        {ex.level}
                      </span>
                    </div>
                    {ex.note && <p className="text-[12px] text-sub mt-1 leading-relaxed">💡 {ex.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

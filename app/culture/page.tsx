"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { Footer } from "@/components/Bits";
import { CULTURE_CARDS } from "@/lib/data/cultureCards";
import { L1_OPTIONS } from "@/lib/ui";
import type { CultureCard, KrdictCard } from "@/lib/types";

function CultureInner() {
  const sp = useSearchParams();
  const [l1, setL1] = useState(sp.get("l1") || "en");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ card: CultureCard; krdictCards: KrdictCard[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const open = useCallback(async (cardId: string, lang: string) => {
    setActiveId(cardId);
    setLoading(true);
    setDetail(null);
    try {
      const res = await fetch("/api/culture", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cardId, l1: lang }),
      });
      const data = await res.json();
      setDetail(data);
    } catch {
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // 교정 화면에서 ?card=&l1= 로 진입 시 자동 열기
  useEffect(() => {
    const c = sp.get("card");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c) open(c, sp.get("l1") || "en");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-10">
      <div className="intro-visual-grid">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold-dk mb-2">CULTURAL CONTEXT</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-hangeul-dk">문화맥락 카드</h1>
          <p className="text-sub mt-2 leading-relaxed">
            &quot;문법은 맞는데 왜 어색하지?&quot;의 답은 풍속·예절 같은 <strong>문화 맥락</strong>에 있을 때가 많습니다. 한국민속대백과 근거로
            모국어로 설명하고, krdict 다국어 단어카드를 <span className="em-mint">실시간 조회</span>합니다.
          </p>

          {/* L1 선택 */}
          <div className="mt-5 flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-sub">설명 언어</span>
            <select
              value={l1}
              onChange={(e) => {
                setL1(e.target.value);
                if (activeId) open(activeId, e.target.value);
              }}
              className="border border-line2 rounded-lg px-3 py-1.5 bg-white font-semibold text-sm"
            >
              {L1_OPTIONS.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.flag} {o.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="visual-shell intro-visual aspect-[4/3]">
          <Image
            src="/hangeullo-visuals/culture-context-cards-text-v2.png"
            alt="한국 문화 소재, 출처 근거, 다국어 단어카드가 현대적인 학습 카드로 정리된 문화맥락 화면"
            width={1448}
            height={1086}
            sizes="(min-width: 1024px) 380px, 100vw"
            className="visual-media"
          />
        </div>
      </div>

      {/* 갤러리 */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
        {CULTURE_CARDS.map((c) => (
          <button
            key={c.id}
            onClick={() => open(c.id, l1)}
            className={`card card-hover p-4 text-left ${
              activeId === c.id ? "border-hangeul ring-2 ring-hangeul/30" : ""
            }`}
          >
            <div className="text-[13px] font-bold text-hangeul-dk leading-snug">{c.title}</div>
            <p className="text-[12px] text-sub mt-1.5 leading-relaxed line-clamp-2">{c.question}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {c.triggerWords.slice(0, 3).map((t, i) => (
                <span key={i} className="text-[10px] bg-bgsoft border border-line rounded px-1.5 py-0.5 text-sub">
                  {t}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      {/* 상세 모달 */}
      {activeId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3" onClick={() => setActiveId(null)}>
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <DetailPanel loading={loading} detail={detail} l1={l1} onClose={() => setActiveId(null)} />
          </div>
        </div>
      )}
    </main>
  );
}

function DetailPanel({
  loading,
  detail,
  l1,
  onClose,
}: {
  loading: boolean;
  detail: { card: CultureCard; krdictCards: KrdictCard[] } | null;
  l1: string;
  onClose: () => void;
}) {
  const langName = L1_OPTIONS.find((o) => o.code === l1)?.name ?? "모국어";
  if (loading || !detail) {
    return (
      <div className="p-8 text-center">
        <div className="pulse-guard font-bold text-hangeul">문화 설명 생성 + krdict 조회 중…</div>
      </div>
    );
  }
  const { card, krdictCards } = detail;
  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-extrabold text-hangeul-dk leading-snug">{card.title}</h2>
        <button onClick={onClose} className="text-sub hover:text-ink text-2xl leading-none shrink-0">
          ×
        </button>
      </div>

      <div className="mt-3 bg-hangeul-lt border border-hangeul/20 rounded-lg px-4 py-3">
        <div className="text-[12px] font-bold text-hangeul-dk">학습자의 의문</div>
        <p className="text-[15px] mt-0.5">{card.question}</p>
      </div>

      <div className="mt-3">
        <div className="text-[12px] font-bold text-mint">핵심 답</div>
        <p className="text-[15px] font-semibold mt-0.5">{card.shortAnswer}</p>
      </div>

      <div className="mt-3">
        <div className="text-[12px] font-bold text-sub">문화 배경</div>
        <p className="text-[14px] leading-relaxed mt-0.5">{card.culturalContext}</p>
      </div>

      {/* 모국어 설명 (Claude) */}
      <div className="mt-3 bg-gold-lt border border-gold/30 rounded-lg px-4 py-3">
        <div className="text-[12px] font-bold text-gold-dk">{langName} 모국어 설명</div>
        <p className="text-[14px] leading-relaxed mt-1 whitespace-pre-line">{card.l1Explanation}</p>
      </div>

      {/* 출처 */}
      <div className="mt-3 text-[12px] text-sub border-t border-line pt-3">
        📖 출처: <strong className="text-ink">한국민속대백과사전</strong> 「{card.sourceCategory}」 · 표제어{" "}
        <span className="font-mono">{card.sourceHeadword}</span>
      </div>

      {/* krdict 단어카드 */}
      {krdictCards && krdictCards.length > 0 && (
        <div className="mt-4">
          <div className="text-[12px] font-bold text-hangeul-dk mb-2">
            krdict 다국어 단어카드 <span className="text-sub font-normal">(실시간 조회)</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {krdictCards.map((k, i) => (
              <div key={i} className="border border-line rounded-lg px-3 py-2.5 bg-bgsoft">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-ink">{k.word}</span>
                  {k.grade && <span className="text-[10px] text-gold-dk bg-gold-lt rounded px-1.5 py-0.5">{k.grade}</span>}
                  {k.pos && <span className="text-[10px] text-sub">{k.pos}</span>}
                  {k.source === "live" && (
                    <span className="ml-auto text-[10px] font-bold text-mint bg-mint-lt rounded px-1.5 py-0.5">LIVE</span>
                  )}
                </div>
                {k.senses[0] && (
                  <div className="mt-1.5">
                    <p className="text-[12px] text-sub leading-snug">{k.senses[0].definition}</p>
                    {k.senses[0].transWord && (
                      <p className="text-[13px] font-bold text-hangeul-dk mt-1">
                        {k.langName}: {k.senses[0].transWord}
                      </p>
                    )}
                  </div>
                )}
                {k.source === "none" && <p className="text-[11px] text-sub mt-1">조회 결과 없음</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CulturePage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="flex-1 p-10 text-center text-sub">불러오는 중…</div>}>
        <CultureInner />
      </Suspense>
      <Footer />
    </>
  );
}

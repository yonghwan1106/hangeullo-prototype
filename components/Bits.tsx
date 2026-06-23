import { errorMeta } from "@/lib/taxonomy";

export function TypeBadge({ code }: { code: string }) {
  const m = errorMeta(code);
  return (
    <span
      className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
      style={{ color: m.color, background: m.bg }}
    >
      {m.label}
    </span>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="max-w-6xl mx-auto px-5 py-6 text-[12px] leading-relaxed text-sub">
        <p className="font-semibold text-hangeul-dk mb-1">한글로(Hangeullo) · 외국인 한국어 학습자 오류교정·문화맥락 AI 튜터</p>
        <p>
          제4회 문화체육관광 인공지능·데이터 활용 공모전 (아이디어 부문) · 응모자 박용환. 본 사이트는 기획서를 실제 동작으로
          구현한 <strong>작동 프로토타입</strong>입니다.
        </p>
        <p className="mt-1">
          데이터 출처 — 국립국어원(한국어 학습자 오류 말뭉치 · 한국어기초사전 krdict <span className="em-mint">실호출</span> · 표준국어대사전 ·
          교수학습샘터) / 세종학당재단(교재 어휘) / 국립민속박물관(한국민속대백과 QA). 교정 엔진: Claude · 진도 가드레일: 결정론적
          형태소 대조.
        </p>
      </div>
    </footer>
  );
}

export function Stat({ n, label, tone = "blue" }: { n: string; label: string; tone?: "blue" | "gold" | "mint" }) {
  const color = tone === "gold" ? "text-gold-dk" : tone === "mint" ? "text-mint" : "text-hangeul";
  return (
    <div className="card px-4 py-4 text-center">
      <div className={`text-2xl font-extrabold ${color} leading-tight`}>{n}</div>
      <div className="text-[12px] text-sub mt-1 leading-snug">{label}</div>
    </div>
  );
}

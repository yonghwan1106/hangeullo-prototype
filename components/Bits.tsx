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

export function Stat({ n, label, tone = "blue" }: { n: string; label: string; tone?: "blue" | "gold" | "mint" }) {
  const color = tone === "gold" ? "text-gold-dk" : tone === "mint" ? "text-mint" : "text-hangeul";
  const accent = tone === "gold" ? "bg-gold" : tone === "mint" ? "bg-mint" : "bg-hangeul";
  return (
    <div className="card card-hover px-4 py-5 text-center relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent} opacity-70`} />
      <div className={`text-2xl sm:text-[26px] font-extrabold ${color} leading-tight`}>{n}</div>
      <div className="text-[12px] text-sub mt-1.5 leading-snug">{label}</div>
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold tracking-[0.2em] text-gold-dk mb-2">{children}</p>;
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-paper/70">
      <div className="max-w-6xl mx-auto px-5 py-7 text-[12px] leading-relaxed text-sub">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-base font-extrabold text-hangeul-dk">한글로</span>
          <span className="text-[10px] font-bold text-gold-dk tracking-[0.2em]">HANGEULLO</span>
        </div>
        <p>
          제4회 문화체육관광 인공지능·데이터 활용 공모전 (아이디어 부문) · 응모자 박용환. 본 사이트는 기획서를 실제 동작으로
          구현한 <strong className="text-ink">작동 프로토타입</strong>입니다.
        </p>
        <p className="mt-1.5">
          데이터 출처 — 국립국어원(한국어 학습자 오류 말뭉치 · 한국어기초사전 krdict <span className="em-mint">실호출</span> · 표준국어대사전 ·
          교수학습샘터) / 세종학당재단(교재 어휘) / 국립민속박물관(한국민속대백과 QA). 교정 엔진: Claude · 진도 가드레일: 결정론적
          형태소 대조.
        </p>
      </div>
    </footer>
  );
}

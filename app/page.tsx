import Link from "next/link";
import Header from "@/components/Header";
import { Footer, Stat } from "@/components/Bits";
import { VOCAB_LEVELS } from "@/lib/data/vocabWhitelist";
import { CULTURE_CARDS } from "@/lib/data/cultureCards";

const vocabTotal = VOCAB_LEVELS.reduce((s, l) => s + l.vocab.length, 0);

const PIPELINE = [
  {
    n: "①",
    title: "오류 진단·교정",
    tone: "gold",
    body: "국립국어원 학습자 오류 말뭉치를 정답신호로, 모국어(L1)별 빈발오류를 few-shot으로 진단·교정",
    tag: "Claude + 오류 말뭉치 73,728표본",
  },
  {
    n: "②",
    title: "화이트리스트 가드레일",
    tone: "mint",
    body: "교정안을 형태소 분석 → 진도 어휘 밖이면 그 어휘를 금지하고 재생성(rejection sampling). 결정론적·재현 가능",
    tag: "세종 교재·교수학습샘터 어휘 · 위반율 < 3%",
  },
  {
    n: "③",
    title: "문화맥락 카드",
    tone: "blue",
    body: '"왜 어색한가"를 민속대백과 근거로 모국어 설명 + krdict 다국어 단어카드. 출처 각주 강제',
    tag: "민속대백과 QA + krdict 실호출",
  },
];

function toneClasses(t: string) {
  if (t === "gold") return { bd: "border-t-gold", bg: "bg-gold-lt", tx: "text-gold-dk" };
  if (t === "mint") return { bd: "border-t-mint", bg: "bg-mint-lt", tx: "text-mint" };
  return { bd: "border-t-hangeul", bg: "bg-hangeul-lt", tx: "text-hangeul-dk" };
}

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* 히어로 */}
        <section className="max-w-6xl mx-auto px-5 pt-14 pb-10">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs font-bold tracking-wider text-white bg-hangeul px-3 py-1 rounded">아이디어 부문</span>
            <span className="text-xs font-bold tracking-wider text-white bg-gold-dk px-3 py-1 rounded">작동 프로토타입</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-hangeul-dk tracking-tight leading-none">한글로</h1>
          <p className="text-gold-dk font-bold tracking-[0.25em] mt-2">HANGEULLO</p>
          <p className="mt-5 text-lg sm:text-xl font-semibold text-ink max-w-3xl leading-relaxed">
            세종학당 교재에 맞춰 교정하고 한국문화 맥락까지 모국어로 설명하는
            <br className="hidden sm:block" /> 외국인 한국어 학습자 전용{" "}
            <span className="text-hangeul">오류교정·문화맥락 AI 튜터</span>
          </p>
          <div className="mt-6 card border-l-4 border-l-gold bg-gold-lt px-5 py-4 max-w-3xl text-[15px] leading-relaxed">
            국립국어원 <span className="em-gold">학습자 오류 말뭉치 73,728표본</span>을 <em>교정의 정답신호</em>로, 세종학당 교재
            어휘를 <em>난이도 화이트리스트</em>로 삼아 학습자가 직접 쓴 한국어를 <strong>'지금 배우는 진도에 맞춰'</strong> 고쳐
            주는 — <span className="em-mint">데이터가 없으면 성립하지 않는</span> 한국어 산출 교정 서비스.
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/correct"
              className="inline-flex items-center gap-2 bg-hangeul text-white font-bold px-6 py-3 rounded-xl hover:bg-hangeul-dk transition-colors shadow-sm"
            >
              ✍️ 작문 교정 체험하기
            </Link>
            <Link
              href="/teacher"
              className="inline-flex items-center gap-2 bg-white border border-line2 text-hangeul-dk font-bold px-6 py-3 rounded-xl hover:bg-bgsoft transition-colors"
            >
              📊 교원 대시보드 보기
            </Link>
          </div>
        </section>

        {/* 통계 */}
        <section className="max-w-6xl mx-auto px-5 pb-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat n="256개소" label="세종학당 (88개국·2024) — 즉시 글로벌 채널" tone="blue" />
            <Stat n="73,728" label="학습자 오류 주석 말뭉치 표본 (정답신호)" tone="gold" />
            <Stat n={`${vocabTotal.toLocaleString()}어`} label="진도 등급별 화이트리스트 (5단계)" tone="mint" />
            <Stat n="6개 언어" label="krdict 다국어 뜻풀이 실호출 (영·일·중·베·러·인니)" tone="blue" />
          </div>
        </section>

        {/* 3단 파이프라인 */}
        <section className="bg-bgsoft border-y border-line">
          <div className="max-w-6xl mx-auto px-5 py-12">
            <h2 className="text-2xl font-extrabold text-hangeul-dk">3단 AI 파이프라인</h2>
            <p className="text-sub mt-1">
              핵심은 ②의 <strong className="text-mint">화이트리스트 사후검증·재생성 가드레일</strong> — 「생성 → 형태소 대조 → 위반 시
              재생성」이 결정론적으로 작동합니다.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-7">
              {PIPELINE.map((p) => {
                const c = toneClasses(p.tone);
                return (
                  <div key={p.n} className={`card border-t-4 ${c.bd} p-5`}>
                    <div className={`text-3xl font-extrabold ${c.tx}`}>{p.n}</div>
                    <h3 className={`text-lg font-bold mt-1 ${c.tx}`}>{p.title}</h3>
                    <p className="text-sm text-ink mt-2 leading-relaxed">{p.body}</p>
                    <div className={`mt-3 inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full ${c.bg} ${c.tx}`}>
                      {p.tag}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 기능 진입 */}
        <section className="max-w-6xl mx-auto px-5 py-12">
          <h2 className="text-2xl font-extrabold text-hangeul-dk mb-6">무엇을 할 수 있나요</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FeatureLink href="/correct" emoji="✍️" title="작문 교정" desc="문장을 입력하면 진도 범위 안에서 교정 + 가드레일 재생성 과정을 실시간으로" />
            <FeatureLink href="/coaching" emoji="🌏" title="L1별 빈발오류 코칭" desc="모국어별로 자주 틀리는 패턴을 데이터에서 선제 안내 (6개 언어)" />
            <FeatureLink href="/culture" emoji="🎎" title="문화맥락 카드" desc={`"왜 어색한가"를 풍속·예절로 모국어 설명 (${CULTURE_CARDS.length}종) + krdict 단어카드`} />
            <FeatureLink href="/teacher" emoji="📊" title="교원 대시보드" desc="반별 오류 유형을 자동 집계해 수업 설계 인사이트 제공" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function FeatureLink({ href, emoji, title, desc }: { href: string; emoji: string; title: string; desc: string }) {
  return (
    <Link href={href} className="card p-5 hover:shadow-md hover:border-line2 transition-all group">
      <div className="text-3xl">{emoji}</div>
      <h3 className="text-lg font-bold text-hangeul-dk mt-2 group-hover:text-hangeul">{title}</h3>
      <p className="text-sm text-sub mt-1.5 leading-relaxed">{desc}</p>
    </Link>
  );
}

import Image from "next/image";
import Header from "@/components/Header";
import { Footer, TypeBadge } from "@/components/Bits";
import { TEACHER_DASHBOARD } from "@/lib/data/demoScenarios";
import { errorMeta } from "@/lib/taxonomy";
import { l1Flag, l1Name } from "@/lib/ui";

export default function TeacherPage() {
  const d = TEACHER_DASHBOARD;
  const maxPct = Math.max(...d.errorAggregation.map((e) => e.percentage), 1);

  return (
    <>
      <Header />
      <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-10">
        <div className="intro-visual-grid">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-gold-dk mb-2">TEACHER DASHBOARD</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-hangeul-dk">교원 대시보드</h1>
            <p className="text-sub mt-2 leading-relaxed">
              현지 교원이 반 학생들의 작문을 한꺼번에 올리면, 오류 유형을 자동 집계해 <strong>데이터 기반 수업 설계</strong>를 돕습니다.
              작문 첨삭 부담을 줄이고, 반의 공통 약점을 한눈에 봅니다.
            </p>
          </div>
          <div className="visual-shell intro-visual aspect-[4/3]">
            <Image
              src="/hangeullo-visuals/teacher-dashboard-insight-text-v2.png"
              alt="반별 오류 집계와 수업 설계 인사이트가 표시된 한글로 교원 대시보드"
              width={1448}
              height={1086}
              sizes="(min-width: 1024px) 380px, 100vw"
              className="visual-media"
            />
          </div>
        </div>

        {/* 반 개요 */}
        <div className="card p-5 mt-6 grid sm:grid-cols-3 gap-4">
          <div>
            <div className="text-[11px] font-bold text-sub">세종학당 / 반</div>
            <div className="font-extrabold text-hangeul-dk mt-0.5">{d.sejongCenter}</div>
            <div className="text-sm text-ink">{d.className}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-sub">학생 수</div>
            <div className="text-2xl font-extrabold text-hangeul mt-0.5">{d.studentCount}명</div>
          </div>
          <div className="bg-gold-lt border border-gold/30 rounded-lg px-3 py-2">
            <div className="text-[11px] font-bold text-gold-dk">이번 주 인사이트</div>
            <div className="text-sm font-semibold text-ink mt-0.5">{d.weeklyWeakness}</div>
          </div>
        </div>

        {/* 오류 유형 집계 */}
        <div className="card p-5 mt-5">
          <h2 className="font-bold text-ink mb-4">반 오류 유형 분포 (자동 집계)</h2>
          <div className="space-y-2.5">
            {d.errorAggregation.map((e, i) => {
              const m = errorMeta(e.typeCode);
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-20 shrink-0">
                    <TypeBadge code={e.typeCode} />
                  </div>
                  <div className="flex-1 bg-bgsoft rounded-full h-6 overflow-hidden border border-line">
                    <div
                      className="h-full rounded-full flex items-center justify-end pr-2 transition-all"
                      style={{ width: `${(e.percentage / maxPct) * 100}%`, background: m.color }}
                    >
                      <span className="text-[11px] font-bold text-white">{e.percentage}%</span>
                    </div>
                  </div>
                  <div className="w-12 shrink-0 text-right text-[12px] text-sub">{e.count}건</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 학생 목록 */}
        <div className="card p-5 mt-5">
          <h2 className="font-bold text-ink mb-4">학생별 현황</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[12px] text-sub border-b border-line">
                  <th className="py-2 pr-3 font-bold">학생</th>
                  <th className="py-2 pr-3 font-bold">모국어</th>
                  <th className="py-2 pr-3 font-bold text-center">제출</th>
                  <th className="py-2 pr-3 font-bold">대표 오류</th>
                  <th className="py-2 font-bold">진도율</th>
                </tr>
              </thead>
              <tbody>
                {d.students.map((s, i) => (
                  <tr key={i} className="border-b border-line/60">
                    <td className="py-2.5 pr-3 font-semibold text-ink">{s.name}</td>
                    <td className="py-2.5 pr-3">
                      {l1Flag(s.l1Code)} {l1Name(s.l1Code)}
                    </td>
                    <td className="py-2.5 pr-3 text-center">{s.submissions}</td>
                    <td className="py-2.5 pr-3 text-sub">{s.topErrorLabel}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-bgsoft rounded-full h-2 overflow-hidden min-w-[80px]">
                          <div className="h-full bg-mint rounded-full" style={{ width: `${s.progress}%` }} />
                        </div>
                        <span className="text-[12px] text-sub w-9 text-right">{s.progress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-[12px] text-sub mt-4">
          ※ 본 대시보드는 데모 시연용 집계 예시입니다. 실서비스에서는 학생 작문이 <strong>{`/api/correct`}</strong> 파이프라인을
          거치며 오류 유형이 자동 누적됩니다.
        </p>
      </main>
      <Footer />
    </>
  );
}

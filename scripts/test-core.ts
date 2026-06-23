// 코어 로직 격리 검증 — npx tsx scripts/test-core.ts
import { stemCandidates } from "../lib/morph";
import { checkWhitelist } from "../lib/whitelist";
import { krdictLookup } from "../lib/krdict";
import { LEARNER_SCENARIOS } from "../lib/data/demoScenarios";

function applyCorrections(input: string, errs: { span: string; correction: string }[]): string {
  let out = input;
  for (const e of errs) out = out.replaceAll(e.span, e.correction);
  return out;
}

async function main() {
  console.log("=== 1. stemCandidates (어간 복원) ===");
  for (const w of ["갔어요", "먹었습니다", "다녀왔어요", "친구를", "도서관에서", "예뻤어요"]) {
    console.log(`  ${w} →`, stemCandidates(w).join(", "));
  }

  console.log("\n=== 2. 화이트리스트 — 정상 교정안(진도 내) 위반율 (낮아야 정상) ===");
  for (const s of LEARNER_SCENARIOS) {
    const corrected = applyCorrections(s.input, s.expectedErrors);
    const r = checkWhitelist(corrected, s.level);
    console.log(`  [${s.level}] "${corrected}"`);
    console.log(`     위반율 ${r.violationRate}% / 내용어 ${r.contentWordCount} / 위반어 [${r.violations.join(", ")}] / passed=${r.passed}`);
  }

  console.log("\n=== 3. 진도 밖 고급어를 초급1로 검증 (위반으로 잡혀야 정상) ===");
  const hard = "저는 형이상학적 담론을 면밀히 숙고하였습니다";
  console.log(`  "${hard}" @초급1 →`, JSON.stringify(checkWhitelist(hard, "초급1")));
  console.log(`  "${hard}" @고급 →`, JSON.stringify(checkWhitelist(hard, "고급")));

  console.log("\n=== 4. krdict OpenAPI 실호출 ===");
  for (const [w, l1] of [["학교", "vi"], ["사랑", "en"], ["김치", "zh"]] as const) {
    const c = await krdictLookup(w, l1);
    console.log(`  ${w}(${l1}): source=${c.source} grade=${c.grade} pos=${c.pos} → ${c.langName} "${c.senses[0]?.transWord ?? "-"}"`);
  }
}

main();

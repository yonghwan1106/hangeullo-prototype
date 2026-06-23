// ② 교재 어휘 화이트리스트 가드레일 (결정론·재현 가능) — 기획서의 핵심 차별화 지점
// 「생성 → 형태소 대조 → 위반 시 재생성」 중 '형태소 대조' 판정을 담당.
// 학습자 진도(등급)까지의 누적 어휘 + 기능형태소만 허용. 그 밖의 어휘 = "미학습 어휘 노출(위반)".

import { VOCAB_LEVELS, FUNCTIONAL_MORPHEMES } from "./data/vocabWhitelist";
import { levelsUpTo } from "./taxonomy";
import { cleanWord, isPunctOnly, isNonKorean, stemCandidates, stripFinalJong, conjugate } from "./morph";

// 진도와 무관하게 허용하는 고유명사(지명·인명·국가)
const PROPER_NOUNS = [
  "한국", "서울", "부산", "제주", "제주도", "인천", "대구", "광주", "대전", "경주", "전주", "강원", "경기",
  "베트남", "중국", "일본", "미국", "영국", "러시아", "인도네시아", "멕시코", "태국", "프랑스", "독일", "스페인",
  "하노이", "도쿄", "베이징", "뉴욕", "멕시코시티", "자카르타", "모스크바",
  "응웬", "마리아", "왕웨이", "타나카", "유끼", "이반", "안드레이", "수실로", "리암", "소피아", "존", "마이클", "민수", "지영",
  "세종", "세종학당", "한글", "토픽",
];

// 한국어 학습 필수 도메인 어휘(문화·세시풍속·음식) — 진도 무관 허용
const CULTURAL_NOUNS = [
  "설날", "추석", "한가위", "단오", "정월", "대보름", "동지", "세배", "차례", "성묘", "차례상", "제사",
  "한복", "송편", "떡국", "전", "윷놀이", "연날리기", "돌잔치", "돌잡이", "집들이", "백일",
  "김치", "김치찌개", "된장찌개", "불고기", "비빔밥", "떡볶이", "삼겹살", "라면", "잡채", "갈비", "냉면",
  "태권도", "한지", "온돌", "막걸리", "소주",
];

// 높임 어휘(명사·동사) — 진도 무관 허용 (동사는 활용형으로 펼침)
const HONORIFIC_NOUNS = ["진지", "댁", "분", "말씀", "성함", "연세", "생신", "따님", "아드님", "어르신"];
const HONORIFIC_VERBS = ["드시다", "잡수시다", "계시다", "주무시다", "돌아가시다", "여쭙다", "뵙다", "드리다", "모시다", "주무세요"];

// 준말 대명사·기초 기능어 — 시드 어휘 누락분 보강 (진도 무관 허용)
const EXTRA_FUNCTION = ["제", "내", "네", "저희", "우리", "당신", "여기", "거기", "저기", "그것", "이것", "저것", "무엇", "누구", "어디", "언제", "정말", "진짜", "아주", "조금", "많이", "다", "더", "또", "그리고", "그래서", "그런데", "하지만", "그러나", "왜냐하면", "너무", "정도", "지금", "오늘", "어제", "내일", "요즘", "하나", "둘", "셋"];

// 기초 명사·용언 — 표준 교육과정 기초어휘 중 시드 누락분 보강 (false positive 방지)
const EXTRA_BASIC_NOUNS = [
  "바다", "산", "강", "하늘", "땅", "별", "달", "해", "비", "눈", "바람", "구름", "날씨", "계절", "봄", "여름", "가을", "겨울",
  "시간", "시", "분", "초", "질문", "대답", "가격", "값", "품질", "색", "색깔", "맛", "소리", "냄새", "모양", "생각", "마음",
  "기분", "꿈", "일", "번", "개", "명", "살", "원", "층", "쪽", "동안", "사이", "가운데", "안", "밖", "위", "아래", "앞", "뒤", "옆",
  "선물", "사진", "이야기", "노래", "그림", "운동", "공부", "여행", "회사", "은행", "병원", "시장", "공원", "극장", "교실",
];
const EXTRA_BASIC_VERBS = [
  "예쁘다", "아프다", "춥다", "덥다", "맵다", "쉽다", "어렵다", "무겁다", "가볍다", "비싸다", "싸다", "좋다", "나쁘다",
  "크다", "작다", "많다", "적다", "높다", "낮다", "길다", "짧다", "빠르다", "느리다", "다녀오다", "다니다", "지내다",
  "기쁘다", "슬프다", "바쁘다", "고프다", "예쁘다", "따뜻하다", "시원하다", "깨끗하다", "조용하다", "편하다",
];

export interface AllowedSet {
  surfaces: Set<string>; // 정확 매칭용 (원형·활용형·명사·기능형태소·도메인어)
  stems: string[]; // prefix 매칭용 (용언 어간)
}

const cache = new Map<string, AllowedSet>();

function addNoun(set: Set<string>, raw: string) {
  const w = cleanWord(raw);
  if (!w) return;
  set.add(w);
  set.add(stripFinalJong(w));
}

function addVerb(set: Set<string>, stems: Set<string>, dictForm: string) {
  const w = cleanWord(dictForm);
  if (!w) return;
  const stem = w.endsWith("다") ? w.slice(0, -1) : w;
  for (const f of conjugate(stem)) set.add(f);
  if (stem.length >= 2) stems.add(stem);
}

export function buildAllowedSet(level: string): AllowedSet {
  const hit = cache.get(level);
  if (hit) return hit;

  const surfaces = new Set<string>();
  const stems = new Set<string>();

  const allowedLevels = new Set(levelsUpTo(level));
  for (const lv of VOCAB_LEVELS) {
    if (!allowedLevels.has(lv.level)) continue;
    for (const raw of lv.vocab) {
      const w = cleanWord(raw);
      if (!w) continue;
      if (w.endsWith("다") && w.length > 1) addVerb(surfaces, stems, w);
      else addNoun(surfaces, w);
    }
  }

  // 기능형태소(조사·어미·대명사)
  for (const m of [...FUNCTIONAL_MORPHEMES.particles, ...FUNCTIONAL_MORPHEMES.endings, ...FUNCTIONAL_MORPHEMES.pronouns]) {
    const w = cleanWord(m);
    if (w) surfaces.add(w);
  }

  // 도메인 필수어(고유명사·문화·높임) + 준말 대명사·기초 기능어·기초 명사·기초 용언
  for (const n of [...PROPER_NOUNS, ...CULTURAL_NOUNS, ...HONORIFIC_NOUNS, ...EXTRA_FUNCTION, ...EXTRA_BASIC_NOUNS]) addNoun(surfaces, n);
  for (const v of [...HONORIFIC_VERBS, ...EXTRA_BASIC_VERBS]) addVerb(surfaces, stems, v);

  const built: AllowedSet = { surfaces, stems: [...stems] };
  cache.set(level, built);
  return built;
}

function isWordAllowed(rawWord: string, allowed: AllowedSet): boolean {
  if (isPunctOnly(rawWord)) return true;
  if (isNonKorean(rawWord)) return true;

  const cands = stemCandidates(rawWord);
  for (const c of cands) {
    if (!c) continue;
    if (allowed.surfaces.has(c)) return true;
    for (const stem of allowed.stems) {
      if (c === stem) return true;
      if (stem.length >= 2 && c.length >= 2 && (c.startsWith(stem) || stem.startsWith(c))) return true;
    }
  }
  return false;
}

export interface WhitelistReport {
  violations: string[]; // 진도 밖 어휘
  contentWordCount: number; // 검사한 내용어 수
  violationRate: number; // 위반율 (%)
  passed: boolean; // < 3% 통과
}

export const VIOLATION_THRESHOLD = 3; // 목표 위반율 (%)

// 교정안 문장을 진도 화이트리스트로 검증
export function checkWhitelist(sentence: string, level: string): WhitelistReport {
  const allowed = buildAllowedSet(level);
  const words = sentence.split(/\s+/).filter(Boolean);
  const violations: string[] = [];
  let contentCount = 0;

  for (const w of words) {
    if (isPunctOnly(w)) continue;
    if (isNonKorean(w)) continue;
    contentCount++;
    if (!isWordAllowed(w, allowed)) {
      const bare = cleanWord(w);
      if (bare && !violations.includes(bare)) violations.push(bare);
    }
  }

  const rate = contentCount ? (violations.length / contentCount) * 100 : 0;
  const rounded = Math.round(rate * 10) / 10;
  return {
    violations,
    contentWordCount: contentCount,
    violationRate: rounded,
    passed: rounded < VIOLATION_THRESHOLD,
  };
}

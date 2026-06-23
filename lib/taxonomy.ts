// 오류 유형 택소노미 — 국립국어원 한국어 학습자 말뭉치 주석 체계 기반 (코드 고정)
// "임의 분류"라는 비판을 차단하기 위해 표준 오류 라벨 체계를 채택 (기획서 §5 표 7)

import type { ErrorTypeCode } from "./types";

export interface ErrorTypeMeta {
  code: ErrorTypeCode;
  label: string; // 한국어 라벨
  short: string; // 짧은 영문
  color: string; // 표시 색상
  bg: string;
  desc: string; // 설명
}

export const ERROR_TYPES: Record<ErrorTypeCode, ErrorTypeMeta> = {
  PARTICLE: {
    code: "PARTICLE",
    label: "조사",
    short: "Particle",
    color: "#b8862b",
    bg: "#fbf7ee",
    desc: "을/를·이/가·은/는·에/에서·로 등 조사의 누락·오용",
  },
  TENSE: {
    code: "TENSE",
    label: "시제",
    short: "Tense",
    color: "#b3402f",
    bg: "#fbf0ee",
    desc: "-았/었- 시제 표지의 오류, '갔다 왔다' 과잉 사용 등",
  },
  HONORIFIC: {
    code: "HONORIFIC",
    label: "높임법",
    short: "Honorific",
    color: "#1f4e8c",
    bg: "#eef2f9",
    desc: "진지/밥, -시-, 드시다/계시다 등 높임 표현 오용",
  },
  ENDING: {
    code: "ENDING",
    label: "종결어미",
    short: "Ending",
    color: "#0f7a6b",
    bg: "#eef7f4",
    desc: "격식(-습니다)/비격식(-아요) 종결어미 혼동",
  },
  SPELLING: {
    code: "SPELLING",
    label: "맞춤법",
    short: "Spelling",
    color: "#8a6418",
    bg: "#fbf7ee",
    desc: "받침·철자 오류",
  },
  SPACING: {
    code: "SPACING",
    label: "띄어쓰기",
    short: "Spacing",
    color: "#4a5160",
    bg: "#f6f8fb",
    desc: "띄어쓰기 오류",
  },
  WORDORDER: {
    code: "WORDORDER",
    label: "어순",
    short: "Word order",
    color: "#143560",
    bg: "#eef2f9",
    desc: "문장 성분의 어순 오류",
  },
  WORDCHOICE: {
    code: "WORDCHOICE",
    label: "어휘 선택",
    short: "Word choice",
    color: "#6b4ea3",
    bg: "#f3eefb",
    desc: "문맥에 맞지 않는 단어 선택",
  },
};

export const ERROR_TYPE_CODES: ErrorTypeCode[] = Object.keys(ERROR_TYPES) as ErrorTypeCode[];

export function errorMeta(code: string): ErrorTypeMeta {
  return ERROR_TYPES[code as ErrorTypeCode] ?? ERROR_TYPES.WORDCHOICE;
}

// 진도 등급 순서 (누적 화이트리스트 계산용)
export const LEVEL_ORDER = ["초급1", "초급2", "중급1", "중급2", "고급"] as const;

export function levelsUpTo(level: string): string[] {
  const idx = LEVEL_ORDER.indexOf(level as (typeof LEVEL_ORDER)[number]);
  if (idx < 0) return [...LEVEL_ORDER];
  return LEVEL_ORDER.slice(0, idx + 1);
}

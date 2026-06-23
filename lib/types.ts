// 한글로(Hangeullo) — 공유 타입 정의
// 제4회 문화체육관광 AI·데이터 활용 공모전 / 외국인 한국어 학습자 오류교정·문화맥락 AI 튜터

export type L1Code = "zh" | "vi" | "en" | "ja" | "ru" | "id";

export type LevelCode = "초급1" | "초급2" | "중급1" | "중급2" | "고급";

export type ErrorTypeCode =
  | "PARTICLE"
  | "TENSE"
  | "HONORIFIC"
  | "ENDING"
  | "SPELLING"
  | "SPACING"
  | "WORDORDER"
  | "WORDCHOICE";

export interface CorrectionError {
  span: string; // 오류가 발생한 원문 조각
  typeCode: ErrorTypeCode; // 택소노미 코드
  correction: string; // 해당 조각의 교정안
  reason: string; // 왜 틀렸는지 (학습자 모국어로)
  isL1Frequent: boolean; // 이 모국어(L1)의 빈발오류인가
}

// ② 화이트리스트 가드레일의 1회 시도 로그 (결정론·재현 가능)
export interface GuardrailAttempt {
  attempt: number; // 시도 회차 (1부터)
  candidate: string; // 이 회차의 교정안 후보
  violations: string[]; // 진도 화이트리스트 밖 어휘 (위반)
  violationRate: number; // 위반율 (%) = 위반 내용어 / 전체 내용어
  passed: boolean; // 목표(<3%) 통과 여부
  regenerated: boolean; // 위반으로 재생성을 트리거했는가
}

export interface CorrectionResult {
  original: string;
  corrected: string; // 최종 진도 적합 교정안
  errors: CorrectionError[];
  l1Coaching: string; // 모국어별 선제 코칭 메시지
  guardrail: GuardrailAttempt[]; // ② 단계 재생성 루프 전 과정
  finalViolationRate: number;
  level: LevelCode;
  l1: L1Code;
  culturalTriggerId?: string; // 연결되는 문화카드 id
  mode: "real" | "mock";
  elapsedMs?: number;
}

// ③ 문화맥락 카드 (RAG 결과)
export interface CultureCard {
  id: string;
  title: string;
  triggerWords: string[];
  question: string;
  shortAnswer: string;
  culturalContext: string;
  sourceHeadword: string; // 한국민속대백과사전 표제어
  sourceCategory: string;
  relatedKrdict: string[];
  l1Explanation?: string; // 학습자 모국어로 번역된 설명 (Claude 생성)
}

// krdict 다국어 단어카드 (실호출 결과)
export interface KrdictSense {
  definition: string; // 한국어 뜻풀이
  transWord: string; // 모국어 대응어
  transDfn: string; // 모국어 뜻풀이
}

export interface KrdictCard {
  word: string;
  pos: string; // 품사
  grade: string; // 어휘 등급 (초급/중급/고급)
  langName: string; // 번역 언어명
  senses: KrdictSense[];
  link: string;
  source: "live" | "cache" | "none";
}

// L1별 빈발오류 데이터
export interface L1FrequentError {
  typeCode: ErrorTypeCode;
  typeLabel: string;
  why: string;
  examples: { wrong: string; correct: string; level: string; note: string }[];
}

export interface L1Profile {
  l1Code: L1Code;
  l1Name: string;
  flag: string;
  nativeLabel: string;
  summary: string;
  topErrorTypes: string[];
  frequentErrors: L1FrequentError[];
}

// 데모 시나리오
export interface LearnerScenario {
  persona: string;
  l1Code: L1Code;
  level: LevelCode;
  topic: string;
  input: string;
  expectedErrors: { span: string; typeCode: string; correction: string; note?: string }[];
  culturalTriggerId?: string;
}

export interface TeacherDashboard {
  className: string;
  sejongCenter: string;
  studentCount: number;
  weeklyWeakness: string;
  errorAggregation: { typeCode: string; typeLabel: string; percentage: number; count: number }[];
  students: { name: string; l1Code: string; submissions: number; topErrorLabel: string; progress: number }[];
}

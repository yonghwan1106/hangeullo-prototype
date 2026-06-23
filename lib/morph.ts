// 경량 한국어 형태소 처리 (규칙 기반·결정론·의존성 없음)
// 목적: ② 화이트리스트 가드레일에서 "어절 → 어간 후보" 추출에 사용.
// 완전한 형태소 분석이 아니라, 화이트리스트 대조에 충분한 보수적 어간 복원.

const HANGUL_BASE = 0xac00;
const HANGUL_END = 0xd7a3;
const JONG_COUNT = 28;

export function isHangulSyllable(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return c >= HANGUL_BASE && c <= HANGUL_END;
}

export function hasFinalJong(ch: string): boolean {
  if (!isHangulSyllable(ch)) return false;
  return (ch.charCodeAt(0) - HANGUL_BASE) % JONG_COUNT !== 0;
}

// 마지막 음절의 받침(종성)을 제거한 형태 — 동사·형용사 활용 변화를 흡수 (갔→가, 먹었→먹어)
export function stripFinalJong(word: string): string {
  if (!word) return word;
  const last = word[word.length - 1];
  if (!isHangulSyllable(last)) return word;
  const code = last.charCodeAt(0) - HANGUL_BASE;
  const jong = code % JONG_COUNT;
  if (jong === 0) return word;
  return word.slice(0, -1) + String.fromCharCode(last.charCodeAt(0) - jong);
}

// 벗겨낼 조사 (긴 것 우선) — 명사 뒤 격조사·보조사
const PARTICLES = [
  "에서는", "에서도", "에게서", "에게는", "에게도", "한테서", "으로는", "으로도", "이라고", "이라는", "까지는", "부터는", "에게도", "한테는",
  "에서", "에게", "한테", "으로", "라고", "라는", "까지", "부터", "처럼", "보다", "마다", "조차", "밖에", "이나", "이란", "께서", "이랑", "에다", "더러", "만큼", "마저", "이라도", "라도",
  "하고", "께", "랑", "보고", "대로", "뿐", "든", "은", "는", "이", "가", "을", "를", "에", "로", "와", "과", "도", "만", "의", "요", "야", "이야",
];

// 벗겨낼 어미 (긴 것 우선) — 종결·연결·선어말 결합형
const ENDINGS = [
  "었습니다", "았습니다", "였습니다", "했습니다", "겠습니다", "이었어요", "었어요", "았어요", "였어요", "했어요",
  "으세요", "으셨어요", "셨어요", "으셨", "이에요", "거예요", "ㅂ니다", "습니다", "는데요", "은데요", "을까요", "ㄹ까요",
  "을게요", "ㄹ게요", "으려고", "으니까", "예요", "에요", "세요", "네요", "군요", "지요", "어요", "아요", "여요", "해요",
  "는데", "은데", "ㄴ데", "아서", "어서", "여서", "으면", "지만", "니까", "으니", "으려", "려고", "겠", "었", "았", "였",
  "고", "면", "지", "죠", "자", "니", "나", "며", "어", "아", "여", "는", "은", "ㄴ", "을", "ㄹ", "다", "요",
];

const PUNCT_RE = /[.,!?…"'""''「」『』()[\]{}~·\-—:;<>]/g;

export function cleanWord(raw: string): string {
  return raw.replace(PUNCT_RE, "").trim();
}

export function isPunctOnly(raw: string): boolean {
  return cleanWord(raw).length === 0;
}

// 숫자·로마자만으로 이뤄진 토큰(고유명사·수치)은 화이트리스트 대상에서 제외
export function isNonKorean(word: string): boolean {
  const w = cleanWord(word);
  return w.length > 0 && /^[0-9a-zA-Z%℃$€£¥]+$/.test(w);
}

// ===== 한글 음절 분해/합성 (활용 생성용) =====
// 중성 인덱스: ㅏ0 ㅐ1 ㅑ2 ㅒ3 ㅓ4 ㅔ5 ㅕ6 ㅖ7 ㅗ8 ㅘ9 ㅙ10 ㅚ11 ㅛ12 ㅜ13 ㅝ14 ㅞ15 ㅟ16 ㅠ17 ㅡ18 ㅢ19 ㅣ20
// 종성 인덱스: 없음0 ... ㅆ20
function decompose(ch: string): [number, number, number] | null {
  const c = ch.charCodeAt(0) - HANGUL_BASE;
  if (c < 0 || c > 11171) return null;
  const jong = c % JONG_COUNT;
  const jung = Math.floor(c / JONG_COUNT) % 21;
  const cho = Math.floor(c / JONG_COUNT / 21);
  return [cho, jung, jong];
}

function compose(cho: number, jung: number, jong: number): string {
  return String.fromCharCode(HANGUL_BASE + (cho * 21 + jung) * JONG_COUNT + jong);
}

// 어간 + 아/어 결합형 (해요체 어간) — 모음조화·축약·ㅡ탈락·'하'불규칙 처리
function combineAeo(stem: string): string {
  if (!stem) return stem;
  const last = stem[stem.length - 1];
  const dec = decompose(last);
  if (!dec) return stem;
  const [cho, jung, jong] = dec;
  // '하' → '해'
  if (cho === 18 && jung === 0 && jong === 0) return stem.slice(0, -1) + "해";
  if (jong === 0) {
    // 받침 없음 — 모음 축약
    const map: Record<number, number> = { 0: 0, 4: 4, 8: 9, 13: 14, 20: 6, 1: 1, 5: 5 };
    if (jung === 18) {
      // ㅡ 탈락 — 앞 음절 모음조화 (ㅏ/ㅗ → ㅏ, 그 외 → ㅓ)
      let nj = 4;
      if (stem.length >= 2) {
        const prev = decompose(stem[stem.length - 2]);
        if (prev && (prev[1] === 0 || prev[1] === 8)) nj = 0;
      }
      return stem.slice(0, -1) + compose(cho, nj, 0);
    }
    if (jung in map) return stem.slice(0, -1) + compose(cho, map[jung], 0);
    return stem + "어";
  }
  // 받침 있음 — 모음조화로 아/어 추가
  return stem + (jung === 0 || jung === 8 ? "아" : "어");
}

// 과거형 (어아결합형 마지막 음절에 ㅆ 받침)
function pastForm(aeo: string): string {
  if (!aeo) return aeo;
  const last = aeo[aeo.length - 1];
  const dec = decompose(last);
  if (!dec) return aeo;
  const [cho, jung] = dec;
  return aeo.slice(0, -1) + compose(cho, jung, 20);
}

// 용언 어간 → 주요 활용형 집합 (어간·받침변이·현재(아/어)·과거)
// 화이트리스트를 이 형태들로 펼치면 stemCandidates가 만든 어절 어간 후보와 정확 매칭된다.
export function conjugate(stem: string): string[] {
  if (!stem) return [];
  const forms = new Set<string>([stem, stripFinalJong(stem)]);
  const aeo = combineAeo(stem);
  forms.add(aeo);
  forms.add(stripFinalJong(aeo));
  forms.add(pastForm(aeo));
  forms.add(aeo + "서"); // 연결어미 -아서/어서 (예: 아프→아파서)
  forms.add(aeo + "요"); // 해요체 (예: 아프→아파요)

  // 불규칙 변형 — 규칙형과 함께 둘 다 등록 (사전정보 없이 규칙/불규칙 구분 불가 → recall 우선)
  const dec = decompose(stem[stem.length - 1]);
  if (dec) {
    const [c, j, jong] = dec;
    const front = stem.slice(0, -1);
    const harmony = j === 0 || j === 8; // ㅏ/ㅗ 계열
    if (jong === 17) {
      // ㅂ불규칙: 춥→추워, 돕→도와
      const base = front + compose(c, j, 0);
      const f = base + (harmony ? "와" : "워");
      forms.add(f);
      forms.add(pastForm(f));
    } else if (jong === 7) {
      // ㄷ불규칙: 듣→들어
      const f = front + compose(c, j, 8) + (harmony ? "아" : "어");
      forms.add(f);
      forms.add(pastForm(f));
    } else if (jong === 19) {
      // ㅅ불규칙: 짓→지어
      const f = front + compose(c, j, 0) + (harmony ? "아" : "어");
      forms.add(f);
      forms.add(pastForm(f));
    }
  }
  return [...forms].filter(Boolean);
}

// 한 어절에서 가능한 어간 후보들을 보수적으로 생성
export function stemCandidates(rawWord: string): string[] {
  const word = cleanWord(rawWord);
  if (!word) return [];
  const cands = new Set<string>([word, stripFinalJong(word)]);

  const suffixes = [...ENDINGS, ...PARTICLES].sort((a, b) => b.length - a.length);
  for (const suf of suffixes) {
    if (word.length > suf.length && word.endsWith(suf)) {
      const stem = word.slice(0, -suf.length);
      if (stem) {
        cands.add(stem);
        cands.add(stripFinalJong(stem));
        cands.add(stem + "다"); // 용언 원형 후보
      }
    }
  }
  return [...cands].filter(Boolean);
}

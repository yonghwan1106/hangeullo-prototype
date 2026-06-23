// 한국어기초사전(krdict) OpenAPI — 다국어 뜻풀이 실호출 (의존성 없는 정규식 XML 파싱)
// 실호출 검증: 2026-06-20, translated=y·trans_lang로 영·일·중·베·러·인니 6개 언어 반환 (전건 HTTP 200)
// 참고 evidence: _evidence/krdict_calls.json (기획서 §보강 B 그림 3)

import type { L1Code, KrdictCard, KrdictSense } from "./types";

const ENDPOINT = "https://krdict.korean.go.kr/api/search";

// trans_lang 코드 (krdict 공식) — evidence에서 실호출 확인
export const TRANS_LANG: Record<L1Code, { code: number; name: string }> = {
  en: { code: 1, name: "영어" },
  ja: { code: 2, name: "일본어" },
  vi: { code: 7, name: "베트남어" },
  id: { code: 9, name: "인도네시아어" },
  ru: { code: 10, name: "러시아어" },
  zh: { code: 11, name: "중국어" },
};

function cdata(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

function pick(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? cdata(m[1]).replace(/\s+/g, " ").trim() : "";
}

function pickAll(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(m[1]);
  return out;
}

// 단어 1개를 학습자 모국어로 조회
export async function krdictLookup(word: string, l1: L1Code): Promise<KrdictCard> {
  const lang = TRANS_LANG[l1] ?? TRANS_LANG.en;
  const empty: KrdictCard = {
    word,
    pos: "",
    grade: "",
    langName: lang.name,
    senses: [],
    link: "",
    source: "none",
  };

  const key = process.env.KRDICT_API_KEY;
  if (!key) return empty;

  // 검증된 파라미터만 사용 (part/sort/num 추가 시 error_code 103 발생 — 2026-06 실호출 확인)
  const url =
    `${ENDPOINT}?key=${key}&q=${encodeURIComponent(word)}` +
    `&translated=y&trans_lang=${lang.code}&advanced=y&method=exact`;

  try {
    const res = await fetch(url, { headers: { accept: "application/xml" } });
    if (!res.ok) return empty;
    const xml = await res.text();

    const items = pickAll(xml, "item");
    if (items.length === 0) return empty;

    // 첫 표제어 채택
    const item = items[0];
    const senses: KrdictSense[] = pickAll(item, "sense")
      .map((s) => {
        const translation = s.match(/<translation>([\s\S]*?)<\/translation>/);
        const tBlock = translation ? translation[1] : "";
        return {
          definition: pick(s, "definition"),
          transWord: pick(tBlock, "trans_word"),
          transDfn: pick(tBlock, "trans_dfn"),
        };
      })
      .filter((s) => s.definition || s.transWord);

    return {
      word: pick(item, "word") || word,
      pos: pick(item, "pos"),
      grade: pick(item, "word_grade"),
      langName: lang.name,
      senses: senses.slice(0, 3),
      link: pick(item, "link"),
      source: "live",
    };
  } catch (e) {
    console.error("[krdict] threw:", String(e).slice(0, 150));
    return empty;
  }
}

// 여러 단어 병렬 조회
export async function krdictLookupMany(words: string[], l1: L1Code): Promise<KrdictCard[]> {
  const uniq = [...new Set(words.map((w) => w.trim()).filter(Boolean))].slice(0, 6);
  return Promise.all(uniq.map((w) => krdictLookup(w, l1)));
}

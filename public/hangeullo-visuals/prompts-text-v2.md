# 한글로 텍스트 포함 이미지 생성 프롬프트 v2

사용자 피드백 반영: 이번 버전은 이미지 안에 핵심 한글 문구와 수치를 적극 포함한다. 이미지 내부 텍스트는 큰 제목, 짧은 라벨, 수치 중심으로 제한해 가독성을 최우선으로 한다.

공통 텍스트 규칙:
- 반드시 선명하고 올바른 한글을 사용한다.
- 긴 문장보다 2~8어절의 굵은 문구를 사용한다.
- 모든 텍스트는 깨끗한 산세리프 한글 폰트 느낌으로 표현한다.
- 아래 지정 문구 외의 임의 문장을 많이 추가하지 않는다.
- 기관 로고, 실제 공공기관 휘장, 저작권 캐릭터는 넣지 않는다.

공통 시각 톤:
- 색상: 한글로 블루 `#1f4e8c`, 딥블루 `#133156`, 골드 `#b8862b`, 민트 `#0f7a6b`, 종이색 배경.
- 느낌: 공공데이터 기반 AI 서비스, 심사용 제안서와 작동 프로토타입 사이를 잇는 프리미엄 제품 비주얼.

## 1. `hero-ai-tutor-text-v2`

Use case: ads-marketing
Asset type: homepage hero banner, 16:10 wide raster image
Primary request: Create a premium Korean product hero banner for "한글로 HANGEULLO", an AI Korean writing correction and cultural context tutor for international learners. Include a learner writing Korean on a tablet, a clean AI correction interface, three data layers flowing into the tutor, and bold Korean headline text.
Required visible text, exact:
- 한글로
- HANGEULLO
- 데이터가 없으면 성립하지 않는 AI 튜터
- 73,728 표본
- 진도 맞춤 교정
- 문화맥락 설명
Scene/backdrop: warm modern learning desk plus abstract public-data flow
Composition: wide 16:10; large title on left, learner and tablet on right, three small evidence badges near the lower left
Style: polished semi-realistic 3D editorial product banner, crisp Korean typography, premium government-data tech
Avoid: misspelled Korean, extra random letters, logo marks, watermark, cluttered tiny text

## 2. `pipeline-guardrail-text-v2`

Use case: infographic-diagram
Asset type: pipeline explainer banner, 16:9 wide raster image
Primary request: Create a clean Korean infographic product diagram showing Hangeullo's three-stage AI pipeline. The central whitelist guardrail must be the hero: correction candidates pass through a mint gate, out-of-level vocabulary is blocked, then regenerated.
Required visible text, exact:
- 3단 AI 파이프라인
- ① 오류 진단
- ② 화이트리스트 가드레일
- ③ 문화맥락 카드
- 생성 → 형태소 대조 → 재생성
- 위반율 < 3%
- 정답신호
- 난이도 제어
- 이해 근거
Scene/backdrop: bright paper canvas, subtle grid, premium SaaS dashboard modules
Composition: left-to-right flow, central gate largest, clean arrows and loop
Style: high-end Korean proposal infographic, crisp labels, easy to read on a website
Avoid: tiny unreadable labels, misspelled Korean, generic AI brain, dark neon look, watermark

## 3. `culture-context-cards-text-v2`

Use case: scientific-educational
Asset type: culture page visual, 4:3 raster image
Primary request: Create an elegant educational visual for Korean cultural context cards. Show modern app cards with Korean culture examples, a source citation motif, and a multilingual dictionary card. It should communicate that "why this expression is awkward" can be explained through culture and the learner's native language.
Required visible text, exact:
- 문화맥락 카드
- 왜 어색한가?
- 한국민속대백과 근거
- krdict 단어카드
- 모국어 설명
Scene/backdrop: museum-library inspired Korean learning workspace with warm paper and subtle traditional pattern
Composition: central stack of app cards, clear title at top left, cultural objects secondary
Style: refined 3D paper/app-card illustration with crisp Korean typography
Avoid: tourist-poster cliche, crowded icons, misspelled Korean, watermark, excessive tiny text

## 4. `teacher-dashboard-insight-text-v2`

Use case: ui-mockup
Asset type: teacher dashboard visual, 4:3 raster image
Primary request: Create a polished Korean product visual for a teacher dashboard that aggregates writing errors by class. Show a tablet/laptop dashboard with charts, student cards, L1 distribution chips, and a teacher planning the next lesson.
Required visible text, exact:
- 교원 대시보드
- 반별 오류 집계
- 이번 주 공통 약점
- 조사 35%
- 시제 22%
- 종결 18%
- 수업 설계 인사이트
Scene/backdrop: calm Sejong Institute-style classroom desk, no real logos
Composition: dashboard screen as focal point, title and insight badge clearly readable, teacher's hands only
Style: sophisticated SaaS dashboard mockup with crisp Korean labels
Avoid: identifiable face, messy classroom, misspelled Korean, random extra text, watermark

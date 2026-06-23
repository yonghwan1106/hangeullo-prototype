// [자동생성] 한글로 도메인 시드 — Workflow 큐레이션 (2026-06-23)
// 데이터 근거: 국립국어원 학습자 오류 말뭉치 주석체계 / 세종학당·교수학습샘터 등급별 어휘 / 한국민속대백과 / krdict

import type { LearnerScenario, TeacherDashboard } from "../types";

export const LEARNER_SCENARIOS: LearnerScenario[] = [
  {
    "persona": "응웬(베트남)",
    "l1Code": "vi",
    "level": "초급2",
    "topic": "여행/교통",
    "input": "어제 친구하고 부산에 갔다 왔어요. 바다가 너무 예뻤어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "갔다 왔어요",
        "typeCode": "TENSE",
        "correction": "다녀왔어요",
        "note": "베트남어는 시제 표지가 어휘(đã)로 분리돼 한국어 '가다+오다' 연쇄를 직역하는 경향. '갔다 왔다'는 통하지만 초급2 교재에서는 한 단어 '다녀오다(다녀왔어요)'로 다듬도록 지도. 단순 과거 '갔어요'도 가능하나 왕복 의미 유지 시 '다녀왔어요'."
      },
      {
        "span": "바다가 너무 예뻤어요",
        "typeCode": "WORDCHOICE",
        "correction": "바다가 정말 예뻤어요",
        "note": "베트남어권 학습자는 정도부사 'rất(매우)'을 긍정 맥락에서도 '너무'로 일괄 대응. 한국어 '너무'는 본래 부정적 과도함을 함의해 초급에서는 '정말/아주'로 교정."
      }
    ]
  },
  {
    "persona": "리웨이(중국)",
    "l1Code": "zh",
    "level": "초급1",
    "topic": "음식",
    "input": "저는 점심에 김치찌개 먹었어요. 그 식당 음식 맛있어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "김치찌개 먹었어요",
        "typeCode": "PARTICLE",
        "correction": "김치찌개를 먹었어요",
        "note": "중국어는 격조사가 없어 목적격 '을/를'을 체계적으로 누락. 초급1 빈발 오류 1순위."
      },
      {
        "span": "그 식당 음식 맛있어요",
        "typeCode": "PARTICLE",
        "correction": "그 식당 음식이 맛있어요",
        "note": "주격조사 '이/가' 누락. 중국어 어순(SVO) 직역으로 무표지 명사구를 그대로 배치하는 L1 간섭."
      }
    ]
  },
  {
    "persona": "사토(일본)",
    "l1Code": "ja",
    "level": "중급1",
    "topic": "가족",
    "input": "할아버지께서 진지를 먹었어요. 그래서 지금 주무세요.",
    "culturalTriggerId": "culture_jinji_honorific",
    "expectedErrors": [
      {
        "span": "진지를 먹었어요",
        "typeCode": "HONORIFIC",
        "correction": "진지를 드셨어요",
        "note": "일본어권은 주체높임 어휘 교체에 익숙하나, '진지(밥의 높임말)'를 쓰고도 동사를 '드시다'로 교체하지 못하고 '먹다'를 그대로 사용. 어휘적 높임의 일관성 결여. '드셨어요'로 교정."
      }
    ]
  },
  {
    "persona": "제임스(미국)",
    "l1Code": "en",
    "level": "초급2",
    "topic": "일상생활",
    "input": "저는 어제 학교에 안 갔어요 왜냐하면 아팠어요. 그래서 집에서 쉬었어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "안 갔어요 왜냐하면 아팠어요",
        "typeCode": "WORDORDER",
        "correction": "아파서 안 갔어요",
        "note": "영어 'because' 후치 절을 한국어에 직역해 이유절을 뒤에 배치. 한국어는 이유가 선행하는 '-아서/어서' 연결을 선호. 초급2 범위 내 '아파서'로 어순 교정."
      },
      {
        "span": "학교에 안 갔어요",
        "typeCode": "SPACING",
        "correction": "학교에 안 갔어요",
        "note": "영어권 학습자는 부정부사 '안'을 동사에 붙여 '안갔어요'로 쓰는 띄어쓰기 오류 빈발. '안'은 띄어 씀(이 입력은 정답 형태를 예시로 두되 흔한 변이형 교정 포인트로 표시)."
      }
    ]
  },
  {
    "persona": "이리나(러시아)",
    "l1Code": "ru",
    "level": "중급1",
    "topic": "쇼핑",
    "input": "저는 백화점에 옷을 샀어요. 가격이 비싸지만 품질이 좋았어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "백화점에 옷을 샀어요",
        "typeCode": "PARTICLE",
        "correction": "백화점에서 옷을 샀어요",
        "note": "러시아어권은 장소격(전치사 в/на) 구분을 한국어 '에/에서'로 사상할 때 동작 장소 '에서'와 도달점 '에'를 혼동. 구매 행위가 일어난 장소는 '에서'."
      }
    ]
  },
  {
    "persona": "디안(인도네시아)",
    "l1Code": "id",
    "level": "초급2",
    "topic": "명절/문화",
    "input": "설날에 저는 한복을 입어요. 그리고 할머니한테 세배 했어요.",
    "culturalTriggerId": "culture_seollal_sebae",
    "expectedErrors": [
      {
        "span": "한복을 입어요",
        "typeCode": "TENSE",
        "correction": "한복을 입었어요",
        "note": "인도네시아어는 시제 굴절이 없어(시간은 어휘 sudah/akan로 표현) 과거 맥락에서도 현재형 '-어요'를 유지하는 시제 무표지 오류. 같은 문장 뒤 '세배 했어요'와 시제 불일치. '입었어요'로 교정."
      },
      {
        "span": "할머니한테 세배 했어요",
        "typeCode": "HONORIFIC",
        "correction": "할머니께 세배를 드렸어요",
        "note": "손윗사람 대상 여격은 높임형 '께', 동사도 '하다→드리다'로 겸양 표현. '세배 했어요'의 띄어쓰기·목적격조사 누락도 동반되나 핵심 교정은 높임 여격·겸양 동사."
      }
    ]
  },
  {
    "persona": "왕팡(중국)",
    "l1Code": "zh",
    "level": "중급2",
    "topic": "학교생활",
    "input": "선생님, 제가 숙제를 다 했습니다. 그런데 질문이 하나 있어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "했습니다. 그런데 질문이 하나 있어요",
        "typeCode": "ENDING",
        "correction": "했습니다. 그런데 질문이 하나 있습니다",
        "note": "한 발화 안에서 격식체 '-습니다'와 비격식체 '-어요'를 혼용. 중국어권 중급 학습자가 격식 일관성 유지에 어려움. 선생님 대상 공적 발화이므로 '있습니다'로 통일."
      }
    ]
  },
  {
    "persona": "타냐(러시아)",
    "l1Code": "ru",
    "level": "초급2",
    "topic": "날씨/계절",
    "input": "오늘 날씨가 춥어요. 그래서 따뜻한 커피를 마시고 싶어요.",
    "culturalTriggerId": "",
    "expectedErrors": [
      {
        "span": "춥어요",
        "typeCode": "SPELLING",
        "correction": "추워요",
        "note": "'ㅂ' 불규칙 활용 미적용. 러시아어권뿐 아니라 초급 공통이나, 규칙 활용을 일반화하는 경향이 강함. '춥-+어요→추워요'."
      }
    ]
  }
];

export const TEACHER_DASHBOARD: TeacherDashboard = {
  "className": "세종 한국어 2급 화요반",
  "sejongCenter": "멕시코시티 세종학당",
  "studentCount": 7,
  "weeklyWeakness": "이번 주 우리 반 공통 약점은 조사(을/를·이/가 누락)와 시제(-았/었- 미적용)입니다. 특히 모국어에 격조사가 없는 학습자들이 목적격·주격 조사를 빠뜨리는 빈도가 높았습니다.",
  "errorAggregation": [
    {
      "typeCode": "PARTICLE",
      "typeLabel": "조사",
      "percentage": 35,
      "count": 84
    },
    {
      "typeCode": "TENSE",
      "typeLabel": "시제",
      "percentage": 22,
      "count": 53
    },
    {
      "typeCode": "ENDING",
      "typeLabel": "종결어미",
      "percentage": 13,
      "count": 31
    },
    {
      "typeCode": "HONORIFIC",
      "typeLabel": "높임법",
      "percentage": 11,
      "count": 26
    },
    {
      "typeCode": "WORDCHOICE",
      "typeLabel": "어휘 선택",
      "percentage": 8,
      "count": 19
    },
    {
      "typeCode": "SPELLING",
      "typeLabel": "맞춤법",
      "percentage": 6,
      "count": 14
    },
    {
      "typeCode": "SPACING",
      "typeLabel": "띄어쓰기",
      "percentage": 3,
      "count": 7
    },
    {
      "typeCode": "WORDORDER",
      "typeLabel": "어순",
      "percentage": 2,
      "count": 5
    }
  ],
  "students": [
    {
      "name": "카를로스",
      "l1Code": "es",
      "submissions": 14,
      "topErrorLabel": "조사",
      "progress": 68
    },
    {
      "name": "리웨이",
      "l1Code": "zh",
      "submissions": 18,
      "topErrorLabel": "조사",
      "progress": 74
    },
    {
      "name": "응웬",
      "l1Code": "vi",
      "submissions": 12,
      "topErrorLabel": "시제",
      "progress": 55
    },
    {
      "name": "디안",
      "l1Code": "id",
      "submissions": 10,
      "topErrorLabel": "시제",
      "progress": 48
    },
    {
      "name": "사토",
      "l1Code": "ja",
      "submissions": 16,
      "topErrorLabel": "높임법",
      "progress": 81
    },
    {
      "name": "이리나",
      "l1Code": "ru",
      "submissions": 13,
      "topErrorLabel": "조사",
      "progress": 63
    },
    {
      "name": "제임스",
      "l1Code": "en",
      "submissions": 11,
      "topErrorLabel": "어순",
      "progress": 59
    }
  ]
};

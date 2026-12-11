export interface AccountInfo {
  role: string;
  bank: string;
  number: string;
  holder: string;
}

export interface ParentInfo {
  name: string;
  phone: string;
}

export interface SideInfo {
  name: string;
  englishName: string;
  phone: string;
  father: ParentInfo;
  mother: ParentInfo;
  relation: string;
  accounts: AccountInfo[];
}

export interface WeddingFeatures {
  /** 6월 달력 & D-Day 카운트다운 섹션 노출 여부 */
  calendar: boolean;
  /** 오시는 길 지도 & 내비게이션 앱 연동 섹션 노출 여부 */
  map: boolean;
  /** 연락하기 & 마음 전하실 곳(계좌번호) 섹션 노출 여부 (true여도 값이 비어있으면 자동 숨김) */
  accountAndContact: boolean;
  /** 참석 의사 전달 (RSVP 모달 & 안내 카드) 노출 여부 */
  rsvp: boolean;
  /** 축하 방명록 섹션 노출 여부 */
  guestbook: boolean;
  /** 상단 배경음악 (BGM 온/오프 플레이어) 노출 여부 */
  bgm: boolean;
}

export const WEDDING_DATA = {
  // 0. 기능별 ON / OFF 스위치 (false로 변경 시 해당 섹션/버튼이 즉시 숨겨집니다)
  features: {
    calendar: true,
    map: true,
    accountAndContact: true,
    rsvp: true,
    guestbook: true,
    bgm: true,
  } satisfies WeddingFeatures,

  // 배포 도메인 및 부가 연동 설정 (추후 실제 도메인/카카오 키 입력 가능)
  site: {
    url: "https://wedding-invitation-sticky.qkrxogud1731.workers.dev", // 종이 청첩장 QR(/qr) 및 공유 기본 URL
    kakaoJsKey: "eda56c4a86362c378d0d73375b3c976e", // 카카오 JavaScript 키 입력 시 카카오톡 전용 템플릿 공유 활성화 (미입력 시 시스템 공유/링크 복사)
    bgmSrc: "/audio/bgm.mp3", // public/audio/ 폴더 내 음원 경로 (원하시는 mp3 파일로 교체 가능)
    bgmTitle: "June Serenade",
  },

  // 1. 기본 예식 정보
  date: "2027-06-19T14:00:00+09:00",
  dateDisplay: "2027. 06. 19 SAT PM 2:00",
  dateKorean: "2027년 6월 19일 토요일 오후 2시",

  // 2. 신랑 · 신부 & 혼주 정보 (연락처/계좌는 추후 입력 — 비어있는 항목은 화면에서 자동 숨김)
  groom: {
    name: "박태형",
    englishName: "TAEHYEONG",
    phone: "", // 추후 입력 (예: "010-0000-0000")
    father: { name: "박영규", phone: "" },
    mother: { name: "김향희", phone: "" },
    relation: "아들", // 장남/차남/아들 중 선택
    accounts: [
      // 추후 입력 시 주석 해제
      // { role: "신랑", bank: "은행명", number: "계좌번호", holder: "박태형" },
    ] as AccountInfo[],
  } satisfies SideInfo,

  bride: {
    name: "김다솜",
    englishName: "DASOM",
    phone: "",
    father: { name: "김종섭", phone: "" },
    mother: { name: "임미숙", phone: "" },
    relation: "딸", // 장녀/차녀/딸 중 선택
    accounts: [
      // { role: "신부", bank: "은행명", number: "계좌번호", holder: "김다솜" },
    ] as AccountInfo[],
  } satisfies SideInfo,

  // 3. 예식장 정보
  venue: {
    name: "순천 아모르웨딩컨벤션",
    hall: "1층 엘르홀",
    address: "전라남도 순천시 서면 압곡길 94",
    jibunAddress: "전라남도 순천시 서면 압곡리 607",
    tel: "061-752-1000",
    // 순천 아모르웨딩컨벤션 좌표 (지도 딥링크용)
    lat: 34.982714,
    lng: 127.518206,
    busInfo: "화정·압곡 정류장 하차 (59번, 100번)",
    parkingInfo: "예식장 전용 주차장 이용 가능",
  },

  // 4. 초대 글 (원하시는 문구로 수정 가능)
  greeting: {
    title: "초대합니다",
    body: [
      "저희 두 사람이 드디어",
      "10년간의 긴 연애 생활을 종료합니다.",
      "",
      "이제는 '연인'이라는 이름을 내려놓고",
      "'부부'이자 평생의 단짝으로",
      "새로운 시작을 하려 합니다.",
      "",
      "싱그러운 6월의 어느 날,",
      "10년의 연애에 기분 좋은 마침표를 찍고",
      "더 긴 행복을 시작하는 자리에 함께해 주세요.",
      "",
      "귀한 걸음으로 축복해 주시면",
      "더없이 큰 기쁨으로 간직하겠습니다.",
    ],
  },

  // 5. 주요 배치 사진 경로 (public/images/ 폴더에 최적화 후 배치)
  images: {
    heroSticky: "/images/002-1.webp",      // 메인 Sticky 포스터
    ogThumbnail: "/images/og-image.jpg",   // 카톡 공유용 (800x400 또는 800x800 JPG)
    intro: "/images/010-2.webp",           // 인사말 섹션
    ending: "/images/014-2.webp",          // 하단 엔딩
    ringBearer: "/images/kkakka-tuxedo.jpg", // 화동 까까
    familyRings: "/images/family-rings.jpg", // 세 식구 평생의 약속
    // 갤러리 36장 전체 (파일명 자연 정렬순: 001 -> 015, 특수 이미지 제외)
    gallery: [
      "/images/001-1.webp",
      "/images/001-2.webp",
      "/images/002-1.webp",
      "/images/002-2.webp",
      "/images/003-1.webp",
      "/images/003-2.webp",
      "/images/004-1-1.webp",
      "/images/004-1-2.webp",
      "/images/004-2.webp",
      "/images/005-1.webp",
      "/images/005-2-1.webp",
      "/images/005-2-2.webp",
      "/images/006-1.webp",
      "/images/006-2.webp",
      "/images/007-1.webp",
      "/images/007-2.webp",
      "/images/008-1-1.webp",
      "/images/008-1-2.webp",
      "/images/008-2.webp",
      "/images/009-1-1.webp",
      "/images/009-1-2.webp",
      "/images/009-2.webp",
      "/images/010-1-1.webp",
      "/images/010-1-2.webp",
      "/images/010-2.webp",
      "/images/011-1.webp",
      "/images/011-2.webp",
      "/images/012-1-1.webp",
      "/images/012-1-2.webp",
      "/images/012-2.webp",
      "/images/013-1.webp",
      "/images/013-2.webp",
      "/images/014-1.webp",
      "/images/014-2.webp",
      "/images/015-1.webp",
      "/images/015-2.webp",
    ]
      .filter(
        (src) =>
          !/(hero-cutout|og-image|kkakka-tuxedo|family-rings)/i.test(src)
      )
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
  },
};

export type WeddingData = typeof WEDDING_DATA;

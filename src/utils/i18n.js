import { getLocales } from 'expo-localization';

const translations = {
  ko: {
    appTitle: '티켓팅 시뮬레이터',
    startSimulation: '전체 시뮬레이션 시작',
    practiceMode: '단계별 연습',
    difficulty: '난이도',
    easy: '쉬움',
    normal: '보통',
    hard: '어려움',
    home: '홈',
    back: '뒤로',
    next: '다음',
    confirm: '확인',
    cancel: '취소',
    retry: '다시하기',
    goHome: '홈으로',
    close: '닫',

    // Event Detail
    eventDetail: '공연 상세',
    ticketOpen: '예매하기',
    ticketOpenCountdown: '티켓오픈까지',
    venue: '장소',
    period: '기간',
    runTime: '공연시간',
    ageLimit: '관람등급',
    price: '가격',

    // Date Selection
    dateSelection: '날짜/회차 선택',
    selectDate: '관람일을 선택하세요',
    selectTime: '회차를 선택하세요',
    selectSeatBtn: '좌석선택',
    selectDateAndTime: '날짜와 회차를 모두 선택해주세요',

    // Queue
    queue: '대기열',
    queuePosition: '현재 대기 순번',
    queueWait: '예상 대기 시간',
    queueMinutes: '약 {min}분',
    queueReady: '내 차례입니다!',

    // Captcha
    captcha: '안심예매',
    captchaInstruction: '아래 보안문자를 입력해주세요',
    captchaPlaceholder: '보안문자 입력',
    captchaError: '보안문자가 일치하지 않습니다. 다시 입력해주세요.',
    captchaRefresh: '새로고침',

    // Area Selection
    areaSelection: '구역 선택',
    selectArea: '구역을 선택해주세요',
    soldOut: '매진',
    remaining: '{n}석',
    stage: 'STAGE',
    floor1: '1층',
    floor2: '2층',

    // Seat Selection
    seatSelection: '좌석 선택',
    seatTimeLimit: '좌석 선택 제한시간',
    selectSeatComplete: '좌석선택완료',
    otherArea: '다른구역',
    seatAvailable: '선택가능',
    seatSelected: '선택됨',
    seatSold: '선택불가',
    selectedSeats: '선택한 좌석',
    seatCountLabel: '{n}/{max}석',
    maxSeatWarning: '최대 {max}석까지 선택 가능합니다',
    seatAlreadySold: '이미 선택된 좌석입니다',

    // Payment
    payment: '결제',
    paymentTimeLimit: '결제 제한시간',
    orderSummary: '주문 내역',
    deliveryMethod: '수령 방법',
    paymentMethod: '결제 수단',
    totalPrice: '총 결제금액',
    pay: '결제하기',
    selectDeliveryAndPayment: '수령 방법과 결제 수단을 선택해주세요',

    // Complete
    complete: '예매 완료',
    bookingComplete: '예매가 완료되었습니다!',
    bookingNumber: '예매번호',
    totalTime: '총 소요시간',
    stepTimes: '단계별 소요시간',

    // Timer
    timeExpired: '시간이 초과되었습니다',
    timeExpiredMessage: '제한 시간이 초과되어 예매가 취소되었습니다.',
    restartFromBeginning: '처음부터 다시',

    // Practice
    practiceEventDetail: '예매 버튼 클릭',
    practiceCaptcha: '보안문자 입력',
    practiceAreaSelection: '구역 선택',
    practiceSeatSelection: '좌석 선택',
    practiceComplete: '연습 완료!',
    practiceTime: '소요시간',

    // Bot check
    botCheckTitle: '자동 입력 방지',
    botCheckInstruction: '슬라이드를 끝까지 밀어주세요',
    botCheckComplete: '인증 완료',

    // Step names for stats
    stepEventDetail: '예매하기 클릭',
    stepDateSelection: '날짜/회차 선택',
    stepQueue: '대기열',
    stepCaptcha: '보안문자',
    stepAreaSelection: '구역 선택',
    stepSeatSelection: '좌석 선택',
    stepPayment: '결제',
  },
  en: {
    appTitle: 'Ticketing Simulator',
    startSimulation: 'Start Full Simulation',
    practiceMode: 'Practice by Step',
    difficulty: 'Difficulty',
    easy: 'Easy',
    normal: 'Normal',
    hard: 'Hard',
  },
};

export function getDeviceLocale() {
  const locales = getLocales();
  return locales[0]?.languageCode ?? 'ko';
}

export function t(key, params) {
  const locale = getDeviceLocale();
  let text = translations[locale]?.[key] ?? translations.ko[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, v);
    });
  }
  return text;
}

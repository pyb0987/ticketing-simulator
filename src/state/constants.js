// Theme colors (Interpark-inspired purple theme)
export const THEME = {
  bg: '#F5F5F8',
  surface: '#FFFFFF',
  surfaceLight: '#F0EEFF',
  primary: '#6B3FA0',
  primaryDark: '#5A2D91',
  primaryLight: '#8B6BBF',
  accent: '#E91E8C',
  text: '#1A1A1A',
  textSecondary: '#888888',
  textLight: '#AAAAAA',
  border: '#E0E0E0',
  borderLight: '#F0F0F0',
  shadow: '#000000',
  danger: '#E53935',
  success: '#4CAF50',
  warning: '#FF9800',
  disabled: '#CCCCCC',
  disabledBg: '#E8E8E8',
};

// Layout constants
export const LAYOUT = {
  maxContentWidth: 1100,
  popupWidth: 820,
  popupHeight: 640,
  sidebarWidth: 260,
  horizontalPadding: 24,
  borderRadius: 8,
  borderRadiusSm: 4,
  headerHeight: 48,
  navHeight: 44,
};

// Flow steps in order
export const FLOW_STEPS = [
  'EventDetail',
  'Queue',
  'Captcha',
  'AreaSelection',
  'SeatSelection',
  'Payment',
  'Complete',
];

// Steps available for practice
export const PRACTICE_STEPS = [
  { route: 'EventDetail', labelKey: 'practiceEventDetail' },
  { route: 'Captcha', labelKey: 'practiceCaptcha' },
  { route: 'AreaSelection', labelKey: 'practiceAreaSelection' },
  { route: 'SeatSelection', labelKey: 'practiceSeatSelection' },
];

// Difficulty presets
// 핵심: 좌석은 모든 난이도에서 거의 없음. 차이는 풀리는 빈도/충돌률.
// seatRatio: 구역 진입 시 초기 잔여석 비율 (매우 낮음)
// releaseInterval: 구역맵에서 새 좌석이 풀리는 간격(ms)
// releaseCount: 한번에 풀리는 구역 수
// seatConflictRate: "좌석선택완료" 시 이미 선점된 확률
export const DIFFICULTY = {
  easy: {
    label: '쉬움',
    seatRatio: 0.04,
    seatTimeLimit: 600,
    paymentTimeLimit: 420,
    queueLength: 1000,
    openCountdown: 5,
    soldOutAreaRatio: 0.6,
    seatConflictRate: 0.2,
    releaseInterval: 6000,
    releaseCount: 3,
    releaseSeatCount: 4,
  },
  normal: {
    label: '보통',
    seatRatio: 0.02,
    seatTimeLimit: 480,
    paymentTimeLimit: 420,
    queueLength: 5000,
    openCountdown: 7,
    soldOutAreaRatio: 0.75,
    seatConflictRate: 0.5,
    releaseInterval: 10000,
    releaseCount: 2,
    releaseSeatCount: 2,
  },
  hard: {
    label: '어려움',
    seatRatio: 0.01,
    seatTimeLimit: 300,
    paymentTimeLimit: 300,
    queueLength: 15000,
    openCountdown: 10,
    soldOutAreaRatio: 0.85,
    seatConflictRate: 0.8,
    releaseInterval: 18000,
    releaseCount: 1,
    releaseSeatCount: 1,
  },
};

// Seat grades with colors
export const SEAT_GRADES = {
  VIP: { color: '#E91E8C', label: 'VIP석', price: 176000 },
  R: { color: '#6B3FA0', label: 'R석', price: 154000 },
  S: { color: '#2196F3', label: 'S석', price: 132000 },
  A: { color: '#4CAF50', label: 'A석', price: 99000 },
};

// Seat status colors
export const SEAT_STATUS = {
  available: '#9C7BC9',
  selected: '#2196F3',
  sold: '#D0D0D0',
  empty: 'transparent',
};

// Max seats per booking
export const MAX_SEATS = 4;

// Area layout for venue map
export const VENUE_AREAS = {
  '1F': [
    { id: 'A-1F', name: '1층 A구역', grade: 'VIP', rows: 10, cols: 20, position: { x: 0.3, y: 0.35, w: 0.4, h: 0.15 } },
    { id: 'B-1F', name: '1층 B구역', grade: 'R', rows: 12, cols: 15, position: { x: 0.05, y: 0.35, w: 0.22, h: 0.15 } },
    { id: 'C-1F', name: '1층 C구역', grade: 'R', rows: 12, cols: 15, position: { x: 0.73, y: 0.35, w: 0.22, h: 0.15 } },
    { id: 'D-1F', name: '1층 D구역', grade: 'S', rows: 15, cols: 20, position: { x: 0.3, y: 0.53, w: 0.4, h: 0.15 } },
    { id: 'E-1F', name: '1층 E구역', grade: 'S', rows: 12, cols: 15, position: { x: 0.05, y: 0.53, w: 0.22, h: 0.15 } },
    { id: 'F-1F', name: '1층 F구역', grade: 'S', rows: 12, cols: 15, position: { x: 0.73, y: 0.53, w: 0.22, h: 0.15 } },
  ],
  '2F': [
    { id: 'G-2F', name: '2층 G구역', grade: 'S', rows: 10, cols: 20, position: { x: 0.3, y: 0.72, w: 0.4, h: 0.12 } },
    { id: 'H-2F', name: '2층 H구역', grade: 'A', rows: 10, cols: 15, position: { x: 0.05, y: 0.72, w: 0.22, h: 0.12 } },
    { id: 'I-2F', name: '2층 I구역', grade: 'A', rows: 10, cols: 15, position: { x: 0.73, y: 0.72, w: 0.22, h: 0.12 } },
    { id: 'J-2F', name: '2층 J구역', grade: 'A', rows: 10, cols: 20, position: { x: 0.3, y: 0.86, w: 0.4, h: 0.12 } },
    { id: 'K-2F', name: '2층 K구역', grade: 'A', rows: 8, cols: 15, position: { x: 0.05, y: 0.86, w: 0.22, h: 0.12 } },
    { id: 'L-2F', name: '2층 L구역', grade: 'A', rows: 8, cols: 15, position: { x: 0.73, y: 0.86, w: 0.22, h: 0.12 } },
  ],
};

// All areas flat
export const ALL_AREAS = [...VENUE_AREAS['1F'], ...VENUE_AREAS['2F']];

// Timer types
export const TIMER_TYPES = {
  OPEN_COUNTDOWN: 'openCountdown',
  SEAT_SELECTION: 'seatSelection',
  PAYMENT: 'payment',
};

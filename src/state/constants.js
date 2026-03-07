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
  { route: 'SeatDrill', labelKey: 'practiceSeatDrill' },
];

// Difficulty presets
// 핵심: 구역 진입 시 좌석 0개. 좌석은 오직 release wave로만 풀림.
// releaseInterval: 좌석이 풀리는 간격(ms) — 구역맵 + 좌석그리드 공용
// releaseCount: 한번에 풀리는 구역 수 (구역맵용)
// releaseSeatCount: 구역당 풀리는 좌석 수 (10~20)
// seatDisappearInterval: 다른 사람이 좌석을 픽해가는 기준 간격(ms) — ±30% 랜덤
// seatDisappearCount: 기준 사라지는 좌석 수 — ±50% 랜덤
export const DIFFICULTY = {
  easy: {
    labelKey: 'easy',
    seatTimeLimit: 600,
    paymentTimeLimit: 420,
    queueLength: 1000,
    openCountdown: 5,
    releaseInterval: 6000,
    releaseSeatCount: 20,
    seatDisappearInterval: 3000,
    seatDisappearPercent: 30,
  },
  normal: {
    labelKey: 'normal',
    seatTimeLimit: 480,
    paymentTimeLimit: 420,
    queueLength: 5000,
    openCountdown: 7,
    releaseInterval: 10000,
    releaseSeatCount: 20,
    seatDisappearInterval: 2000,
    seatDisappearPercent: 40,
  },
  hard: {
    labelKey: 'hard',
    seatTimeLimit: 300,
    paymentTimeLimit: 300,
    queueLength: 15000,
    openCountdown: 10,
    releaseInterval: 18000,
    releaseSeatCount: 20,
    seatDisappearInterval: 1500,
    seatDisappearPercent: 50,
  },
};

// Seat grades with colors
export const SEAT_GRADES = {
  VIP: { color: '#E91E8C', labelKey: 'gradeVIP', price: 176000 },
  R: { color: '#6B3FA0', labelKey: 'gradeR', price: 154000 },
  S: { color: '#2196F3', labelKey: 'gradeS', price: 132000 },
  A: { color: '#4CAF50', labelKey: 'gradeA', price: 99000 },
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
    { id: 'A-1F', nameKey: 'areaName1FA', grade: 'VIP', rows: 10, cols: 20, position: { x: 0.3, y: 0.35, w: 0.4, h: 0.15 } },
    { id: 'B-1F', nameKey: 'areaName1FB', grade: 'R', rows: 12, cols: 15, position: { x: 0.05, y: 0.35, w: 0.22, h: 0.15 } },
    { id: 'C-1F', nameKey: 'areaName1FC', grade: 'R', rows: 12, cols: 15, position: { x: 0.73, y: 0.35, w: 0.22, h: 0.15 } },
    { id: 'D-1F', nameKey: 'areaName1FD', grade: 'S', rows: 15, cols: 20, position: { x: 0.3, y: 0.53, w: 0.4, h: 0.15 } },
    { id: 'E-1F', nameKey: 'areaName1FE', grade: 'S', rows: 12, cols: 15, position: { x: 0.05, y: 0.53, w: 0.22, h: 0.15 } },
    { id: 'F-1F', nameKey: 'areaName1FF', grade: 'S', rows: 12, cols: 15, position: { x: 0.73, y: 0.53, w: 0.22, h: 0.15 } },
  ],
  '2F': [
    { id: 'G-2F', nameKey: 'areaName2FG', grade: 'S', rows: 10, cols: 20, position: { x: 0.3, y: 0.72, w: 0.4, h: 0.12 } },
    { id: 'H-2F', nameKey: 'areaName2FH', grade: 'A', rows: 10, cols: 15, position: { x: 0.05, y: 0.72, w: 0.22, h: 0.12 } },
    { id: 'I-2F', nameKey: 'areaName2FI', grade: 'A', rows: 10, cols: 15, position: { x: 0.73, y: 0.72, w: 0.22, h: 0.12 } },
    { id: 'J-2F', nameKey: 'areaName2FJ', grade: 'A', rows: 10, cols: 20, position: { x: 0.3, y: 0.86, w: 0.4, h: 0.12 } },
    { id: 'K-2F', nameKey: 'areaName2FK', grade: 'A', rows: 8, cols: 15, position: { x: 0.05, y: 0.86, w: 0.22, h: 0.12 } },
    { id: 'L-2F', nameKey: 'areaName2FL', grade: 'A', rows: 8, cols: 15, position: { x: 0.73, y: 0.86, w: 0.22, h: 0.12 } },
  ],
};

// All areas flat
export const ALL_AREAS = [...VENUE_AREAS['1F'], ...VENUE_AREAS['2F']];

// Mobile layout constants
export const MOBILE_LAYOUT = {
  headerHeight: 52,
  bottomTabHeight: 56,
  bottomSheetMaxHeight: 400,
  touchTarget: 44,
};

// Timer types
export const TIMER_TYPES = {
  OPEN_COUNTDOWN: 'openCountdown',
  SEAT_SELECTION: 'seatSelection',
  PAYMENT: 'payment',
};

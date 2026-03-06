// Mock event data
export const MOCK_EVENT = {
  id: 'evt-001',
  title: '2026 DREAM CONCERT',
  artist: 'Various Artists',
  venue: '잠실종합운동장 올림픽주경기장',
  dateRange: '2026.04.15 ~ 2026.04.16',
  runTime: '약 180분',
  ageLimit: '만 7세 이상',
  posterColor: '#1a0533',
};

// Available dates for calendar
export const AVAILABLE_DATES = [
  '2026-04-15',
  '2026-04-16',
];

// Show times
export const SHOW_TIMES = [
  { id: 1, label: '1회 14:00', time: '14:00' },
  { id: 2, label: '2회 19:00', time: '19:00' },
];

// Delivery methods
export const DELIVERY_METHODS = [
  { id: 'mobile', label: '모바일티켓' },
  { id: 'onsite', label: '현장수령' },
];

// Payment methods
export const PAYMENT_METHODS = [
  { id: 'bank', label: '무통장입금', desc: '가장 빠른 결제' },
  { id: 'card', label: '신용카드', desc: '' },
  { id: 'kakao', label: '카카오페이', desc: '' },
  { id: 'naver', label: '네이버페이', desc: '' },
];

// Generate random booking number
export function generateBookingNumber() {
  const prefix = 'T';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
}

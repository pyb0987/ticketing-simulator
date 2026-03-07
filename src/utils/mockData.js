// Mock event data
export const MOCK_EVENT = {
  id: 'evt-001',
  title: '2026 DREAM CONCERT',
  artist: 'Various Artists',
  venueKey: 'venueName',
  dateRange: '2026.04.15 ~ 2026.04.16',
  runTimeKey: 'runTimeValue',
  ageLimitKey: 'ageLimitValue',
  posterColor: '#1a0533',
};

// Available dates for calendar
export const AVAILABLE_DATES = [
  '2026-04-15',
  '2026-04-16',
];

// Show times
export const SHOW_TIMES = [
  { id: 1, labelKey: 'showTime1', time: '14:00' },
  { id: 2, labelKey: 'showTime2', time: '19:00' },
];

// Delivery methods
export const DELIVERY_METHODS = [
  { id: 'mobile', labelKey: 'mobileTicket' },
  { id: 'onsite', labelKey: 'onsitePickup' },
];

// Payment methods
export const PAYMENT_METHODS = [
  { id: 'bank', labelKey: 'bankTransfer', descKey: 'bankTransferDesc' },
  { id: 'card', labelKey: 'creditCard', descKey: '' },
  { id: 'kakao', labelKey: 'kakaoPay', descKey: '' },
  { id: 'naver', labelKey: 'naverPay', descKey: '' },
];

// Generate random booking number
export function generateBookingNumber() {
  const prefix = 'T';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
}

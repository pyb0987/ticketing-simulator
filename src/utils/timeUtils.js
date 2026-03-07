import { t } from './i18n';

/**
 * Format seconds to MM:SS string.
 * @param {number} seconds
 * @returns {string}
 */
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format milliseconds to human-readable string.
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return t('seconds', { n: seconds });
  const mins = Math.floor(seconds / 60);
  const remainingSecs = seconds % 60;
  return t('minutes', { m: mins, s: remainingSecs });
}

/**
 * Format a number with commas.
 * @param {number} num
 * @returns {string}
 */
export function formatNumber(num) {
  return num.toLocaleString();
}

/**
 * Format price with locale-appropriate currency.
 * @param {number} price
 * @returns {string}
 */
export function formatPrice(price) {
  return t('priceFormat', { price: formatNumber(price) });
}

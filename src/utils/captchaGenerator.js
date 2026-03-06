const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

/**
 * Generate a random captcha string.
 * @param {number} length - Number of characters (default 6)
 * @returns {string}
 */
export function generateCaptchaText(length = 6) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return result;
}

/**
 * Validate captcha input (case-insensitive).
 * @param {string} input - User input
 * @param {string} answer - Correct answer
 * @returns {boolean}
 */
export function validateCaptcha(input, answer) {
  return input.trim().toLowerCase() === answer.toLowerCase();
}

/**
 * Generate distortion params for visual rendering.
 * @returns {object} { rotation, skewX, noiseLines, fontSize, colors }
 */
export function generateCaptchaStyle() {
  return {
    rotation: (Math.random() - 0.5) * 10,
    skewX: (Math.random() - 0.5) * 15,
    noiseLines: Math.floor(Math.random() * 3) + 4,
    fontSize: 28 + Math.floor(Math.random() * 8),
    bgColor: `hsl(${Math.floor(Math.random() * 40) + 200}, 15%, 90%)`,
    textColor: `hsl(${Math.floor(Math.random() * 60)}, 70%, 30%)`,
  };
}

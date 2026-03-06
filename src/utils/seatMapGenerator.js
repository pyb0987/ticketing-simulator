import { SEAT_STATUS } from '../state/constants';

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Generate a seat map for a given area based on difficulty.
 * @param {object} area - Area config { rows, cols }
 * @param {number} availableRatio - Ratio of available seats (0-1)
 * @returns {object} { seats, rows, cols }
 *   seats: { 'A-1': 'available'|'sold', ... }
 */
export function generateSeatMap(area, availableRatio) {
  const { rows, cols } = area;
  const seats = {};

  // Create all seats first
  const allKeys = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const rowLabel = ROW_LABELS[r] || `R${r + 1}`;
      const key = `${rowLabel}-${c}`;
      allKeys.push(key);
    }
  }

  // Add some empty seats (aisle gaps) - roughly 5% random gaps
  const emptySet = new Set();
  const emptyCount = Math.floor(allKeys.length * 0.05);
  while (emptySet.size < emptyCount) {
    emptySet.add(allKeys[Math.floor(Math.random() * allKeys.length)]);
  }

  // Determine which seats are available vs sold
  const validKeys = allKeys.filter((k) => !emptySet.has(k));
  const availableCount = Math.floor(validKeys.length * availableRatio);

  // Shuffle and pick available seats
  const shuffled = [...validKeys].sort(() => Math.random() - 0.5);
  const availableSet = new Set(shuffled.slice(0, availableCount));

  for (const key of allKeys) {
    if (emptySet.has(key)) {
      seats[key] = SEAT_STATUS.empty;
    } else if (availableSet.has(key)) {
      seats[key] = 'available';
    } else {
      seats[key] = 'sold';
    }
  }

  return { seats, rows, cols };
}

/**
 * Count available seats in a seat map.
 */
export function countAvailableSeats(seats) {
  return Object.values(seats).filter((s) => s === 'available').length;
}

/**
 * Generate remaining seat counts for each area based on difficulty.
 */
export function generateAreaRemaining(areas, availableRatio, soldOutRatio) {
  const shuffled = [...areas].sort(() => Math.random() - 0.5);
  const soldOutCount = Math.floor(areas.length * soldOutRatio);

  return areas.map((area) => {
    const isSoldOut = shuffled.indexOf(area) < soldOutCount;
    if (isSoldOut) {
      return { ...area, remaining: 0, soldOut: true };
    }
    const totalSeats = area.rows * area.cols;
    const remaining = Math.max(1, Math.floor(totalSeats * availableRatio));
    return { ...area, remaining, soldOut: false };
  });
}

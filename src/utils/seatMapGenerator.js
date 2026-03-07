import { SEAT_STATUS } from '../state/constants';

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Generate a seat map for a given area.
 * All seats start as 'sold' — available seats come only from release waves.
 * @param {object} area - Area config { rows, cols }
 * @returns {object} { seats, rows, cols }
 */
export function generateSeatMap(area) {
  const { rows, cols } = area;
  const seats = {};

  const allKeys = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const rowLabel = ROW_LABELS[r] || `R${r + 1}`;
      const key = `${rowLabel}-${c}`;
      allKeys.push(key);
    }
  }

  // ~5% aisle gaps
  const emptySet = new Set();
  const emptyCount = Math.floor(allKeys.length * 0.05);
  while (emptySet.size < emptyCount) {
    emptySet.add(allKeys[Math.floor(Math.random() * allKeys.length)]);
  }

  for (const key of allKeys) {
    seats[key] = emptySet.has(key) ? SEAT_STATUS.empty : 'sold';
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
 * Generate seat maps for ALL areas at once.
 * All seats start as 'sold'. 1-3 random areas get 3-8 initial available seats.
 */
export function generateAllSeatMaps(areas) {
  const allMaps = {};
  for (const area of areas) {
    allMaps[area.id] = generateSeatMap(area);
  }

  // Give 1-3 random areas some initial available seats
  const initialCount = 1 + Math.floor(Math.random() * 3);
  const shuffledIds = areas.map((a) => a.id).sort(() => Math.random() - 0.5);
  const initialAreaIds = shuffledIds.slice(0, initialCount);

  for (const areaId of initialAreaIds) {
    const map = allMaps[areaId];
    const soldKeys = Object.entries(map.seats)
      .filter(([_, s]) => s === 'sold')
      .map(([key]) => key);
    const releaseCount = Math.min(1 + Math.floor(Math.random() * 3), soldKeys.length); // 1-3 seats
    const shuffled = [...soldKeys].sort(() => Math.random() - 0.5);
    const newSeats = { ...map.seats };
    for (let i = 0; i < releaseCount; i++) {
      newSeats[shuffled[i]] = 'available';
    }
    allMaps[areaId] = { ...map, seats: newSeats };
  }

  return allMaps;
}

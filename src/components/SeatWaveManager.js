import { useEffect, useRef } from 'react';
import { useApp } from '../state/AppContext';
import { DIFFICULTY } from '../state/constants';

/**
 * Global seat wave manager — runs release and disappear timers
 * across ALL areas from AreaSelection onwards.
 * Renders nothing; just manages side effects.
 */
export default function SeatWaveManager() {
  const { difficulty, allSeatMaps, booking, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const allSeatMapsRef = useRef(allSeatMaps);
  const currentAreaRef = useRef(booking.selectedArea?.id || null);
  const releaseRef = useRef(null);
  const disappearRef = useRef(null);

  useEffect(() => {
    allSeatMapsRef.current = allSeatMaps;
  }, [allSeatMaps]);

  useEffect(() => {
    currentAreaRef.current = booking.selectedArea?.id || null;
  }, [booking.selectedArea]);

  const hasData = Object.keys(allSeatMaps).length > 0;

  // Global RELEASE: sold -> available across random areas
  useEffect(() => {
    if (!hasData) return;

    releaseRef.current = setInterval(() => {
      const maps = allSeatMapsRef.current;

      // Collect all sold seats across all areas
      const soldSeats = [];
      for (const [areaId, map] of Object.entries(maps)) {
        for (const [seatId, status] of Object.entries(map.seats)) {
          if (status === 'sold') {
            soldSeats.push({ areaId, seatId });
          }
        }
      }

      if (soldSeats.length === 0) return;

      const shuffled = [...soldSeats].sort(() => Math.random() - 0.5);
      const count = Math.min(preset.releaseSeatCount, shuffled.length);
      const updates = shuffled.slice(0, count).map((s) => ({
        ...s,
        status: 'available',
      }));

      dispatch({ type: 'BATCH_UPDATE_SEATS', payload: updates });
    }, preset.releaseInterval);

    return () => clearInterval(releaseRef.current);
  }, [hasData, difficulty]);

  // Global DISAPPEAR: available -> sold for non-current areas
  // (current area's disappear is handled by SeatSelectionScreen's shadow state)
  useEffect(() => {
    if (!hasData) return;

    const scheduleDisappear = () => {
      const jitter = 0.8 + Math.random() * 0.4; // +-20%
      const interval = Math.round(preset.seatDisappearInterval * jitter);

      disappearRef.current = setTimeout(() => {
        const maps = allSeatMapsRef.current;
        const currentAreaId = currentAreaRef.current;

        // Collect available seats from non-current areas
        const availableSeats = [];
        for (const [areaId, map] of Object.entries(maps)) {
          if (areaId === currentAreaId) continue;
          for (const [seatId, status] of Object.entries(map.seats)) {
            if (status === 'available') {
              availableSeats.push({ areaId, seatId });
            }
          }
        }

        if (availableSeats.length > 0) {
          const shuffled = [...availableSeats].sort(() => Math.random() - 0.5);
          const percentJitter = 0.8 + Math.random() * 0.4; // +-20%
          const effectivePercent = preset.seatDisappearPercent * percentJitter;
          const disappearCount = Math.floor(availableSeats.length * effectivePercent / 100);
          const actual = Math.min(Math.max(1, disappearCount), shuffled.length);
          const updates = shuffled.slice(0, actual).map((s) => ({
            ...s,
            status: 'sold',
          }));

          dispatch({ type: 'BATCH_UPDATE_SEATS', payload: updates });
        }

        scheduleDisappear();
      }, interval);
    };

    scheduleDisappear();
    return () => clearTimeout(disappearRef.current);
  }, [hasData, difficulty]);

  return null;
}

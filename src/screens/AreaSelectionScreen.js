import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { selectArea, startStep, startTimer, incrementAreaVisits } from '../state/actions';
import { THEME, LAYOUT, ALL_AREAS, DIFFICULTY, SEAT_GRADES, TIMER_TYPES } from '../state/constants';
import { generateAreaRemaining } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import CountdownTimer from '../components/CountdownTimer';
import AreaMap from '../components/AreaMap';
import BotCheckSlider from '../components/BotCheckSlider';

export default function AreaSelectionScreen({ navigate }) {
  const { difficulty, timer, timing, botCheck, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];

  const [areasWithRemaining, setAreasWithRemaining] = useState(() =>
    generateAreaRemaining(ALL_AREAS, preset.seatRatio, preset.soldOutAreaRatio)
  );
  const releaseRef = useRef(null);

  // Start seat selection timer
  useEffect(() => {
    if (!timer.isRunning || timer.type !== TIMER_TYPES.SEAT_SELECTION) {
      dispatch(startTimer(TIMER_TYPES.SEAT_SELECTION, preset.seatTimeLimit));
    }
  }, []);

  // Wave-based seat releases: periodically release small batches of seats
  // to random areas. Most areas stay empty; occasionally some get seats.
  useEffect(() => {
    releaseRef.current = setInterval(() => {
      setAreasWithRemaining((prev) => {
        // Pick random areas to receive released seats
        const shuffled = [...prev].sort(() => Math.random() - 0.5);
        const areasToRelease = shuffled.slice(0, preset.releaseCount);
        const releaseIds = new Set(areasToRelease.map((a) => a.id));

        return prev.map((area) => {
          if (!releaseIds.has(area.id)) return area;
          const totalSeats = area.rows * area.cols;
          const newRemaining = Math.min(
            totalSeats,
            area.remaining + preset.releaseSeatCount
          );
          return {
            ...area,
            remaining: newRemaining,
            soldOut: newRemaining === 0,
          };
        });
      });
    }, preset.releaseInterval);

    return () => clearInterval(releaseRef.current);
  }, [difficulty]);

  // Timer tick
  useEffect(() => {
    if (!timer.isRunning) return;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK_TIMER' });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  useEffect(() => {
    if (timer.isRunning && timer.remaining <= 0) {
      dispatch({ type: 'STOP_TIMER' });
      navigate('TimeExpired');
    }
  }, [timer.remaining]);

  const handleSelectArea = (area) => {
    clearInterval(releaseRef.current);
    dispatch(selectArea(area));
    dispatch(incrementAreaVisits());
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'AreaSelection', ms: now - timing.stepStartedAt },
      });
    }
    dispatch(startStep('SeatSelection'));
    navigate('SeatSelection');
  };

  const handleBotCheckComplete = () => {
    dispatch({ type: 'SET_BOT_CHECK_VISIBLE', payload: false });
  };

  if (botCheck.visible) {
    return <BotCheckSlider onComplete={handleBotCheckComplete} />;
  }

  const grades = Object.entries(SEAT_GRADES);
  const totalRemaining = areasWithRemaining.reduce((sum, a) => sum + a.remaining, 0);

  return (
    <View style={styles.container}>
      {/* Top bar with timer */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.topTitle}>{t('selectArea')}</Text>
          <Text style={styles.totalRemaining}>전체 잔여 {totalRemaining}석</Text>
        </View>
        <CountdownTimer remaining={timer.remaining} style={styles.timer} />
      </View>

      <View style={styles.body}>
        {/* Area map (main) */}
        <View style={styles.mapArea}>
          <AreaMap areas={areasWithRemaining} onSelectArea={handleSelectArea} />
        </View>

        {/* Right sidebar: legend */}
        <View style={styles.sidebar}>
          <Text style={styles.legendTitle}>좌석등급 안내</Text>
          {grades.map(([key, grade]) => (
            <View key={key} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: grade.color }]} />
              <Text style={styles.legendLabel}>{grade.label}</Text>
              <Text style={styles.legendPrice}>{grade.price.toLocaleString()}원</Text>
            </View>
          ))}
          <View style={styles.legendDivider} />
          <Text style={styles.legendHint}>빈 구역을 클릭하여 좌석을 선택하세요</Text>
          <Text style={styles.legendHint}>회색 구역은 매진입니다</Text>
          <Text style={[styles.legendHint, { color: THEME.primary, marginTop: 8 }]}>
            좌석이 간헐적으로 풀리고 있습니다.
          </Text>
          <Text style={[styles.legendHint, { color: THEME.primary }]}>
            여러 구역을 확인해보세요!
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
    backgroundColor: THEME.surface,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  topTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  totalRemaining: {
    fontSize: 12,
    color: THEME.danger,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  timer: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  mapArea: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidebar: {
    width: LAYOUT.sidebarWidth,
    backgroundColor: THEME.surface,
    borderLeftWidth: 1,
    borderLeftColor: THEME.borderLight,
    padding: 20,
  },
  legendTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 14,
    fontFamily: 'NotoSansKR_700Bold',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendLabel: {
    fontSize: 12,
    color: THEME.text,
    flex: 1,
    fontFamily: 'NotoSansKR_400Regular',
  },
  legendPrice: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  legendDivider: {
    height: 1,
    backgroundColor: THEME.borderLight,
    marginVertical: 14,
  },
  legendHint: {
    fontSize: 11,
    color: THEME.textSecondary,
    lineHeight: 18,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

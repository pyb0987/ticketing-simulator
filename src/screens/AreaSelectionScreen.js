import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { selectArea, startStep, startTimer, incrementAreaVisits, initAllSeatMaps } from '../state/actions';
import { THEME, LAYOUT, ALL_AREAS, DIFFICULTY, SEAT_GRADES, TIMER_TYPES } from '../state/constants';
import { generateAllSeatMaps } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import CountdownTimer from '../components/CountdownTimer';
import AreaMap from '../components/AreaMap';
import BotCheckSlider from '../components/BotCheckSlider';
import { useIsMobile } from '../utils/responsive';

export default function AreaSelectionScreen({ navigate }) {
  const isMobile = useIsMobile();
  const { difficulty, timer, timing, botCheck, allSeatMaps, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];

  // Init all seat maps on first entry
  useEffect(() => {
    if (Object.keys(allSeatMaps).length === 0) {
      const maps = generateAllSeatMaps(ALL_AREAS);
      dispatch(initAllSeatMaps(maps));
    }
  }, []);

  // Snapshot of remaining counts (does NOT update in real-time)
  const [areasWithRemaining] = useState(() => {
    return ALL_AREAS.map((area) => {
      const map = allSeatMaps[area.id];
      if (!map) return { ...area, remaining: 0, soldOut: true };
      const remaining = Object.values(map.seats).filter((s) => s === 'available').length;
      return { ...area, remaining, soldOut: remaining === 0 };
    });
  });

  // Start seat selection timer
  useEffect(() => {
    if (!timer.isRunning || timer.type !== TIMER_TYPES.SEAT_SELECTION) {
      dispatch(startTimer(TIMER_TYPES.SEAT_SELECTION, preset.seatTimeLimit));
    }
  }, []);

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
          <Text style={styles.totalRemaining}>{t('totalRemainingSeats', { n: totalRemaining })}</Text>
        </View>
        <CountdownTimer remaining={timer.remaining} style={styles.timer} />
      </View>

      <ScrollView style={styles.scrollBody} contentContainerStyle={[styles.body, isMobile && styles.bodyMobile]}>
        {/* Area map (main) */}
        <View style={[styles.mapArea, isMobile && styles.mapAreaMobile]}>
          <AreaMap areas={areasWithRemaining} onSelectArea={handleSelectArea} />
        </View>

        {/* Right sidebar: legend */}
        <View style={[styles.sidebar, isMobile && styles.sidebarMobile]}>
          <Text style={styles.legendTitle}>{t('seatGradeGuide')}</Text>
          {grades.map(([key, grade]) => (
            <View key={key} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: grade.color }]} />
              <Text style={styles.legendLabel}>{t(grade.labelKey)}</Text>
              <Text style={styles.legendPrice}>{grade.price.toLocaleString()}{t('currency')}</Text>
            </View>
          ))}
          <View style={styles.legendDivider} />
          <Text style={styles.legendHint}>{t('clickEmptyArea')}</Text>
          <Text style={styles.legendHint}>{t('grayAreaSoldOut')}</Text>
          <Text style={[styles.legendHint, { color: THEME.primary, marginTop: 8 }]}>
            {t('seatsReleasingHint')}
          </Text>
          <Text style={[styles.legendHint, { color: THEME.primary }]}>
            {t('checkMultipleAreas')}
          </Text>
        </View>
      </ScrollView>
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
  scrollBody: {
    flex: 1,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  bodyMobile: {
    flexDirection: 'column',
  },
  mapArea: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapAreaMobile: {
    minHeight: 300,
  },
  sidebar: {
    width: LAYOUT.sidebarWidth,
    backgroundColor: THEME.surface,
    borderLeftWidth: 1,
    borderLeftColor: THEME.borderLight,
    padding: 20,
  },
  sidebarMobile: {
    width: '100%',
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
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

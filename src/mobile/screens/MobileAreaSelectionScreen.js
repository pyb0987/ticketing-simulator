import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { selectArea, startStep, startTimer, incrementAreaVisits, initAllSeatMaps } from '../../state/actions';
import { THEME, ALL_AREAS, DIFFICULTY, SEAT_GRADES, TIMER_TYPES } from '../../state/constants';
import { generateAllSeatMaps } from '../../utils/seatMapGenerator';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import MobileStepProgress from '../components/MobileStepProgress';
import CountdownTimer from '../../components/CountdownTimer';
import AreaMap from '../../components/AreaMap';
import BotCheckSlider from '../../components/BotCheckSlider';
import BottomSheet from '../components/BottomSheet';
import SeatLegend from '../../components/SeatLegend';

export default function MobileAreaSelectionScreen() {
  const { difficulty, timer, timing, botCheck, allSeatMaps, dispatch } = useApp();
  const nav = useNavigation();
  const preset = DIFFICULTY[difficulty];
  const [showLegend, setShowLegend] = useState(false);

  useEffect(() => {
    if (Object.keys(allSeatMaps).length === 0) {
      const maps = generateAllSeatMaps(ALL_AREAS);
      dispatch(initAllSeatMaps(maps));
    }
  }, []);

  const [areasWithRemaining] = useState(() => {
    return ALL_AREAS.map((area) => {
      const map = allSeatMaps[area.id];
      if (!map) return { ...area, remaining: 0, soldOut: true };
      const remaining = Object.values(map.seats).filter((s) => s === 'available').length;
      return { ...area, remaining, soldOut: remaining === 0 };
    });
  });

  useEffect(() => {
    if (!timer.isRunning || timer.type !== TIMER_TYPES.SEAT_SELECTION) {
      dispatch(startTimer(TIMER_TYPES.SEAT_SELECTION, preset.seatTimeLimit));
    }
  }, []);

  useEffect(() => {
    if (!timer.isRunning) return;
    const interval = setInterval(() => dispatch({ type: 'TICK_TIMER' }), 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  useEffect(() => {
    if (timer.isRunning && timer.remaining <= 0) {
      dispatch({ type: 'STOP_TIMER' });
      nav.replace('TimeExpired');
    }
  }, [timer.remaining]);

  const handleSelectArea = (area) => {
    dispatch(selectArea(area));
    dispatch(incrementAreaVisits());
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({ type: 'RECORD_STEP_TIME', payload: { stepName: 'AreaSelection', ms: now - timing.stepStartedAt } });
    }
    dispatch(startStep('SeatSelection'));
    nav.replace('SeatSelection');
  };

  if (botCheck.visible) {
    return <BotCheckSlider onComplete={() => dispatch({ type: 'SET_BOT_CHECK_VISIBLE', payload: false })} />;
  }

  const totalRemaining = areasWithRemaining.reduce((sum, a) => sum + a.remaining, 0);
  const grades = Object.entries(SEAT_GRADES);

  const legendButton = (
    <Pressable onPress={() => setShowLegend(true)} style={styles.infoBtn} hitSlop={12}>
      <Text style={styles.infoBtnText}>i</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <MobileHeader
        title={t('selectArea')}
        onBack={() => nav.pop()}
        rightAction={legendButton}
      />
      <MobileStepProgress currentStep="AreaSelection" />

      {/* Timer bar */}
      <View style={styles.timerBar}>
        <Text style={styles.remaining}>{t('totalRemainingSeats', { n: totalRemaining })}</Text>
        <CountdownTimer remaining={timer.remaining} />
      </View>

      {/* Area map */}
      <ScrollView contentContainerStyle={styles.mapContainer}>
        <AreaMap areas={areasWithRemaining} onSelectArea={handleSelectArea} />
      </ScrollView>

      {/* Legend bottom sheet */}
      <BottomSheet visible={showLegend} onClose={() => setShowLegend(false)} title={t('seatGradeGuide')}>
        {grades.map(([key, grade]) => (
          <View key={key} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: grade.color }]} />
            <Text style={styles.legendLabel}>{t(grade.labelKey)}</Text>
            <Text style={styles.legendPrice}>{grade.price.toLocaleString()}{t('currency')}</Text>
          </View>
        ))}
        <Text style={styles.legendHint}>{t('clickEmptyArea')}</Text>
        <Text style={[styles.legendHint, { color: THEME.primary, marginTop: 8 }]}>{t('seatsReleasingHint')}</Text>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  timerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: THEME.surface,
  },
  remaining: { fontSize: 12, color: THEME.danger, fontWeight: '600', fontFamily: 'NotoSansKR_700Bold' },
  mapContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  infoBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.primary,
    width: 28,
    height: 28,
    textAlign: 'center',
    lineHeight: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: THEME.primary,
    overflow: 'hidden',
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendLabel: { flex: 1, fontSize: 14, color: THEME.text, fontFamily: 'NotoSansKR_400Regular' },
  legendPrice: { fontSize: 14, color: THEME.textSecondary, fontFamily: 'NotoSansKR_400Regular' },
  legendHint: { fontSize: 12, color: THEME.textSecondary, marginTop: 12, fontFamily: 'NotoSansKR_400Regular' },
});

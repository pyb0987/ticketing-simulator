import { useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../state/AppContext';
import { resetFlow, initStep, startStep } from '../state/actions';
import { THEME, LAYOUT, SEAT_GRADES, ALL_AREAS } from '../state/constants';
import { MOCK_EVENT, generateBookingNumber, AVAILABLE_DATES, SHOW_TIMES } from '../utils/mockData';
import { formatDuration, formatPrice } from '../utils/timeUtils';
import { generateAllSeatMaps } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import SpeedStats from '../components/SpeedStats';

export default function CompleteScreen({ navigate }) {
  const { booking, timing, mode, practiceStep, practiceStats, dispatch } = useApp();
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const totalPrice = (gradeInfo?.price || 0) * booking.seatCount;

  const bookingNumber = useMemo(() => generateBookingNumber(), []);

  const totalMs = timing.flowStartedAt
    ? Object.values(timing.stepTimes).reduce((sum, ms) => sum + ms, 0)
    : 0;

  const isPractice = mode === 'practice';
  const statsKey = practiceStep || '';
  const stats = practiceStats[statsKey] || [];

  // Record practice attempt on mount
  useEffect(() => {
    if (isPractice && totalMs > 0) {
      dispatch({ type: 'RECORD_PRACTICE_ATTEMPT', payload: { step: statsKey, ms: totalMs } });
    }
  }, []);

  const handleRetry = () => {
    dispatch(resetFlow());
    if (isPractice && practiceStep) {
      const presetState = {};
      if (practiceStep === 'SeatSimulation') {
        const maps = generateAllSeatMaps(ALL_AREAS);
        presetState.allSeatMaps = maps;
      }
      dispatch(initStep(practiceStep, presetState));
      dispatch(startStep(practiceStep === 'SeatSimulation' ? 'AreaSelection' : practiceStep));
      navigate(practiceStep === 'SeatSimulation' ? 'AreaSelection' : practiceStep);
    } else {
      navigate('EventDetail');
    }
  };

  const handleGoHome = () => {
    dispatch(resetFlow());
    navigate('Home');
  };

  const avgMs = stats.length > 0
    ? stats.reduce((sum, a) => sum + a.ms, 0) / stats.length
    : 0;
  const bestMs = stats.length > 0
    ? Math.min(...stats.map((a) => a.ms))
    : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        {/* Success header */}
        <View style={styles.successHeader}>
          <View style={styles.successCircle}>
            <Text style={styles.successCheck}>{'✓'}</Text>
          </View>
          <Text style={styles.title}>
            {isPractice ? t('practiceComplete') : t('bookingComplete')}
          </Text>
        </View>

        {!isPractice && (
          <View style={styles.infoGrid}>
            <View style={styles.infoCol}>
              <InfoRow label={t('bookingNumber')} value={bookingNumber} bold />
              <InfoRow label={t('event')} value={MOCK_EVENT.title} />
              {area && <InfoRow label={t('orderArea')} value={`${t(area.nameKey)} / ${gradeInfo ? t(gradeInfo.labelKey) : ''}`} />}
              <InfoRow
                label={t('selectedSeats')}
                value={booking.selectedSeats.map((s) => t('seatLabel', { row: s.row, col: s.col })).join(', ')}
              />
              <InfoRow label={t('totalPrice')} value={formatPrice(totalPrice)} bold />
            </View>
          </View>
        )}

        {/* Total time */}
        <View style={styles.totalTimeBox}>
          <Text style={styles.totalTimeLabel}>
            {isPractice ? t('practiceTime') : t('totalTime')}
          </Text>
          <Text style={styles.totalTimeValue}>{formatDuration(totalMs)}</Text>
        </View>

        {/* Speed stats (full flow) */}
        {!isPractice && (
          <View style={styles.statsBox}>
            <SpeedStats stepTimes={timing.stepTimes} />
          </View>
        )}

        {/* Practice history */}
        {isPractice && stats.length > 0 && (
          <View style={styles.practiceHistoryBox}>
            <View style={styles.practiceStatsRow}>
              <View style={styles.practiceStat}>
                <Text style={styles.practiceStatValue}>{t('roundCount', { n: stats.length })}</Text>
                <Text style={styles.practiceStatLabel}>{t('practiceAttempts')}</Text>
              </View>
              <View style={styles.practiceStat}>
                <Text style={styles.practiceStatValue}>{formatDuration(avgMs)}</Text>
                <Text style={styles.practiceStatLabel}>{t('practiceAvg')}</Text>
              </View>
              <View style={styles.practiceStat}>
                <Text style={[styles.practiceStatValue, { color: THEME.primary }]}>{formatDuration(bestMs)}</Text>
                <Text style={styles.practiceStatLabel}>{t('practiceBest')}</Text>
              </View>
            </View>
            <View style={styles.practiceHistoryList}>
              {stats.slice(-10).reverse().map((a, i) => (
                <View key={i} style={styles.practiceHistoryRow}>
                  <Text style={styles.practiceHistoryNum}>#{stats.length - i}</Text>
                  <Text style={styles.practiceHistoryTime}>{formatDuration(a.ms)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttons}>
          <Button title={t('retry')} onPress={handleRetry} style={styles.btn} />
          <Button title={t('goHome')} onPress={handleGoHome} variant="secondary" style={styles.btn} />
        </View>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value, bold }) {
  return (
    <View style={infoStyles.row}>
      <Text style={[infoStyles.label, bold && infoStyles.bold]}>{label}</Text>
      <Text style={[infoStyles.value, bold && infoStyles.bold]}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  label: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  value: {
    fontSize: 13,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
    maxWidth: 300,
    textAlign: 'right',
  },
  bold: {
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: {
    padding: 32,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: THEME.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successCheck: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  infoGrid: {
    width: '100%',
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    marginBottom: 16,
  },
  infoCol: {},
  totalTimeBox: {
    width: '100%',
    backgroundColor: THEME.surfaceLight,
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  totalTimeLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginBottom: 4,
    fontFamily: 'NotoSansKR_400Regular',
  },
  totalTimeValue: {
    fontSize: 28,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
  },
  statsBox: {
    width: '100%',
    marginBottom: 20,
  },
  // Practice history
  practiceHistoryBox: {
    width: '100%',
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    marginBottom: 16,
  },
  practiceStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 14,
  },
  practiceStat: {
    alignItems: 'center',
  },
  practiceStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  practiceStatLabel: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
    fontFamily: 'NotoSansKR_400Regular',
  },
  practiceHistoryList: {
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    paddingTop: 10,
    gap: 4,
  },
  practiceHistoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  practiceHistoryNum: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  practiceHistoryTime: {
    fontSize: 12,
    color: THEME.text,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  btn: {
    flex: 1,
  },
});

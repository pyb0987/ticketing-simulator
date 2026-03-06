import { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../state/AppContext';
import { resetFlow } from '../state/actions';
import { THEME, LAYOUT, SEAT_GRADES } from '../state/constants';
import { MOCK_EVENT, generateBookingNumber } from '../utils/mockData';
import { formatDuration, formatPrice } from '../utils/timeUtils';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import SpeedStats from '../components/SpeedStats';

export default function CompleteScreen({ navigate }) {
  const { booking, timing, mode, practiceStep, dispatch } = useApp();
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const totalPrice = (gradeInfo?.price || 0) * booking.seatCount;

  const bookingNumber = useMemo(() => generateBookingNumber(), []);

  const totalMs = timing.flowStartedAt
    ? Object.values(timing.stepTimes).reduce((sum, ms) => sum + ms, 0)
    : 0;

  const isPractice = mode === 'practice';

  const handleRetry = () => {
    dispatch(resetFlow());
    if (isPractice && practiceStep) {
      navigate(practiceStep);
    } else {
      navigate('EventDetail');
    }
  };

  const handleGoHome = () => {
    dispatch(resetFlow());
    navigate('Home');
  };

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
              <InfoRow label="공연" value={MOCK_EVENT.title} />
              {area && <InfoRow label="구역" value={`${area.name} / ${gradeInfo?.label}`} />}
              <InfoRow
                label={t('selectedSeats')}
                value={booking.selectedSeats.map((s) => `${s.row}열 ${s.col}번`).join(', ')}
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

        {/* Speed stats */}
        {!isPractice && (
          <View style={styles.statsBox}>
            <SpeedStats stepTimes={timing.stepTimes} />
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
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  btn: {
    flex: 1,
  },
});

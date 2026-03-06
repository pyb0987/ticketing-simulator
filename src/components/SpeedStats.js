import { View, Text, StyleSheet } from 'react-native';
import { THEME, FLOW_STEPS } from '../state/constants';
import { t } from '../utils/i18n';
import { formatDuration } from '../utils/timeUtils';

const STEP_LABEL_KEYS = {
  EventDetail: 'stepEventDetail',
  DateSelection: 'stepDateSelection',
  Queue: 'stepQueue',
  Captcha: 'stepCaptcha',
  AreaSelection: 'stepAreaSelection',
  SeatSelection: 'stepSeatSelection',
  Payment: 'stepPayment',
};

export default function SpeedStats({ stepTimes }) {
  const entries = FLOW_STEPS
    .filter((step) => step !== 'Complete' && stepTimes[step])
    .map((step) => ({
      step,
      label: t(STEP_LABEL_KEYS[step] || step),
      ms: stepTimes[step],
    }));

  if (entries.length === 0) return null;

  const maxMs = Math.max(...entries.map((e) => e.ms));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('stepTimes')}</Text>
      {entries.map((entry) => {
        const barWidth = maxMs > 0 ? (entry.ms / maxMs) * 100 : 0;
        return (
          <View key={entry.step} style={styles.row}>
            <Text style={styles.label} numberOfLines={1}>{entry.label}</Text>
            <View style={styles.barContainer}>
              <View style={[styles.bar, { width: `${barWidth}%` }]} />
            </View>
            <Text style={styles.time}>{formatDuration(entry.ms)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: THEME.surface,
    borderRadius: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 16,
    fontFamily: 'NotoSansKR_700Bold',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  label: {
    width: 80,
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  barContainer: {
    flex: 1,
    height: 16,
    backgroundColor: THEME.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: THEME.primary,
    borderRadius: 4,
  },
  time: {
    width: 60,
    fontSize: 12,
    color: THEME.text,
    textAlign: 'right',
    fontFamily: 'NotoSansKR_400Regular',
    fontVariant: ['tabular-nums'],
  },
});

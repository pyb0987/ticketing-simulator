import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../../state/constants';
import { t } from '../../utils/i18n';

const STEPS = [
  { key: 'Queue', labelKey: 'stepQueue' },
  { key: 'Captcha', labelKey: 'stepCaptcha' },
  { key: 'AreaSelection', labelKey: 'stepArea' },
  { key: 'SeatSelection', labelKey: 'stepSeat' },
  { key: 'Payment', labelKey: 'stepPayment' },
];

export default function MobileStepProgress({ currentStep }) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <View style={styles.container}>
      {STEPS.map((step, i) => {
        const isDone = i < currentIdx;
        const isActive = i === currentIdx;
        return (
          <View key={step.key} style={styles.step}>
            <View style={[
              styles.dot,
              isDone && styles.dotDone,
              isActive && styles.dotActive,
            ]} />
            <Text style={[
              styles.label,
              isDone && styles.labelDone,
              isActive && styles.labelActive,
            ]} numberOfLines={1}>
              {t(step.labelKey)}
            </Text>
            {i < STEPS.length - 1 && (
              <View style={[styles.line, isDone && styles.lineDone]} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
  },
  step: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.disabled,
    marginRight: 4,
  },
  dotDone: {
    backgroundColor: THEME.success,
  },
  dotActive: {
    backgroundColor: THEME.primary,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: THEME.borderLight,
    marginHorizontal: 4,
  },
  lineDone: {
    backgroundColor: THEME.success,
  },
  label: {
    fontSize: 10,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
  labelDone: {
    color: THEME.success,
  },
  labelActive: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

import { View, Text, StyleSheet } from 'react-native';
import { THEME, FLOW_STEPS } from '../state/constants';

export default function StepIndicator({ currentStep }) {
  const currentIndex = FLOW_STEPS.indexOf(currentStep);

  return (
    <View style={styles.container}>
      {FLOW_STEPS.map((step, i) => {
        const isActive = i === currentIndex;
        const isDone = i < currentIndex;
        return (
          <View key={step} style={styles.stepWrapper}>
            <View style={[
              styles.dot,
              isDone && styles.doneDot,
              isActive && styles.activeDot,
            ]} />
            {i < FLOW_STEPS.length - 1 && (
              <View style={[styles.line, isDone && styles.doneLine]} />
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
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.border,
  },
  activeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.primary,
  },
  doneDot: {
    backgroundColor: THEME.success,
  },
  line: {
    width: 20,
    height: 2,
    backgroundColor: THEME.border,
    marginHorizontal: 2,
  },
  doneLine: {
    backgroundColor: THEME.success,
  },
});

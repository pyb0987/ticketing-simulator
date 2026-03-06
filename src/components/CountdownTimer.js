import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../state/constants';
import { formatTime } from '../utils/timeUtils';

export default function CountdownTimer({ remaining, label, danger = false, style }) {
  const isDanger = danger || remaining <= 300;
  const isUrgent = remaining <= 60;

  return (
    <View style={[styles.container, isDanger && styles.dangerContainer, style]}>
      {label && <Text style={[styles.label, isDanger && styles.dangerText]}>{label}</Text>}
      <Text style={[
        styles.time,
        isDanger && styles.dangerText,
        isUrgent && styles.urgentText,
      ]}>
        {formatTime(remaining)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.surfaceLight,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  dangerContainer: {
    backgroundColor: '#FFF0F0',
  },
  label: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  time: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
    fontVariant: ['tabular-nums'],
  },
  dangerText: {
    color: THEME.danger,
  },
  urgentText: {
    fontSize: 20,
  },
});

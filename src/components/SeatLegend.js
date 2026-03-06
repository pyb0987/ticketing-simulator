import { View, Text, StyleSheet } from 'react-native';
import { THEME, SEAT_STATUS } from '../state/constants';
import { t } from '../utils/i18n';

const LEGEND_ITEMS = [
  { color: SEAT_STATUS.available, label: 'seatAvailable' },
  { color: SEAT_STATUS.selected, label: 'seatSelected' },
  { color: SEAT_STATUS.sold, label: 'seatSold' },
];

export default function SeatLegend() {
  return (
    <View style={styles.container}>
      {LEGEND_ITEMS.map((item) => (
        <View key={item.label} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text style={styles.label}>{t(item.label)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  label: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

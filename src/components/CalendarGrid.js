import { View, Text, Pressable, StyleSheet } from 'react-native';
import { THEME } from '../state/constants';
import { t } from '../utils/i18n';

export default function CalendarGrid({ year, month, availableDates, selectedDate, onSelectDate }) {
  const weekdays = t('weekdays').split(',');
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells = [];
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    cells.push({ key: `empty-${i}`, day: null });
  }
  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isAvailable = availableDates.includes(dateStr);
    const isSelected = selectedDate === dateStr;
    cells.push({ key: dateStr, day: d, dateStr, isAvailable, isSelected });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.monthTitle}>{t('yearMonth', { year, month })}</Text>
      <View style={styles.weekdayRow}>
        {weekdays.map((wd, i) => (
          <Text key={wd} style={[styles.weekday, i === 0 && styles.sunday, i === 6 && styles.saturday]}>
            {wd}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((cell) => {
          if (!cell.day) {
            return <View key={cell.key} style={styles.cell} />;
          }
          return (
            <Pressable
              key={cell.key}
              style={[
                styles.cell,
                cell.isAvailable && styles.availableCell,
                cell.isSelected && styles.selectedCell,
              ]}
              onPress={() => cell.isAvailable && onSelectDate(cell.dateStr)}
              disabled={!cell.isAvailable}
            >
              <Text style={[
                styles.dayText,
                !cell.isAvailable && styles.disabledText,
                cell.isSelected && styles.selectedText,
              ]}>
                {cell.day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 8 },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    paddingVertical: 4,
  },
  sunday: { color: THEME.danger },
  saturday: { color: '#2196F3' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  availableCell: {
    backgroundColor: THEME.surfaceLight,
    borderRadius: 20,
  },
  selectedCell: {
    backgroundColor: THEME.primary,
    borderRadius: 20,
  },
  dayText: {
    fontSize: 14,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  disabledText: {
    color: THEME.textLight,
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

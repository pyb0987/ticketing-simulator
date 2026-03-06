import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { THEME, SEAT_STATUS, MAX_SEATS } from '../state/constants';

const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SEAT_SIZE = 12;
const SEAT_GAP = 1;

export default function SeatMapGrid({ seatMap, rows, cols, selectedSeats, onToggleSeat, maxSeats = MAX_SEATS }) {
  const selectedKeys = new Set(selectedSeats.map((s) => s.key));

  const renderRow = (rowIndex) => {
    const rowLabel = ROW_LABELS[rowIndex] || `R${rowIndex + 1}`;
    const seats = [];

    for (let c = 1; c <= cols; c++) {
      const key = `${rowLabel}-${c}`;
      const status = seatMap[key];

      if (!status || status === SEAT_STATUS.empty || status === 'transparent') {
        seats.push(<View key={key} style={styles.seatEmpty} />);
        continue;
      }

      const isSelected = selectedKeys.has(key);
      const isSold = status === 'sold';
      const isAvailable = status === 'available';

      seats.push(
        <Pressable
          key={key}
          style={({ hovered }) => [
            styles.seat,
            isAvailable && styles.seatAvailable,
            isSold && styles.seatSold,
            isSelected && styles.seatSelected,
            hovered && isAvailable && !isSelected && styles.seatHovered,
          ]}
          onPress={() => {
            if (isSold) return;
            onToggleSeat({ key, row: rowLabel, col: c, label: `${rowLabel}${c}` });
          }}
          disabled={isSold}
        >
          {isSelected && <Text style={styles.checkmark}>v</Text>}
        </Pressable>
      );
    }

    return (
      <View key={rowLabel} style={styles.row}>
        <Text style={styles.rowLabel}>{rowLabel}</Text>
        {seats}
        <Text style={styles.rowLabel}>{rowLabel}</Text>
      </View>
    );
  };

  // Column headers
  const colHeaders = [];
  for (let c = 1; c <= cols; c++) {
    colHeaders.push(
      <Text key={c} style={styles.colHeader}>{c}</Text>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Column headers */}
          <View style={styles.row}>
            <View style={styles.rowLabelSpacer} />
            {colHeaders}
            <View style={styles.rowLabelSpacer} />
          </View>

          {/* Rows */}
          {Array.from({ length: rows }, (_, i) => renderRow(i))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SEAT_GAP,
  },
  rowLabel: {
    width: 12,
    fontSize: 7,
    color: THEME.textSecondary,
    textAlign: 'center',
    fontFamily: 'NotoSansKR_400Regular',
  },
  rowLabelSpacer: {
    width: 12,
  },
  colHeader: {
    width: SEAT_SIZE,
    marginHorizontal: SEAT_GAP / 2,
    fontSize: 6,
    color: THEME.textSecondary,
    textAlign: 'center',
  },
  seat: {
    width: SEAT_SIZE,
    height: SEAT_SIZE,
    borderRadius: 2,
    marginHorizontal: SEAT_GAP / 2,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  seatEmpty: {
    width: SEAT_SIZE,
    height: SEAT_SIZE,
    marginHorizontal: SEAT_GAP / 2,
  },
  seatAvailable: {
    backgroundColor: SEAT_STATUS.available,
  },
  seatSold: {
    backgroundColor: SEAT_STATUS.sold,
    cursor: 'default',
  },
  seatSelected: {
    backgroundColor: SEAT_STATUS.selected,
  },
  seatHovered: {
    opacity: 0.7,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '700',
  },
});

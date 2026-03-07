import { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { THEME, SEAT_GRADES, ALL_AREAS } from '../../state/constants';
import { generateSeatMap } from '../../utils/seatMapGenerator';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import SeatMapGrid from '../../components/SeatMapGrid';
import Button from '../../components/Button';

const DRILL_TIME = 30;

function generateDrillMap() {
  const area = ALL_AREAS[Math.floor(Math.random() * ALL_AREAS.length)];
  const map = generateSeatMap(area);
  const soldKeys = Object.entries(map.seats)
    .filter(([_, s]) => s === 'sold')
    .map(([key]) => key);
  const shuffled = [...soldKeys].sort(() => Math.random() - 0.5);
  const availCount = 1 + Math.floor(Math.random() * 3);
  const newSeats = { ...map.seats };
  for (let i = 0; i < Math.min(availCount, shuffled.length); i++) {
    newSeats[shuffled[i]] = 'available';
  }
  return { area, map: { ...map, seats: newSeats } };
}

export default function MobileSeatDrillScreen() {
  const { practiceStats, dispatch } = useApp();
  const nav = useNavigation();

  const [drill, setDrill] = useState(() => generateDrillMap());
  const [seatMap, setSeatMap] = useState(drill.map.seats);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [timer, setTimer] = useState(DRILL_TIME);
  const [isRunning, setIsRunning] = useState(true);
  const [roundTimes, setRoundTimes] = useState([]);
  const roundStartRef = useRef(Date.now());
  const timerRef = useRef(null);

  const area = drill.area;
  const gradeInfo = SEAT_GRADES[area.grade];

  useEffect(() => {
    if (!isRunning) return;
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning && timer === 0 && roundTimes.length > 0) {
      dispatch({
        type: 'RECORD_PRACTICE_ATTEMPT',
        payload: { step: 'SeatDrill', ms: roundTimes.length },
      });
    }
  }, [isRunning]);

  const handleToggleSeat = (seat) => {
    if (!isRunning) return;
    if (selectedSeat?.key === seat.key) {
      setSeatMap((prev) => ({ ...prev, [seat.key]: 'available' }));
      setSelectedSeat(null);
    } else {
      if (selectedSeat) {
        setSeatMap((prev) => ({ ...prev, [selectedSeat.key]: 'available', [seat.key]: 'selected' }));
      } else {
        setSeatMap((prev) => ({ ...prev, [seat.key]: 'selected' }));
      }
      setSelectedSeat(seat);
    }
  };

  const handleComplete = () => {
    if (!selectedSeat || !isRunning) return;
    const elapsed = Date.now() - roundStartRef.current;
    setRoundTimes((prev) => [...prev, elapsed]);
    const next = generateDrillMap();
    setDrill(next);
    setSeatMap(next.map.seats);
    setSelectedSeat(null);
    roundStartRef.current = Date.now();
  };

  const handleRestart = () => {
    const next = generateDrillMap();
    setDrill(next);
    setSeatMap(next.map.seats);
    setSelectedSeat(null);
    setTimer(DRILL_TIME);
    setIsRunning(true);
    setRoundTimes([]);
    roundStartRef.current = Date.now();
  };

  const handleBack = () => {
    clearInterval(timerRef.current);
    nav.resetTo('Home');
  };

  const timerColor = timer <= 10 ? THEME.danger : timer <= 20 ? THEME.warning : THEME.text;

  const timerDisplay = (
    <Text style={[styles.timerText, { color: timerColor }]}>
      {t('secondsLeft', { n: timer })}
    </Text>
  );

  return (
    <View style={styles.container}>
      <MobileHeader
        title={t(area.nameKey)}
        onBack={handleBack}
        rightAction={timerDisplay}
      />

      {/* Grade badge */}
      <View style={styles.badgeBar}>
        <View style={[styles.gradeBadge, { backgroundColor: gradeInfo.color }]}>
          <Text style={styles.gradeBadgeText}>{t(gradeInfo.labelKey)}</Text>
        </View>
        <Text style={styles.roundInfo}>
          {t('thisSession', { n: roundTimes.length })}
        </Text>
      </View>

      {/* Seat map */}
      <View style={styles.mapArea}>
        {!isRunning && timer === 0 && (
          <View style={styles.endOverlay}>
            <Text style={styles.endTitle}>{t('timeUp')}</Text>
            <Text style={styles.endCount}>{t('roundComplete', { n: roundTimes.length })}</Text>
            {roundTimes.length > 0 && (
              <Text style={styles.endAvg}>
                {t('avgPerRound', { avg: (roundTimes.reduce((s, tt) => s + tt, 0) / roundTimes.length / 1000).toFixed(1) })}
              </Text>
            )}
            <Pressable onPress={handleRestart} style={styles.restartBtn}>
              <Text style={styles.restartBtnText}>{t('retryAgain')}</Text>
            </Pressable>
          </View>
        )}
        <SeatMapGrid
          seatMap={seatMap}
          rows={drill.map.rows}
          cols={drill.map.cols}
          selectedSeats={selectedSeat ? [selectedSeat] : []}
          onToggleSeat={handleToggleSeat}
          maxSeats={1}
        />
      </View>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {roundTimes.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roundScroll}>
            {roundTimes.map((ms, i) => (
              <View key={i} style={styles.roundChip}>
                <Text style={styles.roundChipText}>#{i + 1} {(ms / 1000).toFixed(1)}s</Text>
              </View>
            ))}
          </ScrollView>
        )}
        <Button
          title={t('selectSeatComplete')}
          onPress={handleComplete}
          disabled={!selectedSeat || !isRunning}
          style={styles.completeBtn}
          textStyle={{ fontSize: 15 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  badgeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
  },
  gradeBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 2,
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  roundInfo: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  timerText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  endOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  endTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 8,
  },
  endCount: {
    fontSize: 32,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 4,
  },
  endAvg: {
    fontSize: 14,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 20,
  },
  restartBtn: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    backgroundColor: THEME.primary,
    borderRadius: 8,
  },
  restartBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  bottomBar: {
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    padding: 12,
    paddingBottom: 24,
    gap: 8,
  },
  roundScroll: {
    maxHeight: 32,
  },
  roundChip: {
    backgroundColor: THEME.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
  },
  roundChipText: {
    fontSize: 11,
    color: THEME.text,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  completeBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
  },
});

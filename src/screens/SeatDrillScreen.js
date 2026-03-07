import { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useIsMobile } from '../utils/responsive';
import { useApp } from '../state/AppContext';
import { THEME, LAYOUT, SEAT_GRADES, ALL_AREAS } from '../state/constants';
import { generateSeatMap } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import SeatMapGrid from '../components/SeatMapGrid';
import SeatLegend from '../components/SeatLegend';

const DRILL_TIME = 30; // seconds total

function generateDrillMap() {
  const area = ALL_AREAS[Math.floor(Math.random() * ALL_AREAS.length)];
  const map = generateSeatMap(area);
  const soldKeys = Object.entries(map.seats)
    .filter(([_, s]) => s === 'sold')
    .map(([key]) => key);
  const shuffled = [...soldKeys].sort(() => Math.random() - 0.5);
  const availCount = 1 + Math.floor(Math.random() * 3); // 1-3 seats
  const newSeats = { ...map.seats };
  for (let i = 0; i < Math.min(availCount, shuffled.length); i++) {
    newSeats[shuffled[i]] = 'available';
  }
  return { area, map: { ...map, seats: newSeats } };
}

export default function SeatDrillScreen({ navigate }) {
  const isMobile = useIsMobile();
  const { practiceStats, dispatch } = useApp();

  const [drill, setDrill] = useState(() => generateDrillMap());
  const [seatMap, setSeatMap] = useState(drill.map.seats);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [timer, setTimer] = useState(DRILL_TIME);
  const [isRunning, setIsRunning] = useState(true);
  const [roundTimes, setRoundTimes] = useState([]); // times for each complete in this session
  const roundStartRef = useRef(Date.now());
  const timerRef = useRef(null);

  const area = drill.area;
  const gradeInfo = SEAT_GRADES[area.grade];

  // Timer countdown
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

  // When session ends, record result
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
    // Generate new map, keep timer running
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
    navigate('Home');
  };

  // Session stats from practiceStats (previous sessions — stored as count)
  const stats = practiceStats.SeatDrill || [];
  const timerColor = timer <= 10 ? THEME.danger : timer <= 20 ? THEME.warning : THEME.text;

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Pressable onPress={handleBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>{t('goBack')}</Text>
          </Pressable>
          <View style={[styles.gradeBadge, { backgroundColor: gradeInfo.color }]}>
            <Text style={styles.gradeBadgeText}>{t(gradeInfo.labelKey)}</Text>
          </View>
          <Text style={styles.areaName}>{t(area.nameKey)}</Text>
        </View>
        <View style={styles.timerBox}>
          <Text style={[styles.timerText, { color: timerColor }]}>
            {t('secondsLeft', { n: timer })}
          </Text>
        </View>
      </View>

      <View style={[styles.body, isMobile && styles.bodyMobile]}>
        {/* Seat map */}
        <View style={[styles.mapArea, isMobile && styles.mapAreaMobile]}>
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

        {/* Sidebar */}
        <ScrollView style={[styles.sidebar, isMobile && styles.sidebarMobile]}>
          <SeatLegend />
          <View style={styles.divider} />

          <Button
            title={t('selectSeatComplete')}
            onPress={handleComplete}
            disabled={!selectedSeat || !isRunning}
            style={styles.completeBtn}
          />

          <View style={styles.divider} />

          {/* Current session rounds */}
          <Text style={styles.sidebarTitle}>
            {t('thisSession', { n: roundTimes.length })}
          </Text>
          {roundTimes.length > 0 ? (
            <View style={styles.roundList}>
              {roundTimes.map((ms, i) => (
                <View key={i} style={styles.roundRow}>
                  <Text style={styles.roundNum}>#{i + 1}</Text>
                  <Text style={styles.roundTime}>{(ms / 1000).toFixed(2)}s</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noStats}>{t('findSeatHint')}</Text>
          )}

          {/* Previous sessions */}
          {stats.length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sidebarTitle}>{t('prevRecords')}</Text>
              <View style={styles.roundList}>
                {stats.slice(-8).reverse().map((a, i) => (
                  <View key={i} style={styles.roundRow}>
                    <Text style={styles.roundNum}>{t('sessionNum', { n: stats.length - i })}</Text>
                    <Text style={styles.roundTime}>{t('roundCount', { n: a.ms })}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
    backgroundColor: THEME.surface,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: LAYOUT.borderRadiusSm,
    cursor: 'pointer',
  },
  backBtnText: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  gradeBadge: {
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 2,
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  areaName: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  timerBox: {
    paddingVertical: 4,
    paddingHorizontal: 14,
    backgroundColor: '#F5F5F5',
    borderRadius: LAYOUT.borderRadiusSm,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  bodyMobile: {
    flexDirection: 'column',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  mapAreaMobile: {
    minHeight: 250,
  },
  endOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  endTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 8,
  },
  endCount: {
    fontSize: 36,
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
    borderRadius: LAYOUT.borderRadiusSm,
    cursor: 'pointer',
  },
  restartBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  sidebar: {
    width: LAYOUT.sidebarWidth,
    backgroundColor: THEME.surface,
    borderLeftWidth: 1,
    borderLeftColor: THEME.borderLight,
    padding: 16,
  },
  sidebarMobile: {
    width: '100%',
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.borderLight,
    marginVertical: 10,
  },
  completeBtn: {
    width: '100%',
  },
  sidebarTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 6,
    fontFamily: 'NotoSansKR_700Bold',
  },
  roundList: {
    gap: 3,
  },
  roundRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  roundNum: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  roundTime: {
    fontSize: 11,
    color: THEME.text,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  noStats: {
    fontSize: 11,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { selectSeat, deselectSeat, setSeatMap, startStep, incrementAreaVisits, selectArea } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, MAX_SEATS, SEAT_GRADES, TIMER_TYPES, ALL_AREAS } from '../state/constants';
import { generateSeatMap } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CountdownTimer from '../components/CountdownTimer';
import SeatMapGrid from '../components/SeatMapGrid';
import SeatLegend from '../components/SeatLegend';
import BotCheckSlider from '../components/BotCheckSlider';

export default function SeatSelectionScreen({ navigate }) {
  const { difficulty, booking, seatMap, seatMapMeta, timer, timing, botCheck, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const [conflictModal, setConflictModal] = useState(null);

  // Generate seat map
  useEffect(() => {
    if (area && Object.keys(seatMap).length === 0) {
      const map = generateSeatMap(area, preset.seatRatio);
      dispatch(setSeatMap(map));
    }
  }, [area]);

  // Timer tick
  useEffect(() => {
    if (!timer.isRunning) return;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK_TIMER' });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  useEffect(() => {
    if (timer.isRunning && timer.remaining <= 0) {
      dispatch({ type: 'STOP_TIMER' });
      navigate('TimeExpired');
    }
  }, [timer.remaining]);

  const handleToggleSeat = (seat) => {
    const isSelected = booking.selectedSeats.some((s) => s.key === seat.key);
    if (isSelected) {
      dispatch(deselectSeat(seat));
      dispatch({ type: 'UPDATE_SEAT_STATUS', payload: { seatId: seat.key, status: 'available' } });
    } else {
      if (booking.seatCount >= MAX_SEATS) return;
      dispatch(selectSeat(seat));
      dispatch({ type: 'UPDATE_SEAT_STATUS', payload: { seatId: seat.key, status: 'selected' } });
    }
  };

  const handleOtherArea = () => {
    dispatch({ type: 'CLEAR_SEATS' });
    dispatch(setSeatMap({ seats: {}, rows: 0, cols: 0 }));
    dispatch(incrementAreaVisits());
    dispatch(startStep('AreaSelection'));
    navigate('AreaSelection');
  };

  const handleQuickNav = (targetArea) => {
    if (targetArea.id === area?.id) return;
    dispatch({ type: 'CLEAR_SEATS' });
    dispatch(setSeatMap({ seats: {}, rows: 0, cols: 0 }));
    dispatch(selectArea(targetArea));
    dispatch(incrementAreaVisits());
  };

  const handleComplete = () => {
    if (booking.seatCount === 0) return;

    // Seat conflict check — simulate "someone already took your seat"
    const conflictHappens = Math.random() < preset.seatConflictRate;

    if (conflictHappens) {
      const conflictedSeats = booking.selectedSeats.map((s) => s.label);
      booking.selectedSeats.forEach((s) => {
        dispatch({ type: 'UPDATE_SEAT_STATUS', payload: { seatId: s.key, status: 'sold' } });
      });
      dispatch({ type: 'CLEAR_SEATS' });

      setConflictModal({
        seats: conflictedSeats,
        message: `선택하신 좌석(${conflictedSeats.join(', ')})은 이미 다른 고객이 선점하였습니다.`,
      });
      return;
    }

    // Success — proceed to payment
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'SeatSelection', ms: now - timing.stepStartedAt },
      });
    }
    dispatch({ type: 'STOP_TIMER' });
    dispatch(startStep('Payment'));
    navigate('Payment');
  };

  const handleBotCheckComplete = () => {
    dispatch({ type: 'SET_BOT_CHECK_VISIBLE', payload: false });
  };

  if (botCheck.visible) {
    return <BotCheckSlider onComplete={handleBotCheckComplete} />;
  }

  if (!area) return null;

  const availableCount = Object.values(seatMap).filter((s) => s === 'available').length;

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <View style={[styles.gradeBadge, { backgroundColor: gradeInfo?.color || THEME.primary }]}>
            <Text style={styles.gradeBadgeText}>{gradeInfo?.label || area.grade}</Text>
          </View>
          <Text style={styles.areaName}>{area.name}</Text>
          <Text style={styles.availableText}>잔여 {availableCount}석</Text>
          <Pressable onPress={handleOtherArea} style={styles.otherAreaBtn}>
            <Text style={styles.otherAreaText}>{t('otherArea')}</Text>
          </Pressable>
        </View>
        <CountdownTimer remaining={timer.remaining} style={styles.timer} />
      </View>

      <View style={styles.body}>
        {/* Seat map (main) */}
        <View style={styles.mapArea}>
          <SeatMapGrid
            seatMap={seatMap}
            rows={seatMapMeta.rows}
            cols={seatMapMeta.cols}
            selectedSeats={booking.selectedSeats}
            onToggleSeat={handleToggleSeat}
          />
        </View>

        {/* Right sidebar */}
        <View style={styles.sidebar}>
          <SeatLegend />
          <View style={styles.sidebarDivider} />

          <Text style={styles.sidebarTitle}>{t('selectedSeats')}</Text>
          {booking.selectedSeats.length > 0 ? (
            <View style={styles.selectedList}>
              {booking.selectedSeats.map((s) => (
                <View key={s.key} style={styles.selectedRow}>
                  <Text style={styles.selectedSeatLabel}>{s.row}열 {s.col}번</Text>
                  <Pressable onPress={() => handleToggleSeat(s)}>
                    <Text style={styles.removeBtn}>x</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noSeatText}>좌석을 선택해주세요</Text>
          )}

          <Text style={styles.seatCount}>
            {t('seatCountLabel', { n: booking.seatCount, max: MAX_SEATS })}
          </Text>

          <View style={styles.sidebarDivider} />

          <Button
            title={t('selectSeatComplete')}
            onPress={handleComplete}
            disabled={booking.seatCount === 0}
            style={styles.completeBtn}
          />

          <View style={styles.sidebarDivider} />

          {/* Area quick-nav */}
          <Text style={styles.sidebarTitle}>구역 바로가기</Text>
          <ScrollView style={styles.quickNavScroll} showsVerticalScrollIndicator={false}>
            {ALL_AREAS.map((a) => {
              const isCurrent = a.id === area.id;
              const areaGrade = SEAT_GRADES[a.grade];
              return (
                <Pressable
                  key={a.id}
                  style={[styles.quickNavItem, isCurrent && styles.quickNavCurrent]}
                  onPress={() => handleQuickNav(a)}
                >
                  <View style={[styles.quickNavDot, { backgroundColor: areaGrade.color }]} />
                  <Text style={[
                    styles.quickNavText,
                    isCurrent && styles.quickNavCurrentText,
                  ]} numberOfLines={1}>
                    {a.name.replace(/[12]층 /, '')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Conflict modal overlay */}
      {conflictModal && (
        <View style={styles.conflictOverlay}>
          <View style={styles.conflictCard}>
            <View style={styles.conflictIcon}>
              <Text style={styles.conflictIconText}>!</Text>
            </View>
            <Text style={styles.conflictTitle}>좌석 선점 실패</Text>
            <Text style={styles.conflictMessage}>{conflictModal.message}</Text>
            <Text style={styles.conflictHint}>다른 좌석을 선택하거나 다른 구역을 확인해주세요.</Text>
            <View style={styles.conflictButtons}>
              <Pressable
                style={styles.conflictBtnPrimary}
                onPress={() => setConflictModal(null)}
              >
                <Text style={styles.conflictBtnPrimaryText}>다른 좌석 선택</Text>
              </Pressable>
              <Pressable
                style={styles.conflictBtnSecondary}
                onPress={() => {
                  setConflictModal(null);
                  handleOtherArea();
                }}
              >
                <Text style={styles.conflictBtnSecondaryText}>다른 구역 보기</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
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
  availableText: {
    fontSize: 11,
    color: THEME.danger,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  otherAreaBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: LAYOUT.borderRadiusSm,
    cursor: 'pointer',
  },
  otherAreaText: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  timer: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
  },
  sidebar: {
    width: LAYOUT.sidebarWidth,
    backgroundColor: THEME.surface,
    borderLeftWidth: 1,
    borderLeftColor: THEME.borderLight,
    padding: 16,
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: THEME.borderLight,
    marginVertical: 10,
  },
  sidebarTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 6,
    fontFamily: 'NotoSansKR_700Bold',
  },
  selectedList: {
    gap: 4,
  },
  selectedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: THEME.surfaceLight,
    borderRadius: LAYOUT.borderRadiusSm,
  },
  selectedSeatLabel: {
    fontSize: 12,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  removeBtn: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontWeight: '700',
    padding: 4,
    cursor: 'pointer',
  },
  noSeatText: {
    fontSize: 11,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
  seatCount: {
    fontSize: 11,
    color: THEME.primary,
    marginTop: 6,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  completeBtn: {
    width: '100%',
  },
  // Area quick-nav
  quickNavScroll: {
    maxHeight: 160,
  },
  quickNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: LAYOUT.borderRadiusSm,
    cursor: 'pointer',
  },
  quickNavCurrent: {
    backgroundColor: THEME.surfaceLight,
  },
  quickNavDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  quickNavText: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  quickNavCurrentText: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  // Conflict modal
  conflictOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
  },
  conflictCard: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 32,
    alignItems: 'center',
    maxWidth: 400,
    width: '90%',
  },
  conflictIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: THEME.warning,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  conflictIconText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  conflictTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  conflictMessage: {
    fontSize: 13,
    color: THEME.text,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 6,
    fontFamily: 'NotoSansKR_400Regular',
  },
  conflictHint: {
    fontSize: 12,
    color: THEME.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'NotoSansKR_400Regular',
  },
  conflictButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  conflictBtnPrimary: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: THEME.primary,
    borderRadius: LAYOUT.borderRadiusSm,
    alignItems: 'center',
    cursor: 'pointer',
  },
  conflictBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  conflictBtnSecondary: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: LAYOUT.borderRadiusSm,
    alignItems: 'center',
    cursor: 'pointer',
  },
  conflictBtnSecondaryText: {
    color: THEME.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_400Regular',
  },
});

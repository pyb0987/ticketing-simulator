import { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useIsMobile } from '../utils/responsive';
import { useApp } from '../state/AppContext';
import { selectSeat, deselectSeat, startStep, incrementAreaVisits, selectArea } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, MAX_SEATS, SEAT_GRADES, TIMER_TYPES, ALL_AREAS } from '../state/constants';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CountdownTimer from '../components/CountdownTimer';
import SeatMapGrid from '../components/SeatMapGrid';
import SeatLegend from '../components/SeatLegend';
import BotCheckSlider from '../components/BotCheckSlider';

export default function SeatSelectionScreen({ navigate }) {
  const isMobile = useIsMobile();
  const { difficulty, booking, allSeatMaps, timer, timing, botCheck, mode, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const [conflictModal, setConflictModal] = useState(null);

  // Derive current area's seat map from global state
  const areaMap = allSeatMaps[area?.id] || { seats: {}, rows: 0, cols: 0 };
  const seatMap = areaMap.seats;
  const seatMapMeta = { rows: areaMap.rows, cols: areaMap.cols };

  // Shadow state: tracks which seats have been grabbed by others,
  // but NOT shown on screen. Only revealed on "좌석선택완료" click.
  const shadowSoldRef = useRef(new Set());
  const disappearRef = useRef(null);
  const seatMapRef = useRef(seatMap);

  useEffect(() => {
    seatMapRef.current = seatMap;
  }, [seatMap]);

  // Reset shadow when area changes
  useEffect(() => {
    shadowSoldRef.current = new Set();
  }, [area?.id]);

  // Shadow DISAPPEAR for CURRENT area only — other areas handled by SeatWaveManager
  useEffect(() => {
    if (Object.keys(seatMap).length === 0 || !area) return;

    const scheduleDisappear = () => {
      const jitter = 0.8 + Math.random() * 0.4; // +-20%
      const interval = Math.round(preset.seatDisappearInterval * jitter);

      disappearRef.current = setTimeout(() => {
        const currentMap = seatMapRef.current;
        const shadow = shadowSoldRef.current;

        // Available or selected seats that haven't been shadow-sold yet
        const targetKeys = Object.entries(currentMap)
          .filter(([key, status]) =>
            (status === 'available' || status === 'selected') && !shadow.has(key)
          )
          .map(([key]) => key);

        if (targetKeys.length > 0) {
          const shuffled = [...targetKeys].sort(() => Math.random() - 0.5);
          const percentJitter = 0.8 + Math.random() * 0.4; // +-20%
          const effectivePercent = preset.seatDisappearPercent * percentJitter;
          const disappearCount = Math.floor(targetKeys.length * effectivePercent / 100);
          const actual = Math.min(Math.max(1, disappearCount), shuffled.length);
          for (let i = 0; i < actual; i++) {
            shadow.add(shuffled[i]);
          }
        }

        scheduleDisappear();
      }, interval);
    };

    scheduleDisappear();
    return () => clearTimeout(disappearRef.current);
  }, [area?.id, difficulty]);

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
    if (!area) return;
    const isSelected = booking.selectedSeats.some((s) => s.key === seat.key);
    if (isSelected) {
      dispatch(deselectSeat(seat));
      dispatch({ type: 'UPDATE_SEAT_STATUS', payload: { areaId: area.id, seatId: seat.key, status: 'available' } });
    } else {
      if (booking.seatCount >= MAX_SEATS) return;
      dispatch(selectSeat(seat));
      dispatch({ type: 'UPDATE_SEAT_STATUS', payload: { areaId: area.id, seatId: seat.key, status: 'selected' } });
    }
  };

  const flushShadowAndClearSeats = () => {
    if (!area) return;
    const updates = [];
    // Mark selected seats back to available
    booking.selectedSeats.forEach((s) => {
      updates.push({ areaId: area.id, seatId: s.key, status: 'available' });
    });
    // Reveal shadow seats as sold
    shadowSoldRef.current.forEach((key) => {
      updates.push({ areaId: area.id, seatId: key, status: 'sold' });
    });
    if (updates.length > 0) {
      dispatch({ type: 'BATCH_UPDATE_SEATS', payload: updates });
    }
    shadowSoldRef.current = new Set();
    dispatch({ type: 'CLEAR_SEATS' });
  };

  const handleOtherArea = () => {
    clearTimeout(disappearRef.current);
    flushShadowAndClearSeats();
    dispatch(incrementAreaVisits());
    dispatch(startStep('AreaSelection'));
    navigate('AreaSelection');
  };

  const handleQuickNav = (targetArea) => {
    if (targetArea.id === area?.id) return;
    clearTimeout(disappearRef.current);
    flushShadowAndClearSeats();
    dispatch(selectArea(targetArea));
    dispatch(incrementAreaVisits());
  };

  const handleComplete = () => {
    if (booking.seatCount === 0) return;

    // Check shadow state — were any selected seats grabbed by others?
    const shadow = shadowSoldRef.current;
    const soldSeats = booking.selectedSeats.filter((s) => shadow.has(s.key));

    if (soldSeats.length > 0) {
      // Reveal: mark grabbed seats as sold on screen
      const conflictedLabels = soldSeats.map((s) => s.label);
      const updates = [];
      booking.selectedSeats.forEach((s) => {
        if (shadow.has(s.key)) {
          updates.push({ areaId: area.id, seatId: s.key, status: 'sold' });
        }
      });
      // Also reveal other shadow-sold seats
      shadow.forEach((key) => {
        updates.push({ areaId: area.id, seatId: key, status: 'sold' });
      });
      if (updates.length > 0) {
        dispatch({ type: 'BATCH_UPDATE_SEATS', payload: updates });
      }
      dispatch({ type: 'CLEAR_SEATS' });
      shadowSoldRef.current = new Set();

      setConflictModal({
        seats: conflictedLabels,
        message: t('seatConflictMessage', { seats: conflictedLabels.join(', ') }),
      });
      return;
    }

    // Success — proceed
    clearTimeout(disappearRef.current);
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'SeatSelection', ms: now - timing.stepStartedAt },
      });
    }
    dispatch({ type: 'STOP_TIMER' });
    if (mode === 'practice') {
      navigate('Complete');
      return;
    }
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
  const selectedCount = Object.values(seatMap).filter((s) => s === 'selected').length;

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={[styles.topBar, isMobile && styles.topBarMobile]}>
        <View style={[styles.topLeft, isMobile && styles.topLeftMobile]}>
          <View style={[styles.gradeBadge, { backgroundColor: gradeInfo?.color || THEME.primary }]}>
            <Text style={styles.gradeBadgeText}>{gradeInfo ? t(gradeInfo.labelKey) : area.grade}</Text>
          </View>
          <Text style={styles.areaName} numberOfLines={1}>{t(area.nameKey)}</Text>
          <Text style={styles.availableText}>{t('remainingSeats', { n: availableCount + selectedCount })}</Text>
          {!isMobile && (
            <Pressable onPress={handleOtherArea} style={styles.otherAreaBtn}>
              <Text style={styles.otherAreaText}>{t('otherArea')}</Text>
            </Pressable>
          )}
        </View>
        <CountdownTimer remaining={timer.remaining} style={styles.timer} />
      </View>

      <View style={[styles.body, isMobile && styles.bodyMobile]}>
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

        {/* Right sidebar (desktop) / Bottom bar (mobile) */}
        {isMobile ? (
          <View style={styles.mobileBottomBar}>
            <View style={styles.mobileBottomInfo}>
              <Text style={styles.seatCount}>
                {t('seatCountLabel', { n: booking.seatCount, max: MAX_SEATS })}
              </Text>
              {booking.selectedSeats.length > 0 && (
                <Text style={styles.mobileSelectedText} numberOfLines={1}>
                  {booking.selectedSeats.map((s) => t('seatLabelShort', { row: s.row, col: s.col })).join(', ')}
                </Text>
              )}
            </View>
            <View style={styles.mobileBottomActions}>
              <Pressable onPress={handleOtherArea} style={styles.mobileOtherBtn}>
                <Text style={styles.otherAreaText}>{t('otherArea')}</Text>
              </Pressable>
              <Button
                title={t('selectSeatComplete')}
                onPress={handleComplete}
                disabled={booking.seatCount === 0}
                style={styles.mobileCompleteBtn}
              />
            </View>
          </View>
        ) : (
          <View style={styles.sidebar}>
            <SeatLegend />
            <View style={styles.sidebarDivider} />

            <Text style={styles.sidebarTitle}>{t('selectedSeats')}</Text>
            {booking.selectedSeats.length > 0 ? (
              <View style={styles.selectedList}>
                {booking.selectedSeats.map((s) => (
                  <View key={s.key} style={styles.selectedRow}>
                    <Text style={styles.selectedSeatLabel}>{t('seatLabelShort', { row: s.row, col: s.col })}</Text>
                    <Pressable onPress={() => handleToggleSeat(s)}>
                      <Text style={styles.removeBtn}>x</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noSeatText}>{t('selectSeatHint')}</Text>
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
            <Text style={styles.sidebarTitle}>{t('areaShortcut')}</Text>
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
                      {t(a.nameKey).replace(/^[12][F층] /, '')}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Conflict modal overlay */}
      {conflictModal && (
        <View style={styles.conflictOverlay}>
          <View style={styles.conflictCard}>
            <View style={styles.conflictIcon}>
              <Text style={styles.conflictIconText}>!</Text>
            </View>
            <Text style={styles.conflictTitle}>{t('seatConflictTitle')}</Text>
            <Text style={styles.conflictMessage}>{conflictModal.message}</Text>
            <Text style={styles.conflictHint}>{t('seatConflictHint')}</Text>
            <View style={styles.conflictButtons}>
              <Pressable
                style={styles.conflictBtnPrimary}
                onPress={() => setConflictModal(null)}
              >
                <Text style={styles.conflictBtnPrimaryText}>{t('selectOtherSeat')}</Text>
              </Pressable>
              <Pressable
                style={styles.conflictBtnSecondary}
                onPress={() => {
                  setConflictModal(null);
                  handleOtherArea();
                }}
              >
                <Text style={styles.conflictBtnSecondaryText}>{t('viewOtherArea')}</Text>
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
  topBarMobile: {
    paddingHorizontal: 8,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  topLeftMobile: {
    gap: 6,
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
  bodyMobile: {
    flexDirection: 'column',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
  },
  // Mobile bottom bar
  mobileBottomBar: {
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    padding: 12,
    gap: 8,
  },
  mobileBottomInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mobileSelectedText: {
    fontSize: 12,
    color: THEME.text,
    flex: 1,
    fontFamily: 'NotoSansKR_400Regular',
  },
  mobileBottomActions: {
    flexDirection: 'row',
    gap: 8,
  },
  mobileOtherBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: LAYOUT.borderRadiusSm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileCompleteBtn: {
    flex: 1,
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

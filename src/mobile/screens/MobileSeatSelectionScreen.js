import { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { selectSeat, deselectSeat, startStep, incrementAreaVisits, selectArea } from '../../state/actions';
import { THEME, DIFFICULTY, MAX_SEATS, SEAT_GRADES, ALL_AREAS } from '../../state/constants';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import MobileStepProgress from '../components/MobileStepProgress';
import CountdownTimer from '../../components/CountdownTimer';
import SeatMapGrid from '../../components/SeatMapGrid';
import SeatLegend from '../../components/SeatLegend';
import BotCheckSlider from '../../components/BotCheckSlider';
import BottomSheet from '../components/BottomSheet';
import Button from '../../components/Button';

export default function MobileSeatSelectionScreen() {
  const { difficulty, booking, allSeatMaps, timer, timing, botCheck, mode, dispatch } = useApp();
  const nav = useNavigation();
  const preset = DIFFICULTY[difficulty];
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const [conflictModal, setConflictModal] = useState(null);
  const [showAreaNav, setShowAreaNav] = useState(false);

  const areaMap = allSeatMaps[area?.id] || { seats: {}, rows: 0, cols: 0 };
  const seatMap = areaMap.seats;
  const seatMapMeta = { rows: areaMap.rows, cols: areaMap.cols };

  // Shadow sold tracking
  const shadowSoldRef = useRef(new Set());
  const disappearRef = useRef(null);
  const seatMapRef = useRef(seatMap);

  useEffect(() => {
    seatMapRef.current = seatMap;
  }, [seatMap]);

  useEffect(() => {
    shadowSoldRef.current = new Set();
  }, [area?.id]);

  // Shadow disappear for current area
  useEffect(() => {
    if (Object.keys(seatMap).length === 0 || !area) return;

    const scheduleDisappear = () => {
      const jitter = 0.8 + Math.random() * 0.4;
      const interval = Math.round(preset.seatDisappearInterval * jitter);

      disappearRef.current = setTimeout(() => {
        const currentMap = seatMapRef.current;
        const shadow = shadowSoldRef.current;

        const targetKeys = Object.entries(currentMap)
          .filter(([key, status]) =>
            (status === 'available' || status === 'selected') && !shadow.has(key)
          )
          .map(([key]) => key);

        if (targetKeys.length > 0) {
          const shuffled = [...targetKeys].sort(() => Math.random() - 0.5);
          const percentJitter = 0.8 + Math.random() * 0.4;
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
    const interval = setInterval(() => dispatch({ type: 'TICK_TIMER' }), 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  useEffect(() => {
    if (timer.isRunning && timer.remaining <= 0) {
      dispatch({ type: 'STOP_TIMER' });
      nav.replace('TimeExpired');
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
    booking.selectedSeats.forEach((s) => {
      updates.push({ areaId: area.id, seatId: s.key, status: 'available' });
    });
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
    nav.replace('AreaSelection');
  };

  const handleQuickNav = (targetArea) => {
    if (targetArea.id === area?.id) return;
    clearTimeout(disappearRef.current);
    flushShadowAndClearSeats();
    dispatch(selectArea(targetArea));
    dispatch(incrementAreaVisits());
    setShowAreaNav(false);
  };

  const handleComplete = () => {
    if (booking.seatCount === 0) return;

    const shadow = shadowSoldRef.current;
    const soldSeats = booking.selectedSeats.filter((s) => shadow.has(s.key));

    if (soldSeats.length > 0) {
      const conflictedLabels = soldSeats.map((s) => s.label);
      const updates = [];
      booking.selectedSeats.forEach((s) => {
        if (shadow.has(s.key)) {
          updates.push({ areaId: area.id, seatId: s.key, status: 'sold' });
        }
      });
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
      nav.replace('Complete');
      return;
    }
    dispatch(startStep('Payment'));
    nav.replace('Payment');
  };

  if (botCheck.visible) {
    return <BotCheckSlider onComplete={() => dispatch({ type: 'SET_BOT_CHECK_VISIBLE', payload: false })} />;
  }

  if (!area) return null;

  const availableCount = Object.values(seatMap).filter((s) => s === 'available').length;
  const selectedCount = Object.values(seatMap).filter((s) => s === 'selected').length;

  const areaNavButton = (
    <Pressable onPress={() => setShowAreaNav(true)} style={styles.navBtn} hitSlop={12}>
      <Text style={styles.navBtnText}>{t('areaShortcut')}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <MobileHeader
        title={t(area.nameKey)}
        onBack={handleOtherArea}
        rightAction={areaNavButton}
      />
      <MobileStepProgress currentStep="SeatSelection" />

      {/* Info bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoLeft}>
          <View style={[styles.gradeBadge, { backgroundColor: gradeInfo?.color || THEME.primary }]}>
            <Text style={styles.gradeBadgeText}>{gradeInfo ? t(gradeInfo.labelKey) : area.grade}</Text>
          </View>
          <Text style={styles.remainText}>{t('remainingSeats', { n: availableCount + selectedCount })}</Text>
        </View>
        <CountdownTimer remaining={timer.remaining} />
      </View>

      {/* Seat map */}
      <View style={styles.mapArea}>
        <SeatMapGrid
          seatMap={seatMap}
          rows={seatMapMeta.rows}
          cols={seatMapMeta.cols}
          selectedSeats={booking.selectedSeats}
          onToggleSeat={handleToggleSeat}
        />
      </View>

      {/* Bottom action bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInfo}>
          <Text style={styles.seatCount}>
            {t('seatCountLabel', { n: booking.seatCount, max: MAX_SEATS })}
          </Text>
          {booking.selectedSeats.length > 0 && (
            <Text style={styles.selectedText} numberOfLines={1}>
              {booking.selectedSeats.map((s) => t('seatLabelShort', { row: s.row, col: s.col })).join(', ')}
            </Text>
          )}
        </View>
        <Button
          title={t('selectSeatComplete')}
          onPress={handleComplete}
          disabled={booking.seatCount === 0}
          style={styles.completeBtn}
          textStyle={{ fontSize: 15 }}
        />
      </View>

      {/* Area quick-nav bottom sheet */}
      <BottomSheet visible={showAreaNav} onClose={() => setShowAreaNav(false)} title={t('areaShortcut')}>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.areaNavList}>
          {ALL_AREAS.map((a) => {
            const isCurrent = a.id === area.id;
            const areaGrade = SEAT_GRADES[a.grade];
            const aMap = allSeatMaps[a.id];
            const remaining = aMap ? Object.values(aMap.seats).filter((s) => s === 'available').length : 0;
            return (
              <Pressable
                key={a.id}
                style={[styles.areaNavItem, isCurrent && styles.areaNavCurrent]}
                onPress={() => handleQuickNav(a)}
                disabled={isCurrent}
              >
                <View style={[styles.areaNavDot, { backgroundColor: areaGrade.color }]} />
                <Text style={[styles.areaNavText, isCurrent && styles.areaNavCurrentText]} numberOfLines={1}>
                  {t(a.nameKey)}
                </Text>
                <Text style={styles.areaNavRemain}>
                  {remaining > 0 ? t('remainingSeats', { n: remaining }) : t('soldOut')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>

      {/* Conflict modal */}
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
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  remainText: {
    fontSize: 11,
    color: THEME.danger,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  navBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  navBtnText: {
    fontSize: 12,
    color: THEME.primary,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
  },
  bottomBar: {
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    padding: 12,
    paddingBottom: 24,
    gap: 8,
  },
  bottomInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  seatCount: {
    fontSize: 12,
    color: THEME.primary,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  selectedText: {
    fontSize: 12,
    color: THEME.text,
    flex: 1,
    fontFamily: 'NotoSansKR_400Regular',
  },
  completeBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
  },
  // Area nav bottom sheet
  areaNavList: {
    maxHeight: 300,
  },
  areaNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  areaNavCurrent: {
    backgroundColor: THEME.surfaceLight,
  },
  areaNavDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  areaNavText: {
    flex: 1,
    fontSize: 13,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  areaNavCurrentText: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  areaNavRemain: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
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
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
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
    borderRadius: 8,
    alignItems: 'center',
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
    borderRadius: 8,
    alignItems: 'center',
  },
  conflictBtnSecondaryText: {
    color: THEME.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_400Regular',
  },
});

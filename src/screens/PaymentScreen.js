import { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useIsMobile } from '../utils/responsive';
import { useApp } from '../state/AppContext';
import { setDeliveryMethod, setPaymentMethod, startTimer, startStep } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, SEAT_GRADES, TIMER_TYPES } from '../state/constants';
import { DELIVERY_METHODS, PAYMENT_METHODS } from '../utils/mockData';
import { formatPrice } from '../utils/timeUtils';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CountdownTimer from '../components/CountdownTimer';
import RadioOption from '../components/RadioOption';

export default function PaymentScreen({ navigate }) {
  const isMobile = useIsMobile();
  const { difficulty, booking, timer, timing, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const area = booking.selectedArea;
  const gradeInfo = area ? SEAT_GRADES[area.grade] : null;
  const pricePerSeat = gradeInfo?.price || 0;
  const totalPrice = pricePerSeat * booking.seatCount;

  useEffect(() => {
    dispatch(startTimer(TIMER_TYPES.PAYMENT, preset.paymentTimeLimit));
  }, []);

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

  const handleBack = () => {
    dispatch({ type: 'STOP_TIMER' });
    dispatch(startStep('SeatSelection'));
    dispatch(startTimer(TIMER_TYPES.SEAT_SELECTION, preset.seatTimeLimit));
    navigate('SeatSelection');
  };

  const canPay = booking.deliveryMethod && booking.paymentMethod;

  const handlePay = () => {
    if (!canPay) return;
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'Payment', ms: now - timing.stepStartedAt },
      });
    }
    dispatch({ type: 'STOP_TIMER' });
    navigate('Complete');
  };

  return (
    <View style={styles.container}>
      {/* Top bar with timer */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Pressable onPress={handleBack} style={styles.backBtn}>
            <Text style={styles.backBtnText}>{t('backToSeat')}</Text>
          </Pressable>
          <Text style={styles.topTitle}>{t('payment')}</Text>
        </View>
        <CountdownTimer remaining={timer.remaining} label={t('paymentTimeLimit')} style={styles.timer} />
      </View>

      <View style={[styles.body, isMobile && styles.bodyMobile]}>
        {/* Left: Order + delivery + payment */}
        <ScrollView style={[styles.mainPane, isMobile && styles.mainPaneMobile]} contentContainerStyle={styles.mainContent}>
          {/* Order summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('orderSummary')}</Text>
            <View style={styles.orderCard}>
              {area && (
                <>
                  <View style={styles.orderRow}>
                    <Text style={styles.orderLabel}>{t('orderArea')}</Text>
                    <Text style={styles.orderValue}>{t(area.nameKey)}</Text>
                  </View>
                  <View style={styles.orderRow}>
                    <Text style={styles.orderLabel}>{t('orderGrade')}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={[styles.gradeDot, { backgroundColor: gradeInfo?.color }]} />
                      <Text style={styles.orderValue}>{gradeInfo ? t(gradeInfo.labelKey) : ''}</Text>
                    </View>
                  </View>
                  <View style={styles.orderRow}>
                    <Text style={styles.orderLabel}>{t('orderSeat')}</Text>
                    <Text style={styles.orderValue}>
                      {booking.selectedSeats.map((s) => t('seatLabel', { row: s.row, col: s.col })).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.orderRow}>
                    <Text style={styles.orderLabel}>{t('orderCount')}</Text>
                    <Text style={styles.orderValue}>{t('countUnit', { n: booking.seatCount })}</Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Delivery */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('deliveryMethod')}</Text>
            <View style={styles.radioGroup}>
              {DELIVERY_METHODS.map((dm) => (
                <RadioOption
                  key={dm.id}
                  label={t(dm.labelKey)}
                  selected={booking.deliveryMethod === dm.id}
                  onSelect={() => dispatch(setDeliveryMethod(dm.id))}
                />
              ))}
            </View>
          </View>

          {/* Payment method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('paymentMethod')}</Text>
            <View style={styles.radioGroup}>
              {PAYMENT_METHODS.map((pm) => (
                <RadioOption
                  key={pm.id}
                  label={t(pm.labelKey)}
                  description={pm.descKey ? t(pm.descKey) : ''}
                  selected={booking.paymentMethod === pm.id}
                  onSelect={() => dispatch(setPaymentMethod(pm.id))}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Right: Total + pay button */}
        <View style={[styles.sidebar, isMobile && styles.sidebarMobile]}>
          <Text style={styles.sidebarTitle}>{t('paymentInfo')}</Text>

          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>{t('ticketAmount')}</Text>
              <Text style={styles.priceValue}>{formatPrice(pricePerSeat)} x {booking.seatCount}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View style={styles.priceRow}>
              <Text style={styles.totalLabel}>{t('totalPrice')}</Text>
              <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
            </View>
          </View>

          <Button
            title={t('pay')}
            onPress={handlePay}
            disabled={!canPay}
            style={styles.payBtn}
            textStyle={{ fontSize: 16 }}
          />

          {!canPay && (
            <Text style={styles.payHint}>{t('selectDeliveryAndPayment')}</Text>
          )}
        </View>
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
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
    backgroundColor: THEME.surface,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  topTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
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
  mainPane: {
    flex: 1,
  },
  mainPaneMobile: {
    flex: undefined,
  },
  mainContent: {
    padding: 20,
    gap: 20,
  },
  section: {},
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 10,
    fontFamily: 'NotoSansKR_700Bold',
  },
  orderCard: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  orderLabel: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  orderValue: {
    fontSize: 13,
    color: THEME.text,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  gradeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  radioGroup: {
    gap: 6,
  },
  sidebar: {
    width: LAYOUT.sidebarWidth,
    backgroundColor: THEME.surface,
    borderLeftWidth: 1,
    borderLeftColor: THEME.borderLight,
    padding: 20,
  },
  sidebarMobile: {
    width: '100%',
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
  },
  sidebarTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 16,
    fontFamily: 'NotoSansKR_700Bold',
  },
  priceBreakdown: {
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  priceLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  priceValue: {
    fontSize: 12,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  priceDivider: {
    height: 1,
    backgroundColor: THEME.border,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
  },
  payBtn: {
    width: '100%',
    paddingVertical: 14,
  },
  payHint: {
    fontSize: 11,
    color: THEME.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

import { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { setDeliveryMethod, setPaymentMethod, startTimer, startStep } from '../../state/actions';
import { THEME, DIFFICULTY, SEAT_GRADES, TIMER_TYPES } from '../../state/constants';
import { DELIVERY_METHODS, PAYMENT_METHODS } from '../../utils/mockData';
import { formatPrice } from '../../utils/timeUtils';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import MobileStepProgress from '../components/MobileStepProgress';
import CountdownTimer from '../../components/CountdownTimer';
import RadioOption from '../../components/RadioOption';
import Button from '../../components/Button';

export default function MobilePaymentScreen() {
  const { difficulty, booking, timer, timing, dispatch } = useApp();
  const nav = useNavigation();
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
    const interval = setInterval(() => dispatch({ type: 'TICK_TIMER' }), 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  useEffect(() => {
    if (timer.isRunning && timer.remaining <= 0) {
      dispatch({ type: 'STOP_TIMER' });
      nav.replace('TimeExpired');
    }
  }, [timer.remaining]);

  const handleBack = () => {
    dispatch({ type: 'STOP_TIMER' });
    dispatch(startStep('SeatSelection'));
    dispatch(startTimer(TIMER_TYPES.SEAT_SELECTION, preset.seatTimeLimit));
    nav.replace('SeatSelection');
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
    nav.replace('Complete');
  };

  return (
    <View style={styles.container}>
      <MobileHeader title={t('payment')} onBack={handleBack} />
      <MobileStepProgress currentStep="Payment" />

      {/* Timer bar */}
      <View style={styles.timerBar}>
        <Text style={styles.timerLabel}>{t('paymentTimeLimit')}</Text>
        <CountdownTimer remaining={timer.remaining} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Order summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('orderSummary')}</Text>
          {area && (
            <>
              <InfoRow label={t('orderArea')} value={t(area.nameKey)} />
              <InfoRow
                label={t('orderGrade')}
                value={gradeInfo ? t(gradeInfo.labelKey) : ''}
                dot={gradeInfo?.color}
              />
              <InfoRow
                label={t('orderSeat')}
                value={booking.selectedSeats.map((s) => t('seatLabel', { row: s.row, col: s.col })).join(', ')}
              />
              <InfoRow label={t('orderCount')} value={t('countUnit', { n: booking.seatCount })} />
            </>
          )}
        </View>

        {/* Delivery */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('deliveryMethod')}</Text>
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
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('paymentMethod')}</Text>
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

        {/* Price summary */}
        <View style={styles.card}>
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
      </ScrollView>

      {/* Sticky pay button */}
      <View style={styles.bottomBar}>
        <Button
          title={canPay ? `${t('pay')} ${formatPrice(totalPrice)}` : t('selectDeliveryAndPayment')}
          onPress={handlePay}
          disabled={!canPay}
          style={styles.payBtn}
          textStyle={{ fontSize: 16 }}
        />
      </View>
    </View>
  );
}

function InfoRow({ label, value, dot }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <View style={infoStyles.valueWrap}>
        {dot && <View style={[infoStyles.dot, { backgroundColor: dot }]} />}
        <Text style={infoStyles.value}>{value}</Text>
      </View>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  label: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  value: {
    fontSize: 13,
    color: THEME.text,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
    maxWidth: 180,
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  timerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: THEME.surface,
  },
  timerLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  scroll: { flex: 1 },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 6,
  },
  radioGroup: {
    gap: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  priceLabel: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  priceValue: {
    fontSize: 13,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  priceDivider: {
    height: 1,
    backgroundColor: THEME.border,
    marginVertical: 6,
  },
  totalLabel: {
    fontSize: 15,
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
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    padding: 16,
    paddingBottom: 24,
  },
  payBtn: {
    paddingVertical: 16,
    borderRadius: 12,
  },
});

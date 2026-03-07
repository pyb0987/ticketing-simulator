import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Animated } from 'react-native';
import { useApp } from '../../state/AppContext';
import { startFlow, startStep, selectDate, selectTime } from '../../state/actions';
import { THEME, DIFFICULTY, SEAT_GRADES } from '../../state/constants';
import { MOCK_EVENT, AVAILABLE_DATES, SHOW_TIMES } from '../../utils/mockData';
import { formatPrice } from '../../utils/timeUtils';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import CalendarGrid from '../../components/CalendarGrid';
import RadioOption from '../../components/RadioOption';
import Button from '../../components/Button';

export default function MobileEventDetailScreen() {
  const { difficulty, booking, timing, mode, dispatch } = useApp();
  const nav = useNavigation();
  const preset = DIFFICULTY[difficulty];
  const [countdown, setCountdown] = useState(preset.openCountdown);
  const [isOpen, setIsOpen] = useState(false);
  const intervalRef = useRef(null);

  const { selectedDate, selectedTime } = booking;
  const canBook = isOpen && selectedDate && selectedTime;

  useEffect(() => {
    if (timing.flowStartedAt) {
      dispatch(startStep('EventDetail'));
    }
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setIsOpen(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleBooking = () => {
    if (!canBook) return;
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'EventDetail', ms: now - timing.stepStartedAt },
      });
    }
    if (mode === 'practice') {
      nav.navigate('Complete');
      return;
    }
    dispatch(startStep('Queue'));
    nav.navigate('Queue');
  };

  const event = MOCK_EVENT;
  const grades = Object.entries(SEAT_GRADES);

  return (
    <View style={styles.container}>
      <MobileHeader title={t('eventDetail')} onBack={() => nav.pop()} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Poster */}
        <View style={[styles.poster, { backgroundColor: event.posterColor }]}>
          <View style={styles.posterBadge}>
            <Text style={styles.posterBadgeText}>CONCERT</Text>
          </View>
          <Text style={styles.posterTitle}>{event.title}</Text>
          <Text style={styles.posterArtist}>{event.artist}</Text>
        </View>

        {/* Event info */}
        <View style={styles.infoCard}>
          <InfoRow label={t('venue')} value={t(event.venueKey)} />
          <InfoRow label={t('period')} value={event.dateRange} />
          <InfoRow label={t('runTime')} value={t(event.runTimeKey)} />
          <InfoRow label={t('ageLimit')} value={t(event.ageLimitKey)} />
        </View>

        {/* Prices */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>{t('price')}</Text>
          {grades.map(([key, grade]) => (
            <View key={key} style={styles.priceRow}>
              <View style={[styles.gradeDot, { backgroundColor: grade.color }]} />
              <Text style={styles.gradeLabel}>{t(grade.labelKey)}</Text>
              <Text style={styles.gradePrice}>{formatPrice(grade.price)}</Text>
            </View>
          ))}
        </View>

        {/* Date/Time selection (visible after open) */}
        {isOpen && (
          <>
            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>{t('selectDate')}</Text>
              <CalendarGrid
                year={2026}
                month={4}
                availableDates={AVAILABLE_DATES}
                selectedDate={selectedDate}
                onSelectDate={(date) => dispatch(selectDate(date))}
              />
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>{t('selectTime')}</Text>
              {SHOW_TIMES.map((st) => (
                <RadioOption
                  key={st.id}
                  label={t(st.labelKey)}
                  selected={selectedTime?.id === st.id}
                  onSelect={() => dispatch(selectTime(st))}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Sticky bottom bar */}
      <View style={styles.bottomBar}>
        {!isOpen ? (
          <View style={styles.countdownBar}>
            <Text style={styles.countdownLabel}>{t('ticketOpenCountdown')}</Text>
            <Text style={styles.countdownValue}>{countdown}s</Text>
          </View>
        ) : (
          <Button
            title={canBook ? t('selectSeatBtn') : t('selectDateAndTime')}
            onPress={handleBooking}
            disabled={!canBook}
            style={styles.bookBtn}
            textStyle={{ fontSize: 16 }}
          />
        )}
      </View>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  scroll: { flex: 1 },
  content: { gap: 12, paddingBottom: 100 },

  poster: {
    height: 220,
    justifyContent: 'flex-end',
    padding: 20,
  },
  posterBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  posterBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  posterTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', fontFamily: 'NotoSansKR_700Bold' },
  posterArtist: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontFamily: 'NotoSansKR_400Regular', marginTop: 4 },

  infoCard: {
    backgroundColor: THEME.surface,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: { fontSize: 13, color: THEME.textSecondary, fontFamily: 'NotoSansKR_400Regular' },
  infoValue: { fontSize: 13, color: THEME.text, fontFamily: 'NotoSansKR_400Regular' },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  gradeDot: { width: 10, height: 10, borderRadius: 5 },
  gradeLabel: { flex: 1, fontSize: 13, color: THEME.text, fontFamily: 'NotoSansKR_400Regular' },
  gradePrice: { fontSize: 13, color: THEME.textSecondary, fontFamily: 'NotoSansKR_400Regular' },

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
  countdownBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  countdownLabel: { fontSize: 14, color: THEME.textSecondary, fontFamily: 'NotoSansKR_400Regular' },
  countdownValue: { fontSize: 28, fontWeight: '700', color: THEME.primary, fontFamily: 'NotoSansKR_700Bold', fontVariant: ['tabular-nums'] },
  bookBtn: { paddingVertical: 16, borderRadius: 12 },
});

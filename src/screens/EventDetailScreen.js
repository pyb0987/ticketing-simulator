import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated } from 'react-native';
import { useApp } from '../state/AppContext';
import { startFlow, startStep, selectDate, selectTime } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, SEAT_GRADES } from '../state/constants';
import { MOCK_EVENT, AVAILABLE_DATES, SHOW_TIMES } from '../utils/mockData';
import { formatPrice } from '../utils/timeUtils';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CalendarGrid from '../components/CalendarGrid';
import RadioOption from '../components/RadioOption';

export default function EventDetailScreen({ navigate }) {
  const { difficulty, booking, timing, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const [countdown, setCountdown] = useState(preset.openCountdown);
  const [isOpen, setIsOpen] = useState(false);
  const intervalRef = useRef(null);
  const dropdownAnim = useRef(new Animated.Value(0)).current;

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

  // Animate dropdown when open
  useEffect(() => {
    if (isOpen) {
      Animated.timing(dropdownAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: false,
      }).start();
    }
  }, [isOpen]);

  const handleBooking = () => {
    if (!canBook) return;
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'EventDetail', ms: now - timing.stepStartedAt },
      });
    }
    dispatch(startStep('Queue'));
    navigate('Queue');
  };

  const event = MOCK_EVENT;

  const dropdownHeight = dropdownAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 360],
  });

  const dropdownOpacity = dropdownAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      {/* Top nav */}
      <View style={styles.topNav}>
        <Text style={styles.logo}>TICKET SIM</Text>
        <View style={styles.navLinks}>
          <Text style={styles.navLink} onPress={() => navigate('Home')}>홈</Text>
        </View>
      </View>

      {/* Breadcrumb */}
      <View style={styles.breadcrumb}>
        <View style={styles.breadcrumbInner}>
          <Text style={styles.breadcrumbText}>홈 {'>'} 콘서트 {'>'} {event.title}</Text>
        </View>
      </View>

      {/* Main content: 3-column (poster | info | booking) */}
      <View style={styles.mainContent}>
        <View style={styles.mainInner}>
          {/* Left: Poster */}
          <View style={[styles.poster, { backgroundColor: event.posterColor }]}>
            <Text style={styles.posterTitle}>{event.title}</Text>
            <Text style={styles.posterArtist}>{event.artist}</Text>
            <View style={styles.posterBadge}>
              <Text style={styles.posterBadgeText}>CONCERT</Text>
            </View>
          </View>

          {/* Center: Info */}
          <View style={styles.infoColumn}>
            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.infoTable}>
              <InfoRow label={t('venue')} value={event.venue} />
              <InfoRow label={t('period')} value={event.dateRange} />
              <InfoRow label={t('runTime')} value={event.runTime} />
              <InfoRow label={t('ageLimit')} value={event.ageLimit} />
            </View>

            {/* Price table */}
            <View style={styles.priceTable}>
              <Text style={styles.priceTitle}>{t('price')}</Text>
              {Object.entries(SEAT_GRADES).map(([key, grade]) => (
                <View key={key} style={styles.priceRow}>
                  <View style={[styles.gradeDot, { backgroundColor: grade.color }]} />
                  <Text style={styles.gradeName}>{grade.label}</Text>
                  <Text style={styles.gradePrice}>{formatPrice(grade.price)}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Right: Booking panel */}
          <View style={styles.bookingPanel}>
            <Text style={styles.bookingPanelTitle}>예매하기</Text>
            <View style={styles.bookingDivider} />

            {!isOpen ? (
              <View style={styles.countdownSection}>
                <Text style={styles.countdownLabel}>{t('ticketOpenCountdown')}</Text>
                <Text style={styles.countdownTimer}>
                  {String(Math.floor(countdown / 60)).padStart(2, '0')}:
                  {String(countdown % 60).padStart(2, '0')}
                </Text>
                <Button
                  title={t('ticketOpen')}
                  disabled
                  style={styles.bookBtn}
                  textStyle={{ fontSize: 15 }}
                />
              </View>
            ) : (
              /* After open: dropdown calendar + time + button */
              <View style={styles.openSection}>
                <Animated.View style={[
                  styles.dropdownArea,
                  { maxHeight: dropdownHeight, opacity: dropdownOpacity },
                ]}>
                  {/* Date selection */}
                  <Text style={styles.dtLabel}>{t('selectDate')}</Text>
                  <View style={styles.calendarCard}>
                    <CalendarGrid
                      year={2026}
                      month={4}
                      availableDates={AVAILABLE_DATES}
                      selectedDate={selectedDate}
                      onSelectDate={(date) => dispatch(selectDate(date))}
                    />
                  </View>

                  {/* Time selection */}
                  <Text style={[styles.dtLabel, { marginTop: 12 }]}>{t('selectTime')}</Text>
                  <View style={styles.timeRow}>
                    {SHOW_TIMES.map((st) => (
                      <RadioOption
                        key={st.id}
                        label={st.label}
                        selected={selectedTime?.id === st.id}
                        onSelect={() => dispatch(selectTime(st))}
                      />
                    ))}
                  </View>
                </Animated.View>

                <Button
                  title={t('ticketOpen')}
                  onPress={handleBooking}
                  disabled={!canBook}
                  style={styles.bookBtn}
                  textStyle={{ fontSize: 15 }}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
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
  page: { flex: 1, backgroundColor: THEME.bg },
  pageContent: { minHeight: '100%' },
  topNav: {
    height: 52,
    backgroundColor: '#2C2C34',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
  },
  logo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  navLink: {
    fontSize: 13,
    color: '#CCCCCC',
    fontFamily: 'NotoSansKR_400Regular',
    cursor: 'pointer',
  },
  breadcrumb: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
    paddingVertical: 10,
    paddingHorizontal: 32,
  },
  breadcrumbInner: {
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  breadcrumbText: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  mainContent: {
    paddingVertical: 32,
    paddingHorizontal: 32,
  },
  mainInner: {
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
    flexDirection: 'row',
    gap: 24,
    alignItems: 'flex-start',
  },
  poster: {
    width: 300,
    height: 400,
    borderRadius: LAYOUT.borderRadiusSm,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    flexShrink: 0,
  },
  posterTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR_700Bold',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  posterArtist: {
    fontSize: 13,
    color: '#BBBBBB',
    marginTop: 8,
    fontFamily: 'NotoSansKR_400Regular',
  },
  posterBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: THEME.accent,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 2,
  },
  posterBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  infoColumn: {
    flex: 1,
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: THEME.text,
  },
  infoTable: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
  },
  infoLabel: {
    width: 80,
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  infoValue: {
    flex: 1,
    fontSize: 13,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  priceTable: {
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 14,
  },
  priceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    gap: 8,
  },
  gradeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  gradeName: {
    fontSize: 12,
    color: THEME.text,
    width: 50,
    fontFamily: 'NotoSansKR_400Regular',
  },
  gradePrice: {
    fontSize: 12,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  // Right booking panel
  bookingPanel: {
    width: 260,
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadiusSm,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    padding: 20,
    flexShrink: 0,
  },
  bookingPanelTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    textAlign: 'center',
  },
  bookingDivider: {
    height: 2,
    backgroundColor: THEME.primary,
    marginTop: 10,
    marginBottom: 16,
  },
  countdownSection: {
    alignItems: 'center',
    gap: 12,
  },
  countdownLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  countdownTimer: {
    fontSize: 28,
    fontWeight: '700',
    color: THEME.danger,
    fontFamily: 'NotoSansKR_700Bold',
    fontVariant: ['tabular-nums'],
  },
  openSection: {
    gap: 12,
  },
  dropdownArea: {
    overflow: 'hidden',
    gap: 8,
  },
  dtLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  calendarCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 4,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  timeRow: {
    gap: 4,
  },
  bookBtn: {
    width: '100%',
    paddingVertical: 14,
  },
});

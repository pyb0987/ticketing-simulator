import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../state/AppContext';
import { selectDate, selectTime, startStep } from '../state/actions';
import { THEME, LAYOUT } from '../state/constants';
import { AVAILABLE_DATES, SHOW_TIMES } from '../utils/mockData';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CalendarGrid from '../components/CalendarGrid';
import RadioOption from '../components/RadioOption';

export default function DateSelectionScreen({ navigate }) {
  const { booking, timing, dispatch } = useApp();
  const { selectedDate, selectedTime } = booking;
  const canProceed = selectedDate && selectedTime;

  const handleSelectSeat = () => {
    if (!canProceed) return;
    const now = Date.now();
    if (timing.stepStartedAt) {
      dispatch({
        type: 'RECORD_STEP_TIME',
        payload: { stepName: 'DateSelection', ms: now - timing.stepStartedAt },
      });
    }
    dispatch(startStep('Queue'));
    navigate('Queue');
  };

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        {/* Left: Calendar */}
        <View style={styles.calendarPane}>
          <Text style={styles.paneTitle}>{t('selectDate')}</Text>
          <View style={styles.calendarCard}>
            <CalendarGrid
              year={2026}
              month={4}
              availableDates={AVAILABLE_DATES}
              selectedDate={selectedDate}
              onSelectDate={(date) => dispatch(selectDate(date))}
            />
          </View>
        </View>

        {/* Right: Time + selected info */}
        <View style={styles.rightPane}>
          <Text style={styles.paneTitle}>{t('selectTime')}</Text>
          <View style={styles.timeList}>
            {SHOW_TIMES.map((st) => (
              <RadioOption
                key={st.id}
                label={st.label}
                selected={selectedTime?.id === st.id}
                onSelect={() => dispatch(selectTime(st))}
              />
            ))}
          </View>

          {/* Selection summary */}
          {selectedDate && (
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>선택한 날짜</Text>
              <Text style={styles.summaryValue}>{selectedDate}</Text>
              {selectedTime && (
                <>
                  <Text style={[styles.summaryLabel, { marginTop: 8 }]}>선택한 회차</Text>
                  <Text style={styles.summaryValue}>{selectedTime.label}</Text>
                </>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Bottom bar */}
      <View style={styles.bottom}>
        {!canProceed && (
          <Text style={styles.hintText}>{t('selectDateAndTime')}</Text>
        )}
        <Button
          title={t('selectSeatBtn')}
          onPress={handleSelectSeat}
          disabled={!canProceed}
          style={styles.nextBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: {
    flex: 1,
    flexDirection: 'row',
    padding: 20,
    gap: 20,
  },
  calendarPane: {
    flex: 1,
  },
  rightPane: {
    width: 260,
  },
  paneTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 12,
    fontFamily: 'NotoSansKR_700Bold',
  },
  calendarCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 8,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  timeList: {
    gap: 8,
  },
  summary: {
    marginTop: 20,
    padding: 14,
    backgroundColor: THEME.surfaceLight,
    borderRadius: LAYOUT.borderRadiusSm,
  },
  summaryLabel: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    marginTop: 2,
    fontFamily: 'NotoSansKR_700Bold',
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    backgroundColor: '#FAFAFA',
  },
  hintText: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    flex: 1,
  },
  nextBtn: {
    paddingHorizontal: 40,
  },
});

import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useApp } from '../state/AppContext';
import { setDifficulty, setMode, resetFlow, startFlow, startStep, initStep, selectArea, setSeatMap } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, PRACTICE_STEPS, ALL_AREAS } from '../state/constants';
import { AVAILABLE_DATES, SHOW_TIMES } from '../utils/mockData';
import { generateSeatMap } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import StepCard from '../components/StepCard';

export default function HomeScreen({ navigate }) {
  const { difficulty, dispatch } = useApp();

  const handleStartFull = () => {
    dispatch(resetFlow());
    dispatch(setMode('full'));
    dispatch(startFlow());
    dispatch(startStep('EventDetail'));
    navigate('EventDetail');
  };

  const handlePractice = (route) => {
    dispatch(resetFlow());
    const presetState = {};
    if (route === 'AreaSelection' || route === 'SeatSelection') {
      presetState.booking = {
        selectedDate: AVAILABLE_DATES[0],
        selectedTime: SHOW_TIMES[0],
        selectedArea: route === 'SeatSelection' ? ALL_AREAS[0] : null,
        selectedSeats: [],
        seatCount: 0,
        deliveryMethod: null,
        paymentMethod: null,
      };
      if (route === 'SeatSelection') {
        const preset = DIFFICULTY[difficulty];
        const map = generateSeatMap(ALL_AREAS[0], preset.seatRatio);
        presetState.seatMap = map.seats;
        presetState.seatMapMeta = { rows: map.rows, cols: map.cols };
      }
    }
    dispatch(initStep(route, presetState));
    dispatch(startStep(route));
    navigate(route);
  };

  const difficulties = Object.entries(DIFFICULTY);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      {/* Top nav bar */}
      <View style={styles.topNav}>
        <Text style={styles.logo}>TICKET SIM</Text>
        <Text style={styles.navSubtitle}>인터파크 티켓팅 연습 시뮬레이터</Text>
      </View>

      {/* Hero section */}
      <View style={styles.hero}>
        <View style={styles.heroInner}>
          <Text style={styles.heroTitle}>{t('appTitle')}</Text>
          <Text style={styles.heroDesc}>
            콘서트 티켓팅을 앞두고 실전처럼 연습하세요.{'\n'}
            인터파크 예매 플로우를 그대로 체험할 수 있습니다.
          </Text>
          <View style={styles.heroActions}>
            <Button
              title={t('startSimulation')}
              onPress={handleStartFull}
              style={styles.heroButton}
              textStyle={{ fontSize: 15 }}
            />
          </View>
        </View>
      </View>

      {/* Settings + Practice */}
      <View style={styles.contentArea}>
        {/* Difficulty */}
        <View style={styles.settingsCard}>
          <Text style={styles.cardTitle}>{t('difficulty')}</Text>
          <View style={styles.difficultyRow}>
            {difficulties.map(([key, preset]) => (
              <Pressable
                key={key}
                style={[styles.difficultyBtn, difficulty === key && styles.difficultyBtnActive]}
                onPress={() => dispatch(setDifficulty(key))}
              >
                <Text style={[styles.difficultyText, difficulty === key && styles.difficultyTextActive]}>
                  {preset.label}
                </Text>
                <Text style={styles.difficultyDesc}>
                  {key === 'easy' ? '잔여석 60%' : key === 'normal' ? '잔여석 30%' : '잔여석 10%'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Practice cards */}
        <View style={styles.practiceSection}>
          <Text style={styles.cardTitle}>{t('practiceMode')}</Text>
          <Text style={styles.practiceDesc}>각 단계를 반복 연습할 수 있습니다</Text>
          <View style={styles.practiceGrid}>
            {PRACTICE_STEPS.map((step) => (
              <StepCard
                key={step.route}
                label={t(step.labelKey)}
                route={step.route}
                onPress={() => handlePractice(step.route)}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Ticketing Simulator - 연습용 시뮬레이터 (실제 예매와 무관합니다)</Text>
      </View>
    </ScrollView>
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
    paddingHorizontal: 32,
    gap: 16,
  },
  logo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  navSubtitle: {
    fontSize: 12,
    color: '#AAAAAA',
    fontFamily: 'NotoSansKR_400Regular',
  },
  hero: {
    backgroundColor: THEME.primary,
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  heroInner: {
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 12,
  },
  heroDesc: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 24,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 28,
  },
  heroActions: {
    flexDirection: 'row',
  },
  heroButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
  },
  contentArea: {
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
    padding: 32,
    gap: 32,
  },
  settingsCard: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 16,
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  difficultyBtn: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: LAYOUT.borderRadiusSm,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
  },
  difficultyBtnActive: {
    borderColor: THEME.primary,
    backgroundColor: THEME.surfaceLight,
  },
  difficultyText: {
    fontSize: 15,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 4,
  },
  difficultyTextActive: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  difficultyDesc: {
    fontSize: 11,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
  practiceSection: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  practiceDesc: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 16,
    fontFamily: 'NotoSansKR_400Regular',
  },
  practiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    marginTop: 'auto',
  },
  footerText: {
    fontSize: 12,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

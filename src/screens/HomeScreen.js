import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useApp } from '../state/AppContext';
import { setDifficulty, setLocale, resetFlow, startFlow, startStep, initStep, initAllSeatMaps } from '../state/actions';
import { THEME, LAYOUT, DIFFICULTY, PRACTICE_STEPS, ALL_AREAS } from '../state/constants';
import { AVAILABLE_LOCALES } from '../utils/i18n';
import { generateAllSeatMaps } from '../utils/seatMapGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import StepCard from '../components/StepCard';

export default function HomeScreen({ navigate }) {
  const { difficulty, locale, dispatch } = useApp();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const handleStartFull = () => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    dispatch({ type: 'SET_MODE', payload: 'full' });
    dispatch(startFlow());
    dispatch(startStep('EventDetail'));
    navigate('EventDetail');
  };

  const handlePractice = (route) => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    const presetState = {};
    dispatch(initStep(route, presetState));
    dispatch(startStep(route));
    navigate(route);
  };

  const handleSeatSimulation = (diff) => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    dispatch(setDifficulty(diff));
    const maps = generateAllSeatMaps(ALL_AREAS);
    const presetState = { allSeatMaps: maps };
    dispatch(initStep('SeatSimulation', presetState));
    dispatch(startStep('AreaSelection'));
    navigate('AreaSelection');
  };

  const difficulties = Object.entries(DIFFICULTY);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      {/* Top nav bar */}
      <View style={[styles.topNav, isMobile && styles.topNavMobile]}>
        <Text style={styles.logo}>TICKET SIM</Text>
        {!isMobile && <Text style={styles.navSubtitle}>{t('navSubtitle')}</Text>}
        <View style={styles.navSpacer} />
        <View style={styles.langRow}>
          {AVAILABLE_LOCALES.map((loc) => (
            <Pressable
              key={loc.code}
              style={[styles.langBtn, locale === loc.code && styles.langBtnActive]}
              onPress={() => dispatch(setLocale(loc.code))}
            >
              <Text style={[styles.langText, locale === loc.code && styles.langTextActive]}>
                {loc.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Hero section */}
      <View style={[styles.hero, isMobile && styles.heroMobile]}>
        <View style={styles.heroInner}>
          <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>{t('appTitle')}</Text>
          <Text style={styles.heroDesc}>{t('heroDesc')}</Text>
          <Text style={styles.platformNote}>{t('platformNote')}</Text>
          <View style={styles.heroActions}>
            <Button
              title={t('startSimulation')}
              onPress={handleStartFull}
              style={styles.heroButton}
              textStyle={{ fontSize: 15, color: THEME.primary }}
            />
          </View>
        </View>
      </View>

      {/* Settings + Practice */}
      <View style={[styles.contentArea, isMobile && styles.contentAreaMobile]}>
        {/* Difficulty (for full simulation) */}
        <View style={styles.settingsCard}>
          <Text style={styles.cardTitle}>{t('difficulty')}</Text>
          <Text style={styles.cardDesc}>{t('difficultyApplied')}</Text>
          <View style={[styles.difficultyRow, isMobile && styles.difficultyRowMobile]}>
            {difficulties.map(([key, preset]) => (
              <Pressable
                key={key}
                style={[styles.difficultyBtn, difficulty === key && styles.difficultyBtnActive]}
                onPress={() => dispatch(setDifficulty(key))}
              >
                <Text style={[styles.difficultyText, difficulty === key && styles.difficultyTextActive]}>
                  {t(preset.labelKey)}
                </Text>
                <Text style={styles.difficultyDesc}>
                  {key === 'easy' ? t('diffEasy') : key === 'normal' ? t('diffNormal') : t('diffHard')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Practice cards */}
        <View style={styles.practiceSection}>
          <Text style={styles.cardTitle}>{t('practiceMode')}</Text>
          <Text style={styles.practiceDesc}>{t('practiceDesc')}</Text>

          <View style={[styles.practiceGrid, isMobile && styles.practiceGridMobile]}>
            {PRACTICE_STEPS.map((step) => (
              <StepCard
                key={step.route}
                label={t(step.labelKey)}
                route={step.route}
                onPress={() => handlePractice(step.route)}
              />
            ))}

            {/* Seat Simulation card with inline difficulty */}
            <View style={[styles.simCard, isMobile && styles.simCardMobile]}>
              <View style={styles.simCardHeader}>
                <View style={styles.simIconCircle}>
                  <Text style={styles.simIcon}>#O</Text>
                </View>
                <View style={styles.simTextArea}>
                  <Text style={styles.simLabel}>{t('practiceSeatSimulation')}</Text>
                  <Text style={styles.simDesc}>{t('simDesc')}</Text>
                </View>
              </View>
              <View style={styles.simDiffRow}>
                {difficulties.map(([key, preset]) => (
                  <Pressable
                    key={key}
                    style={({ hovered }) => [
                      styles.simDiffBtn,
                      hovered && styles.simDiffBtnHovered,
                    ]}
                    onPress={() => handleSeatSimulation(key)}
                  >
                    <Text style={styles.simDiffText}>{t('diffStart', { label: t(preset.labelKey) })}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('footerNotice')}</Text>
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
  topNavMobile: {
    paddingHorizontal: 12,
    gap: 8,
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
  navSpacer: { flex: 1 },
  langRow: {
    flexDirection: 'row',
    gap: 4,
  },
  langBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  langBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  langText: {
    fontSize: 12,
    color: '#888888',
  },
  langTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  hero: {
    backgroundColor: THEME.primary,
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  heroMobile: {
    paddingVertical: 28,
    paddingHorizontal: 16,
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
  heroTitleMobile: {
    fontSize: 24,
  },
  heroDesc: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 24,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 8,
  },
  platformNote: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 24,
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
  contentAreaMobile: {
    padding: 12,
    gap: 16,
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
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 16,
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  difficultyRowMobile: {
    flexDirection: 'column',
    gap: 8,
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
  practiceGridMobile: {
    flexDirection: 'column',
  },
  // Seat Simulation card
  simCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    width: '48%',
  },
  simCardMobile: {
    width: '100%',
  },
  simCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  simIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simIcon: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.primary,
  },
  simTextArea: {
    flex: 1,
  },
  simLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  simDesc: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
    fontFamily: 'NotoSansKR_400Regular',
  },
  simDiffRow: {
    flexDirection: 'row',
    gap: 6,
  },
  simDiffBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: LAYOUT.borderRadiusSm,
    borderWidth: 1,
    borderColor: THEME.primary,
    alignItems: 'center',
    cursor: 'pointer',
  },
  simDiffBtnHovered: {
    backgroundColor: THEME.surfaceLight,
  },
  simDiffText: {
    fontSize: 11,
    color: THEME.primary,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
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

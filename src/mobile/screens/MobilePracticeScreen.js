import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { resetFlow, setDifficulty, startStep, initStep, initAllSeatMaps } from '../../state/actions';
import { THEME, DIFFICULTY, PRACTICE_STEPS, ALL_AREAS } from '../../state/constants';
import { generateAllSeatMaps } from '../../utils/seatMapGenerator';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';

export default function MobilePracticeScreen() {
  const { difficulty, dispatch } = useApp();
  const nav = useNavigation();
  const difficulties = Object.entries(DIFFICULTY);

  const handlePractice = (route) => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    dispatch(initStep(route, {}));
    dispatch(startStep(route));
    nav.navigate(route);
  };

  const handleSeatSimulation = (diff) => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    dispatch(setDifficulty(diff));
    const maps = generateAllSeatMaps(ALL_AREAS);
    dispatch(initStep('SeatSimulation', { allSeatMaps: maps }));
    dispatch(startStep('AreaSelection'));
    nav.navigate('AreaSelection');
  };

  return (
    <View style={styles.container}>
      <MobileHeader title={t('practiceMode')} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.desc}>{t('practiceDesc')}</Text>

        {/* Practice steps */}
        {PRACTICE_STEPS.map((step) => (
          <Pressable
            key={step.route}
            style={styles.card}
            onPress={() => handlePractice(step.route)}
          >
            <View style={styles.cardIcon}>
              <Text style={styles.cardIconText}>
                {step.route === 'EventDetail' ? '>>' : step.route === 'Captcha' ? 'Aa' : 'O'}
              </Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{t(step.labelKey)}</Text>
            </View>
            <Text style={styles.arrow}>{'>'}</Text>
          </Pressable>
        ))}

        {/* Seat simulation */}
        <View style={styles.simSection}>
          <Text style={styles.simTitle}>{t('practiceSeatSimulation')}</Text>
          <Text style={styles.simDesc}>{t('simDesc')}</Text>
          <View style={styles.simDiffRow}>
            {difficulties.map(([key, preset]) => (
              <Pressable
                key={key}
                style={styles.simDiffBtn}
                onPress={() => handleSeatSimulation(key)}
              >
                <Text style={styles.simDiffText}>
                  {t('diffStart', { label: t(preset.labelKey) })}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  desc: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.primary,
  },
  cardText: { flex: 1 },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  arrow: {
    fontSize: 18,
    color: THEME.textLight,
    fontWeight: '700',
  },
  simSection: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  simTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  simDesc: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  simDiffRow: {
    flexDirection: 'row',
    gap: 8,
  },
  simDiffBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.primary,
    alignItems: 'center',
  },
  simDiffText: {
    fontSize: 12,
    color: THEME.primary,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { resetFlow, startFlow, startStep, setDifficulty } from '../../state/actions';
import { THEME, DIFFICULTY } from '../../state/constants';
import { MOCK_EVENT } from '../../utils/mockData';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import Button from '../../components/Button';

export default function MobileHomeScreen() {
  const { difficulty, dispatch } = useApp();
  const nav = useNavigation();

  const handleStart = () => {
    dispatch(resetFlow());
    dispatch({ type: 'CLEAR_PRACTICE_STATS' });
    dispatch({ type: 'SET_MODE', payload: 'full' });
    dispatch(startFlow());
    dispatch(startStep('EventDetail'));
    nav.navigate('EventDetail');
  };

  const event = MOCK_EVENT;
  const difficulties = Object.entries(DIFFICULTY);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {/* Featured event card */}
      <Pressable style={[styles.eventCard, { backgroundColor: event.posterColor }]} onPress={handleStart}>
        <View style={styles.eventBadge}>
          <Text style={styles.eventBadgeText}>CONCERT</Text>
        </View>
        <Text style={styles.eventTitle}>{event.title}</Text>
        <Text style={styles.eventArtist}>{event.artist}</Text>
        <View style={styles.eventCta}>
          <Text style={styles.eventCtaText}>{t('bookNow')}</Text>
        </View>
      </Pressable>

      {/* Difficulty selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('difficulty')}</Text>
        <Text style={styles.diffNote}>{t('difficultyApplied')}</Text>
        <View style={styles.diffRow}>
          {difficulties.map(([key, preset]) => (
            <Pressable
              key={key}
              style={[styles.diffPill, difficulty === key && styles.diffPillActive]}
              onPress={() => dispatch(setDifficulty(key))}
            >
              <Text style={[styles.diffText, difficulty === key && styles.diffTextActive]}>
                {t(preset.labelKey)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Quick start button */}
      <Button
        title={t('startSimulation')}
        onPress={handleStart}
        style={styles.startBtn}
        textStyle={{ fontSize: 16 }}
      />

      {/* Platform note */}
      <View style={styles.platformCard}>
        <Text style={styles.platformText}>{t('platformNote')}</Text>
      </View>

      {/* Event info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>{t('featuredEvent')}</Text>
        <InfoRow label={t('venue')} value={t(event.venueKey)} />
        <InfoRow label={t('period')} value={event.dateRange} />
        <InfoRow label={t('runTime')} value={t(event.runTimeKey)} />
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
  content: { padding: 16, gap: 16, paddingBottom: 32 },

  eventCard: {
    borderRadius: 16,
    padding: 24,
    minHeight: 200,
    justifyContent: 'flex-end',
  },
  eventBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  eventBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  eventTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR_700Bold',
    marginBottom: 4,
  },
  eventArtist: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'NotoSansKR_400Regular',
    marginBottom: 16,
  },
  eventCta: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  eventCtaText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
  },

  section: { gap: 8 },
  diffNote: {
    fontSize: 11,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  diffRow: {
    flexDirection: 'row',
    gap: 8,
  },
  diffPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    backgroundColor: THEME.surface,
  },
  diffPillActive: {
    borderColor: THEME.primary,
    backgroundColor: THEME.surfaceLight,
  },
  diffText: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  diffTextActive: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },

  startBtn: {
    paddingVertical: 16,
    borderRadius: 12,
  },

  platformCard: {
    backgroundColor: THEME.surfaceLight,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  platformText: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  infoTitle: {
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
  infoLabel: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  infoValue: {
    fontSize: 13,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { setLocale, setDifficulty } from '../../state/actions';
import { THEME, DIFFICULTY } from '../../state/constants';
import { AVAILABLE_LOCALES, t } from '../../utils/i18n';
import MobileHeader from '../navigation/MobileHeader';

export default function MobileSettingsScreen() {
  const { locale, difficulty, dispatch } = useApp();
  const difficulties = Object.entries(DIFFICULTY);

  return (
    <View style={styles.container}>
      <MobileHeader title={t('settings')} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Language */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('language')}</Text>
          <View style={styles.optionGroup}>
            {AVAILABLE_LOCALES.map((loc) => (
              <Pressable
                key={loc.code}
                style={[styles.option, locale === loc.code && styles.optionActive]}
                onPress={() => dispatch(setLocale(loc.code))}
              >
                <Text style={[styles.optionText, locale === loc.code && styles.optionTextActive]}>
                  {loc.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Difficulty */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('difficulty')}</Text>
          <View style={styles.optionGroup}>
            {difficulties.map(([key, preset]) => (
              <Pressable
                key={key}
                style={[styles.option, difficulty === key && styles.optionActive]}
                onPress={() => dispatch(setDifficulty(key))}
              >
                <Text style={[styles.optionText, difficulty === key && styles.optionTextActive]}>
                  {t(preset.labelKey)}
                </Text>
                <Text style={styles.optionDesc}>
                  {key === 'easy' ? t('diffEasy') : key === 'normal' ? t('diffNormal') : t('diffHard')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>{t('footerNotice')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  content: { padding: 16, gap: 24, paddingBottom: 32 },
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  optionGroup: { gap: 8 },
  option: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.borderLight,
  },
  optionActive: {
    borderColor: THEME.primary,
    backgroundColor: THEME.surfaceLight,
  },
  optionText: {
    fontSize: 15,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  optionTextActive: {
    color: THEME.primary,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  optionDesc: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
    fontFamily: 'NotoSansKR_400Regular',
  },
  footer: {
    fontSize: 12,
    color: THEME.textLight,
    textAlign: 'center',
    fontFamily: 'NotoSansKR_400Regular',
    marginTop: 16,
  },
});

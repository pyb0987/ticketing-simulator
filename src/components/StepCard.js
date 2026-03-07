import { Pressable, Text, StyleSheet, View, useWindowDimensions } from 'react-native';
import { THEME, LAYOUT } from '../state/constants';
import { t } from '../utils/i18n';

const STEP_ICONS = {
  EventDetail: '>>',
  Captcha: 'Aa',
  SeatDrill: 'O',
};

const STEP_DESC_KEYS = {
  EventDetail: 'stepDescEventDetail',
  Captcha: 'stepDescCaptcha',
  SeatDrill: 'stepDescSeatDrill',
};

export default function StepCard({ label, route, onPress }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  return (
    <Pressable
      style={({ pressed, hovered }) => [
        styles.card,
        isMobile && styles.cardMobile,
        hovered && styles.hovered,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>{STEP_ICONS[route] || '?'}</Text>
      </View>
      <View style={styles.textArea}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.desc}>{STEP_DESC_KEYS[route] ? t(STEP_DESC_KEYS[route]) : ''}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.borderLight,
    gap: 14,
    width: '48%',
    cursor: 'pointer',
  },
  cardMobile: {
    width: '100%',
  },
  hovered: {
    borderColor: THEME.primary,
    backgroundColor: THEME.surfaceLight,
  },
  pressed: {
    opacity: 0.85,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.primary,
  },
  textArea: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  desc: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

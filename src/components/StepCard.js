import { Pressable, Text, StyleSheet, View } from 'react-native';
import { THEME, LAYOUT } from '../state/constants';

const STEP_ICONS = {
  EventDetail: '>>',
  Captcha: 'Aa',
  AreaSelection: '#',
  SeatSelection: 'O',
};

const STEP_DESCS = {
  EventDetail: '카운트다운 후 빠르게 클릭',
  Captcha: '보안문자 빠르게 입력',
  AreaSelection: '빈 구역 빨리 찾기',
  SeatSelection: '빈 좌석 빨리 찾아 클릭',
};

export default function StepCard({ label, route, onPress }) {
  return (
    <Pressable
      style={({ pressed, hovered }) => [
        styles.card,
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
        <Text style={styles.desc}>{STEP_DESCS[route] || ''}</Text>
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

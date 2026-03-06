import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { THEME, LAYOUT } from '../state/constants';

export default function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
  textStyle,
}) {
  const bgColor = disabled || loading
    ? THEME.disabledBg
    : variant === 'secondary'
      ? THEME.surface
      : THEME.primary;

  const txtColor = disabled || loading
    ? THEME.disabled
    : variant === 'secondary'
      ? THEME.primary
      : '#FFFFFF';

  const borderStyle = variant === 'secondary'
    ? { borderWidth: 1, borderColor: THEME.primary }
    : {};

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed, hovered }) => [
        styles.button,
        { backgroundColor: bgColor },
        borderStyle,
        hovered && !disabled && styles.hovered,
        pressed && !disabled && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={txtColor} size="small" />
      ) : (
        <Text style={[styles.text, { color: txtColor }, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: LAYOUT.borderRadiusSm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    cursor: 'pointer',
  },
  hovered: {
    opacity: 0.9,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

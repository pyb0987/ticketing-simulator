import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME, MOBILE_LAYOUT } from '../../state/constants';

export default function MobileHeader({ title, onBack, rightAction, transparent = false }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      styles.container,
      !transparent && styles.solid,
      { paddingTop: insets.top },
    ]}>
      <View style={styles.inner}>
        {onBack ? (
          <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
            <Text style={styles.backIcon}>{'<'}</Text>
          </Pressable>
        ) : (
          <View style={styles.placeholder} />
        )}

        <Text style={[styles.title, transparent && styles.titleWhite]} numberOfLines={1}>
          {title}
        </Text>

        {rightAction || <View style={styles.placeholder} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
  },
  solid: {
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderLight,
  },
  inner: {
    height: MOBILE_LAYOUT.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  backBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.text,
  },
  placeholder: {
    width: 48,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  titleWhite: {
    color: '#FFFFFF',
  },
});

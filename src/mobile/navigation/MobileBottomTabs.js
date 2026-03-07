import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME, MOBILE_LAYOUT } from '../../state/constants';
import { t } from '../../utils/i18n';

const TABS = [
  { id: 'home', icon: '\u2302', labelKey: 'home' },
  { id: 'practice', icon: '\u25CE', labelKey: 'practiceMode' },
  { id: 'settings', icon: '\u2699', labelKey: 'settings' },
];

export default function MobileBottomTabs({ activeTab, onTabPress }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            style={styles.tab}
            onPress={() => onTabPress(tab.id)}
          >
            <Text style={[styles.icon, isActive && styles.iconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
  },
  tab: {
    flex: 1,
    height: MOBILE_LAYOUT.bottomTabHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  icon: {
    fontSize: 20,
    color: THEME.textLight,
  },
  iconActive: {
    color: THEME.primary,
  },
  label: {
    fontSize: 10,
    color: THEME.textLight,
    fontFamily: 'NotoSansKR_400Regular',
  },
  labelActive: {
    color: THEME.primary,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

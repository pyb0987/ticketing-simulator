import { Pressable, View, Text, StyleSheet } from 'react-native';
import { THEME, LAYOUT } from '../state/constants';

export default function RadioOption({ label, description, selected, onSelect }) {
  return (
    <Pressable
      onPress={onSelect}
      style={({ hovered }) => [
        styles.container,
        selected && styles.selectedContainer,
        hovered && !selected && styles.hoveredContainer,
      ]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioInner} />}
      </View>
      <View style={styles.content}>
        <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: LAYOUT.borderRadiusSm,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    gap: 10,
    cursor: 'pointer',
  },
  hoveredContainer: {
    borderColor: THEME.primaryLight,
    backgroundColor: '#FAFAFE',
  },
  selectedContainer: {
    borderColor: THEME.primary,
    backgroundColor: THEME.surfaceLight,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: THEME.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: THEME.primary,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    color: THEME.text,
    fontFamily: 'NotoSansKR_400Regular',
  },
  labelSelected: {
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  description: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
});

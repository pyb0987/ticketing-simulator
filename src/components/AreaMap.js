import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useScreenWidth } from '../utils/responsive';
import { THEME, SEAT_GRADES, LAYOUT } from '../state/constants';
import { t } from '../utils/i18n';

export default function AreaMap({ areas, onSelectArea }) {
  const screenWidth = useScreenWidth();
  const isMobile = screenWidth < 768;
  // On mobile, use nearly full screen width; on desktop, use popup width minus sidebar
  const maxAvailable = isMobile
    ? screenWidth - 32
    : LAYOUT.popupWidth - LAYOUT.sidebarWidth - 64;
  const mapWidth = Math.min(520, maxAvailable);
  const mapHeight = mapWidth * 0.85;

  return (
    <View style={[styles.container, { width: mapWidth, height: mapHeight }]}>
      {/* Stage */}
      <View style={[styles.stage, { width: mapWidth * 0.45, left: mapWidth * 0.275, top: mapHeight * 0.02 }]}>
        <Text style={styles.stageText}>{t('stage')}</Text>
      </View>

      {/* Floor labels */}
      <Text style={[styles.floorLabel, { top: mapHeight * 0.32, left: 4 }]}>{t('floor1')}</Text>
      <Text style={[styles.floorLabel, { top: mapHeight * 0.70, left: 4 }]}>{t('floor2')}</Text>

      {/* Area blocks */}
      {areas.map((area) => {
        const { position } = area;
        const gradeInfo = SEAT_GRADES[area.grade];
        const isSoldOut = area.soldOut;

        return (
          <Pressable
            key={area.id}
            style={({ hovered }) => [
              styles.areaBlock,
              {
                left: position.x * mapWidth,
                top: position.y * mapHeight,
                width: position.w * mapWidth,
                height: position.h * mapHeight,
                backgroundColor: isSoldOut ? THEME.disabledBg : gradeInfo.color + '20',
                borderColor: isSoldOut ? THEME.disabled : gradeInfo.color,
              },
              hovered && styles.areaHovered,
            ]}
            onPress={() => onSelectArea(area)}
          >
            <Text style={[styles.areaName, isSoldOut && styles.soldOutText]} numberOfLines={1}>
              {t(area.nameKey).replace(/^[12][F층] /, '')}
            </Text>
            <Text style={[
              styles.areaRemaining,
              { color: isSoldOut ? THEME.disabled : gradeInfo.color },
            ]}>
              {isSoldOut ? t('soldOut') : t('remaining', { n: area.remaining })}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: LAYOUT.borderRadiusSm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  stage: {
    position: 'absolute',
    height: 30,
    backgroundColor: '#333',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stageText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  floorLabel: {
    position: 'absolute',
    fontSize: 10,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  areaBlock: {
    position: 'absolute',
    borderWidth: 1.5,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    cursor: 'pointer',
  },
  areaHovered: {
    opacity: 0.8,
    borderWidth: 2.5,
  },
  areaName: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  areaRemaining: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  soldOutText: {
    color: THEME.disabled,
  },
});

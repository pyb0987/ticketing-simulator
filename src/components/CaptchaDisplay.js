import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Renders a distorted captcha text visually.
 * All random values are memoized per text+style to avoid re-render flicker.
 */
export default function CaptchaDisplay({ text, captchaStyle }) {
  // Memoize all random visual params based on text (changes only on refresh)
  const { noiseLines, charStyles } = useMemo(() => {
    const lines = Array.from({ length: captchaStyle.noiseLines }, (_, i) => ({
      key: `line-${i}`,
      top: `${15 + Math.random() * 70}%`,
      left: `${Math.random() * 20}%`,
      width: `${60 + Math.random() * 40}%`,
      rotation: (Math.random() - 0.5) * 30,
      color: `hsl(${Math.random() * 360}, 30%, 70%)`,
    }));

    const chars = text.split('').map((char, i) => ({
      char,
      key: `${i}-${char}`,
      rotation: (Math.random() - 0.5) * 25,
      yOffset: (Math.random() - 0.5) * 10,
      fontSize: captchaStyle.fontSize + (Math.random() - 0.5) * 6,
    }));

    return { noiseLines: lines, charStyles: chars };
  }, [text, captchaStyle.noiseLines, captchaStyle.fontSize]);

  return (
    <View style={[styles.container, { backgroundColor: captchaStyle.bgColor }]}>
      {/* Noise lines */}
      {noiseLines.map((line) => (
        <View
          key={line.key}
          style={[
            styles.noiseLine,
            {
              top: line.top,
              left: line.left,
              width: line.width,
              transform: [{ rotate: `${line.rotation}deg` }],
              backgroundColor: line.color,
            },
          ]}
        />
      ))}

      {/* Characters */}
      <View style={styles.charRow}>
        {charStyles.map((cs) => (
          <Text
            key={cs.key}
            style={[
              styles.char,
              {
                color: captchaStyle.textColor,
                fontSize: cs.fontSize,
                transform: [{ rotate: `${cs.rotation}deg` }, { translateY: cs.yOffset }],
              },
            ]}
          >
            {cs.char}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  noiseLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
  },
  charRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 1,
  },
  char: {
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
    letterSpacing: 2,
  },
});

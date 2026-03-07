import { useState, useRef } from 'react';
import { View, Text, StyleSheet, PanResponder, Animated } from 'react-native';
import { THEME, LAYOUT } from '../state/constants';
import { t } from '../utils/i18n';

const TRACK_WIDTH = 280;
const THUMB_SIZE = 48;
const COMPLETE_THRESHOLD = TRACK_WIDTH - THUMB_SIZE - 10;

export default function BotCheckSlider({ onComplete }) {
  const [completed, setCompleted] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        const x = Math.max(0, Math.min(gestureState.dx, TRACK_WIDTH - THUMB_SIZE));
        translateX.setValue(x);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx >= COMPLETE_THRESHOLD) {
          setCompleted(true);
          Animated.spring(translateX, {
            toValue: TRACK_WIDTH - THUMB_SIZE,
            useNativeDriver: false,
          }).start(() => {
            setTimeout(onComplete, 500);
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>{t('botCheckTitle')}</Text>
        <Text style={styles.instruction}>
          {completed ? t('botCheckComplete') : t('botCheckInstruction')}
        </Text>

        <View style={styles.track}>
          <Animated.View
            style={[styles.fillTrack, { width: Animated.add(translateX, THUMB_SIZE / 2) }]}
          />
          <Animated.View
            style={[styles.thumb, { transform: [{ translateX }] }]}
            {...panResponder.panHandlers}
          >
            <Text style={styles.thumbText}>{completed ? 'O' : '>'}</Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '90%',
    maxWidth: 340,
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
    userSelect: 'none',
  },
  instruction: {
    fontSize: 14,
    color: THEME.textSecondary,
    marginBottom: 24,
    fontFamily: 'NotoSansKR_400Regular',
    userSelect: 'none',
  },
  track: {
    width: TRACK_WIDTH,
    height: THUMB_SIZE,
    backgroundColor: THEME.disabledBg,
    borderRadius: THUMB_SIZE / 2,
    justifyContent: 'center',
    overflow: 'hidden',
    userSelect: 'none',
  },
  fillTrack: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: THEME.success + '30',
    borderRadius: THUMB_SIZE / 2,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  thumbText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    userSelect: 'none',
  },
});

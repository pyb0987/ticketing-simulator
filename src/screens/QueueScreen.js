import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { startStep } from '../state/actions';
import { THEME, DIFFICULTY } from '../state/constants';
import { t } from '../utils/i18n';
import { formatNumber } from '../utils/timeUtils';

export default function QueueScreen({ navigate }) {
  const { difficulty, timing, dispatch } = useApp();
  const preset = DIFFICULTY[difficulty];
  const [position, setPosition] = useState(preset.queueLength);
  const [ready, setReady] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    const decrement = Math.max(1, Math.floor(preset.queueLength / 30));
    intervalRef.current = setInterval(() => {
      setPosition((prev) => {
        const next = prev - decrement - Math.floor(Math.random() * decrement * 0.3);
        if (next <= 0) {
          clearInterval(intervalRef.current);
          setReady(true);
          return 0;
        }
        return next;
      });
    }, 200);
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (ready) {
      const timeout = setTimeout(() => {
        const now = Date.now();
        if (timing.stepStartedAt) {
          dispatch({
            type: 'RECORD_STEP_TIME',
            payload: { stepName: 'Queue', ms: now - timing.stepStartedAt },
          });
        }
        dispatch(startStep('Captcha'));
        navigate('Captcha');
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [ready]);

  const estimatedMinutes = Math.max(1, Math.ceil(position / (preset.queueLength / 3)));

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {ready ? (
          <>
            <View style={styles.readyCircle}>
              <Text style={styles.readyCheck}>{'>'}</Text>
            </View>
            <Text style={styles.readyText}>{t('queueReady')}</Text>
          </>
        ) : (
          <>
            <Text style={styles.queueTitle}>{t('queueWaiting')}</Text>
            <Text style={styles.queueDesc}>{t('queueWaitingDesc')}</Text>

            <View style={styles.positionBox}>
              <Text style={styles.positionLabel}>{t('queuePosition')}</Text>
              <Text style={styles.positionNumber}>{formatNumber(position)}<Text style={styles.positionUnit}>{t('queuePositionUnit')}</Text></Text>
            </View>

            <Text style={styles.waitTime}>
              {t('queueWait')}: {t('queueMinutes', { min: estimatedMinutes })}
            </Text>

            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${Math.max(3, (1 - position / preset.queueLength) * 100)}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {Math.round((1 - position / preset.queueLength) * 100)}%
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  queueTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  queueDesc: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 32,
    fontFamily: 'NotoSansKR_400Regular',
  },
  positionBox: {
    alignItems: 'center',
    marginBottom: 16,
  },
  positionLabel: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 4,
    fontFamily: 'NotoSansKR_400Regular',
  },
  positionNumber: {
    fontSize: 52,
    fontWeight: '700',
    color: THEME.primary,
    fontFamily: 'NotoSansKR_700Bold',
    fontVariant: ['tabular-nums'],
  },
  positionUnit: {
    fontSize: 20,
    fontWeight: '400',
    color: THEME.textSecondary,
  },
  waitTime: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 24,
    fontFamily: 'NotoSansKR_400Regular',
  },
  progressBar: {
    width: '100%',
    maxWidth: 320,
    height: 8,
    backgroundColor: THEME.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: THEME.primary,
    marginTop: 6,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  readyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: THEME.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  readyCheck: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  readyText: {
    fontSize: 22,
    fontWeight: '700',
    color: THEME.success,
    fontFamily: 'NotoSansKR_700Bold',
  },
});

import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { startStep } from '../state/actions';
import { THEME, LAYOUT } from '../state/constants';
import { generateCaptchaText, validateCaptcha, generateCaptchaStyle } from '../utils/captchaGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CaptchaDisplay from '../components/CaptchaDisplay';

export default function CaptchaScreen({ navigate }) {
  const { timing, mode, practiceStats, dispatch } = useApp();
  const [captchaText, setCaptchaText] = useState(() => generateCaptchaText());
  const [captchaStyle, setCaptchaStyle] = useState(() => generateCaptchaStyle());
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [lastTime, setLastTime] = useState(null);
  const [wrongFlash, setWrongFlash] = useState(false);
  const attemptStartRef = useRef(Date.now());
  const inputRef = useRef(null);
  const isPractice = mode === 'practice';
  const stats = practiceStats.Captcha || [];

  const refreshCaptcha = useCallback(() => {
    setCaptchaText(generateCaptchaText());
    setCaptchaStyle(generateCaptchaStyle());
    setInput('');
    setError(false);
  }, []);

  // Auto-focus input on mount and after refresh
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [captchaText]);

  const handleSubmit = () => {
    if (input.length === 0) return;

    if (validateCaptcha(input, captchaText)) {
      if (isPractice) {
        const elapsed = Date.now() - attemptStartRef.current;
        dispatch({ type: 'RECORD_PRACTICE_ATTEMPT', payload: { step: 'Captcha', ms: elapsed } });
        setLastTime(elapsed);
        setError(false);
        // Brief flash, then regenerate
        setTimeout(() => {
          refreshCaptcha();
          attemptStartRef.current = Date.now();
          setLastTime(null);
        }, 800);
        return;
      }
      const now = Date.now();
      if (timing.stepStartedAt) {
        dispatch({
          type: 'RECORD_STEP_TIME',
          payload: { stepName: 'Captcha', ms: now - timing.stepStartedAt },
        });
      }
      dispatch(startStep('AreaSelection'));
      navigate('AreaSelection');
    } else {
      setError(true);
      if (isPractice) {
        setWrongFlash(true);
        setTimeout(() => setWrongFlash(false), 800);
        attemptStartRef.current = Date.now();
      }
      refreshCaptcha();
    }
  };

  const avgMs = stats.length > 0
    ? stats.reduce((sum, a) => sum + a.ms, 0) / stats.length
    : 0;
  const bestMs = stats.length > 0
    ? Math.min(...stats.map((a) => a.ms))
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{t('captcha')}</Text>
          <Text style={styles.instruction}>{t('captchaInstruction')}</Text>

          <View style={styles.captchaRow}>
            <CaptchaDisplay text={captchaText} captchaStyle={captchaStyle} />
            <Pressable onPress={() => { refreshCaptcha(); if (isPractice) attemptStartRef.current = Date.now(); }} style={styles.refreshBtn}>
              <Text style={styles.refreshIcon}>↻</Text>
            </Pressable>
          </View>

          {error && <Text style={styles.errorText}>{t('captchaError')}</Text>}
          {isPractice && wrongFlash && (
            <Text style={styles.wrongText}>{t('wrongAnswer')}</Text>
          )}
          {isPractice && lastTime !== null && (
            <Text style={styles.successText}>{'✓ ' + (lastTime / 1000).toFixed(2) + 's'}</Text>
          )}

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={input}
              onChangeText={(text) => {
                setInput(text);
                setError(false);
              }}
              placeholder={t('captchaPlaceholder')}
              placeholderTextColor={THEME.textLight}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={6}
              onSubmitEditing={handleSubmit}
              editable={lastTime === null}
            />
            <Button
              title={t('confirm')}
              onPress={handleSubmit}
              disabled={input.length === 0 || lastTime !== null}
              style={styles.submitBtn}
            />
          </View>
        </View>

        {/* Practice stats */}
        {isPractice && stats.length > 0 && (
          <View style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{t('roundCount', { n: stats.length })}</Text>
                <Text style={styles.statLabel}>{t('practiceAttempts')}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{t('seconds', { n: (avgMs / 1000).toFixed(1) })}</Text>
                <Text style={styles.statLabel}>{t('practiceAvg')}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: THEME.primary }]}>{t('seconds', { n: (bestMs / 1000).toFixed(1) })}</Text>
                <Text style={styles.statLabel}>{t('practiceBest')}</Text>
              </View>
            </View>
            {/* Recent attempts */}
            <View style={styles.recentList}>
              {stats.slice(-5).reverse().map((a, i) => (
                <Text key={i} style={styles.recentItem}>
                  #{stats.length - i}{'  '}{(a.ms / 1000).toFixed(2)}s
                </Text>
              ))}
            </View>
          </View>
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
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 32,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 6,
    fontFamily: 'NotoSansKR_700Bold',
  },
  instruction: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 20,
    fontFamily: 'NotoSansKR_400Regular',
  },
  captchaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshIcon: {
    fontSize: 18,
    color: THEME.textSecondary,
  },
  errorText: {
    fontSize: 12,
    color: THEME.danger,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_400Regular',
  },
  wrongText: {
    fontSize: 14,
    color: THEME.danger,
    fontWeight: '700',
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  successText: {
    fontSize: 14,
    color: THEME.success,
    fontWeight: '700',
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 8,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: LAYOUT.borderRadiusSm,
    paddingHorizontal: 14,
    fontSize: 18,
    color: THEME.text,
    backgroundColor: '#FAFAFA',
    textAlign: 'center',
    letterSpacing: 4,
    fontFamily: 'NotoSansKR_400Regular',
  },
  submitBtn: {
    paddingHorizontal: 24,
  },
  // Stats
  statsCard: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    width: '100%',
    maxWidth: 400,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
  statLabel: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
    fontFamily: 'NotoSansKR_400Regular',
  },
  recentList: {
    borderTopWidth: 1,
    borderTopColor: THEME.borderLight,
    paddingTop: 8,
    gap: 2,
  },
  recentItem: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
});

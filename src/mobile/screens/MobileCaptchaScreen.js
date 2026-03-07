import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useApp } from '../../state/AppContext';
import { startStep } from '../../state/actions';
import { THEME } from '../../state/constants';
import { generateCaptchaText, validateCaptcha, generateCaptchaStyle } from '../../utils/captchaGenerator';
import { t } from '../../utils/i18n';
import { useNavigation } from '../navigation/MobileStackNavigator';
import MobileHeader from '../navigation/MobileHeader';
import MobileStepProgress from '../components/MobileStepProgress';
import Button from '../../components/Button';
import CaptchaDisplay from '../../components/CaptchaDisplay';

export default function MobileCaptchaScreen() {
  const { timing, mode, practiceStats, dispatch } = useApp();
  const nav = useNavigation();
  const [captchaText, setCaptchaText] = useState(() => generateCaptchaText());
  const [captchaStyle, setCaptchaStyle] = useState(() => generateCaptchaStyle());
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [lastTime, setLastTime] = useState(null);
  const attemptStartRef = useRef(Date.now());
  const inputRef = useRef(null);
  const isPractice = mode === 'practice';

  const refreshCaptcha = useCallback(() => {
    setCaptchaText(generateCaptchaText());
    setCaptchaStyle(generateCaptchaStyle());
    setInput('');
    setError(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 200);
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
        setTimeout(() => {
          refreshCaptcha();
          attemptStartRef.current = Date.now();
          setLastTime(null);
        }, 800);
        return;
      }
      const now = Date.now();
      if (timing.stepStartedAt) {
        dispatch({ type: 'RECORD_STEP_TIME', payload: { stepName: 'Captcha', ms: now - timing.stepStartedAt } });
      }
      dispatch(startStep('AreaSelection'));
      nav.replace('AreaSelection');
    } else {
      setError(true);
      if (isPractice) attemptStartRef.current = Date.now();
      refreshCaptcha();
    }
  };

  return (
    <View style={styles.container}>
      <MobileHeader title={t('captcha')} onBack={isPractice ? () => nav.resetTo('Home') : undefined} />
      {!isPractice && <MobileStepProgress currentStep="Captcha" />}

      <View style={styles.content}>
        <Text style={styles.instruction}>{t('captchaInstruction')}</Text>

        <CaptchaDisplay text={captchaText} captchaStyle={captchaStyle} />

        {error && <Text style={styles.errorText}>{t('captchaError')}</Text>}
        {lastTime !== null && (
          <Text style={styles.successText}>{'OK ' + (lastTime / 1000).toFixed(2) + 's'}</Text>
        )}

        <TextInput
          ref={inputRef}
          style={styles.input}
          value={input}
          onChangeText={(text) => { setInput(text); setError(false); }}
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
          textStyle={{ fontSize: 16 }}
        />

        <Button
          title={t('retry')}
          onPress={() => { refreshCaptcha(); if (isPractice) attemptStartRef.current = Date.now(); }}
          variant="secondary"
          style={styles.refreshBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  instruction: { fontSize: 13, color: THEME.textSecondary, fontFamily: 'NotoSansKR_400Regular', marginBottom: 8 },
  errorText: { fontSize: 13, color: THEME.danger, fontFamily: 'NotoSansKR_400Regular' },
  successText: { fontSize: 16, color: THEME.success, fontWeight: '700', fontFamily: 'NotoSansKR_700Bold' },
  input: {
    width: '100%',
    maxWidth: 300,
    height: 52,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 22,
    color: THEME.text,
    backgroundColor: THEME.surface,
    textAlign: 'center',
    letterSpacing: 6,
    fontFamily: 'NotoSansKR_400Regular',
  },
  submitBtn: { width: '100%', maxWidth: 300, paddingVertical: 14, borderRadius: 12 },
  refreshBtn: { width: '100%', maxWidth: 300, borderRadius: 12 },
});

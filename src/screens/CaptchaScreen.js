import { useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { startStep } from '../state/actions';
import { THEME, LAYOUT } from '../state/constants';
import { generateCaptchaText, validateCaptcha, generateCaptchaStyle } from '../utils/captchaGenerator';
import { t } from '../utils/i18n';
import Button from '../components/Button';
import CaptchaDisplay from '../components/CaptchaDisplay';

export default function CaptchaScreen({ navigate }) {
  const { timing, dispatch } = useApp();
  const [captchaText, setCaptchaText] = useState(() => generateCaptchaText());
  const [captchaStyle, setCaptchaStyle] = useState(() => generateCaptchaStyle());
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const refreshCaptcha = useCallback(() => {
    setCaptchaText(generateCaptchaText());
    setCaptchaStyle(generateCaptchaStyle());
    setInput('');
    setError(false);
  }, []);

  const handleSubmit = () => {
    if (validateCaptcha(input, captchaText)) {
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
      refreshCaptcha();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{t('captcha')}</Text>
          <Text style={styles.instruction}>{t('captchaInstruction')}</Text>

          <View style={styles.captchaRow}>
            <CaptchaDisplay text={captchaText} captchaStyle={captchaStyle} />
            <Pressable onPress={refreshCaptcha} style={styles.refreshBtn}>
              <Text style={styles.refreshIcon}>↻</Text>
            </Pressable>
          </View>

          {error && <Text style={styles.errorText}>{t('captchaError')}</Text>}

          <View style={styles.inputRow}>
            <TextInput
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
            />
            <Button
              title={t('confirm')}
              onPress={handleSubmit}
              disabled={input.length === 0}
              style={styles.submitBtn}
            />
          </View>
        </View>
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
  card: {
    backgroundColor: THEME.surface,
    borderRadius: LAYOUT.borderRadius,
    padding: 32,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    alignItems: 'center',
    width: 400,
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
});

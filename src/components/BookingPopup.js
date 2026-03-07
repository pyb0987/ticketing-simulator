import { View, Text, Pressable, StyleSheet } from 'react-native';
import { THEME, LAYOUT, FLOW_STEPS } from '../state/constants';
import { t } from '../utils/i18n';
import { useIsMobile } from '../utils/responsive';

const POPUP_STEP_LABEL_KEYS = {
  AreaSelection: 'popupArea',
  SeatSelection: 'popupSeat',
  Payment: 'popupPayment',
};

const STEP_NUMBERS = ['AreaSelection', 'SeatSelection', 'Payment'];

export default function BookingPopup({ currentStep, onClose, children }) {
  const isMobile = useIsMobile();

  return (
    <View style={styles.overlay}>
      <View style={[styles.popup, isMobile && styles.popupMobile]}>
        {/* Title bar */}
        <View style={styles.titleBar}>
          <Text style={styles.titleText}>{t('popupTitle')}</Text>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
            <Text style={styles.closeBtnText}>X</Text>
          </Pressable>
        </View>

        {/* Step tabs (only show for main booking steps) */}
        {currentStep !== 'Queue' && currentStep !== 'Captcha' && currentStep !== 'Complete' && (
          <View style={styles.stepBar}>
            {STEP_NUMBERS.map((step, i) => {
              const stepIndex = STEP_NUMBERS.indexOf(currentStep);
              const isActive = step === currentStep;
              const isDone = STEP_NUMBERS.indexOf(step) < stepIndex;
              return (
                <View key={step} style={[styles.stepTab, isActive && styles.stepTabActive]}>
                  <Text style={[
                    styles.stepNum,
                    isActive && styles.stepNumActive,
                    isDone && styles.stepNumDone,
                  ]}>
                    {`0${i + 1}`}
                  </Text>
                  <Text style={[
                    styles.stepLabel,
                    isActive && styles.stepLabelActive,
                    isDone && styles.stepLabelDone,
                  ]}>
                    {t(POPUP_STEP_LABEL_KEYS[step])}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  popup: {
    width: LAYOUT.popupWidth,
    height: LAYOUT.popupHeight,
    backgroundColor: THEME.surface,
    borderRadius: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 20,
  },
  popupMobile: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  titleBar: {
    height: 36,
    backgroundColor: '#3C3C46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'NotoSansKR_700Bold',
  },
  closeBtn: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#AAAAAA',
    fontSize: 14,
    fontWeight: '700',
  },
  stepBar: {
    height: 44,
    backgroundColor: '#F7F7FA',
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  stepTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  stepTabActive: {
    borderBottomColor: THEME.primary,
    backgroundColor: '#FFFFFF',
  },
  stepNum: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.disabled,
  },
  stepNumActive: {
    color: THEME.primary,
  },
  stepNumDone: {
    color: THEME.success,
  },
  stepLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontFamily: 'NotoSansKR_400Regular',
  },
  stepLabelActive: {
    color: THEME.text,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
  stepLabelDone: {
    color: THEME.success,
  },
  content: {
    flex: 1,
  },
});

import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useApp } from '../state/AppContext';
import { resetFlow } from '../state/actions';
import { THEME } from '../state/constants';
import { t } from '../utils/i18n';
import { useNavigation } from './navigation/MobileStackNavigator';
import SeatWaveManager from '../components/SeatWaveManager';
import MobileStackNavigator from './navigation/MobileStackNavigator';
import MobileBottomTabs from './navigation/MobileBottomTabs';
import MobileHomeScreen from './screens/MobileHomeScreen';
import MobileSettingsScreen from './screens/MobileSettingsScreen';
import MobilePracticeScreen from './screens/MobilePracticeScreen';
import MobileEventDetailScreen from './screens/MobileEventDetailScreen';
import MobileQueueScreen from './screens/MobileQueueScreen';
import MobileCaptchaScreen from './screens/MobileCaptchaScreen';
import MobileAreaSelectionScreen from './screens/MobileAreaSelectionScreen';
import MobileSeatSelectionScreen from './screens/MobileSeatSelectionScreen';
import MobileSeatDrillScreen from './screens/MobileSeatDrillScreen';
import MobilePaymentScreen from './screens/MobilePaymentScreen';
import MobileCompleteScreen from './screens/MobileCompleteScreen';

// Screens where bottom tabs should be hidden (booking flow)
const FLOW_SCREENS = new Set([
  'EventDetail', 'Queue', 'Captcha',
  'AreaSelection', 'SeatSelection', 'SeatDrill',
  'Payment', 'Complete', 'TimeExpired',
]);

export default function MobileShell() {
  const { dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('home');
  const [currentScreen, setCurrentScreen] = useState('Home');
  const showTabs = !FLOW_SCREENS.has(currentScreen);

  const handleRouteChange = useCallback((route) => {
    setCurrentScreen(route.screen);
  }, []);

  const renderScreen = useCallback((screen, params) => {
    switch (screen) {
      case 'Home':
        return <MobileHomeScreen />;
      case 'Practice':
        return <MobilePracticeScreen />;
      case 'Settings':
        return <MobileSettingsScreen />;
      case 'EventDetail':
        return <MobileEventDetailScreen />;
      case 'Queue':
        return <MobileQueueScreen />;
      case 'Captcha':
        return <MobileCaptchaScreen />;
      case 'AreaSelection':
        return <MobileAreaSelectionScreen />;
      case 'SeatSelection':
        return <MobileSeatSelectionScreen />;
      case 'SeatDrill':
        return <MobileSeatDrillScreen />;
      case 'Payment':
        return <MobilePaymentScreen />;
      case 'Complete':
        return <MobileCompleteScreen />;
      case 'TimeExpired':
        return <MobileTimeExpiredScreen />;
      default:
        return <MobileHomeScreen />;
    }
  }, []);

  const handleTabPress = useCallback((tabId) => {
    setActiveTab(tabId);
    // Tab press triggers navigation via the stack navigator's resetTo
    // We'll handle this through a ref pattern in the stack
  }, []);

  return (
    <View style={styles.container}>
      <MobileStackNavigator
        renderScreen={renderScreen}
        onRouteChange={handleRouteChange}
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
      <SeatWaveManager />
      {showTabs && (
        <MobileBottomTabs activeTab={activeTab} onTabPress={handleTabPress} />
      )}
    </View>
  );
}

function MobileTimeExpiredScreen() {
  const { dispatch } = useApp();
  const nav = useNavigation();

  const handleRestart = () => {
    dispatch(resetFlow());
    nav.resetTo('Home');
  };

  return (
    <View style={styles.expiredContainer}>
      <View style={styles.expiredCard}>
        <View style={styles.expiredIcon}>
          <Text style={styles.expiredIconText}>!</Text>
        </View>
        <Text style={styles.expiredTitle}>{t('timeExpired')}</Text>
        <Text style={styles.expiredMessage}>{t('timeExpiredMessage')}</Text>
        <Pressable style={styles.expiredButton} onPress={handleRestart}>
          <Text style={styles.expiredButtonText}>{t('restartFromBeginning')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  expiredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: THEME.bg,
  },
  expiredCard: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  expiredIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: THEME.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  expiredIconText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  expiredTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 8,
    fontFamily: 'NotoSansKR_700Bold',
  },
  expiredMessage: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    fontFamily: 'NotoSansKR_400Regular',
    lineHeight: 22,
    marginBottom: 20,
  },
  expiredButton: {
    backgroundColor: THEME.primary,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 8,
  },
  expiredButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

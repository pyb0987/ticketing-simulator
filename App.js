import { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, NotoSansKR_400Regular, NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr';
import * as SplashScreen from 'expo-splash-screen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AppProvider, useApp } from './src/state/AppContext';
import { THEME } from './src/state/constants';
import { resetFlow } from './src/state/actions';
import { t } from './src/utils/i18n';
import { useIsMobile } from './src/utils/responsive';
import BookingPopup from './src/components/BookingPopup';
import SeatWaveManager from './src/components/SeatWaveManager';
import MobileShell from './src/mobile/MobileShell';
import HomeScreen from './src/screens/HomeScreen';
import EventDetailScreen from './src/screens/EventDetailScreen';
import QueueScreen from './src/screens/QueueScreen';
import CaptchaScreen from './src/screens/CaptchaScreen';
import AreaSelectionScreen from './src/screens/AreaSelectionScreen';
import SeatSelectionScreen from './src/screens/SeatSelectionScreen';
import SeatDrillScreen from './src/screens/SeatDrillScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import CompleteScreen from './src/screens/CompleteScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

if (Platform.OS === 'web') {
  document.documentElement.style.backgroundColor = THEME.bg;
  document.body.style.backgroundColor = THEME.bg;
  document.body.style.margin = '0';
  document.body.style.overflow = 'auto';

  // Ensure viewport meta tag for mobile responsiveness
  if (!document.querySelector('meta[name="viewport"]')) {
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no';
    document.head.appendChild(viewport);
  }

  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = '/manifest.json';
    document.head.appendChild(link);
  }

  if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
    const meta = document.createElement('meta');
    meta.name = 'apple-mobile-web-app-capable';
    meta.content = 'yes';
    document.head.appendChild(meta);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}

// Screens that render inside the booking popup
const POPUP_SCREENS = new Set([
  'Queue', 'Captcha',
  'AreaSelection', 'SeatSelection', 'SeatDrill', 'Payment', 'Complete',
]);

function AppContent() {
  const insets = useSafeAreaInsets();
  const isMobile = useIsMobile();
  const [route, setRoute] = useState({ screen: 'Home', params: {} });
  const [fontsLoaded] = useFonts({ NotoSansKR_400Regular, NotoSansKR_700Bold });
  const { mode, dispatch } = useApp();

  const navigate = useCallback((screen, params = {}) => {
    setRoute({ screen, params });
  }, []);

  const onLayoutRootView = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  // Mobile: render completely separate mobile app shell
  if (isMobile) {
    return (
      <View
        style={[styles.container, { paddingTop: insets.top }]}
        onLayout={onLayoutRootView}
      >
        <StatusBar style="dark" />
        <MobileShell />
      </View>
    );
  }

  const isPopupScreen = POPUP_SCREENS.has(route.screen);
  const isTimeExpired = route.screen === 'TimeExpired';

  const handleClosePopup = () => {
    dispatch(resetFlow());
    setRoute({ screen: mode === 'practice' ? 'Home' : 'EventDetail', params: {} });
  };

  const handleTimeExpiredRestart = () => {
    dispatch(resetFlow());
    setRoute({ screen: 'Home', params: {} });
  };

  const renderPopupContent = () => {
    switch (route.screen) {
      case 'Queue':
        return <QueueScreen navigate={navigate} params={route.params} />;
      case 'Captcha':
        return <CaptchaScreen navigate={navigate} params={route.params} />;
      case 'AreaSelection':
        return <AreaSelectionScreen navigate={navigate} params={route.params} />;
      case 'SeatSelection':
        return <SeatSelectionScreen navigate={navigate} params={route.params} />;
      case 'SeatDrill':
        return <SeatDrillScreen navigate={navigate} params={route.params} />;
      case 'Payment':
        return <PaymentScreen navigate={navigate} params={route.params} />;
      case 'Complete':
        return <CompleteScreen navigate={navigate} params={route.params} />;
      default:
        return null;
    }
  };

  // Background page (always EventDetail when popup is open)
  const renderPage = () => {
    switch (route.screen) {
      case 'EventDetail':
        return <EventDetailScreen navigate={navigate} params={route.params} />;
      case 'Home':
      default:
        return <HomeScreen navigate={navigate} params={route.params} />;
    }
  };

  return (
    <View
      style={[styles.container, { paddingTop: insets.top }]}
      onLayout={onLayoutRootView}
    >
      <StatusBar style="dark" />

      {/* Page content (Home or EventDetail) */}
      {isPopupScreen ? (
        <EventDetailScreen navigate={navigate} params={{}} />
      ) : (
        renderPage()
      )}

      {/* Global seat wave manager */}
      <SeatWaveManager />

      {/* Booking popup overlay */}
      {isPopupScreen && (
        <BookingPopup currentStep={route.screen} onClose={handleClosePopup}>
          {renderPopupContent()}
        </BookingPopup>
      )}

      {/* Time expired overlay */}
      {isTimeExpired && (
        <View style={styles.expiredOverlay}>
          <View style={styles.expiredCard}>
            <View style={styles.expiredIcon}>
              <Text style={styles.expiredIconText}>!</Text>
            </View>
            <Text style={styles.expiredTitle}>{t('timeExpired')}</Text>
            <Text style={styles.expiredMessage}>{t('timeExpiredMessage')}</Text>
            <Pressable style={styles.expiredButton} onPress={handleTimeExpiredRestart}>
              <Text style={styles.expiredButtonText}>{t('restartFromBeginning')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <SafeAreaProvider>
          <AppContent />
        </SafeAreaProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  expiredOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
  },
  expiredCard: {
    backgroundColor: THEME.surface,
    borderRadius: 8,
    padding: 40,
    alignItems: 'center',
    maxWidth: 400,
    width: '90%',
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
    marginBottom: 24,
    fontFamily: 'NotoSansKR_400Regular',
    lineHeight: 22,
  },
  expiredButton: {
    backgroundColor: THEME.primary,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 4,
  },
  expiredButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'NotoSansKR_700Bold',
  },
});

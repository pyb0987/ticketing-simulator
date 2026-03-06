import { useCallback, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, NotoSansKR_400Regular, NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr';
import * as SplashScreen from 'expo-splash-screen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AppProvider } from './src/state/AppContext';
import { THEME } from './src/state/constants';
import HomeScreen from './src/screens/HomeScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

if (Platform.OS === 'web') {
  document.documentElement.style.backgroundColor = THEME.bg;
  document.body.style.backgroundColor = THEME.bg;
  document.body.style.margin = '0';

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

function AppContent() {
  const insets = useSafeAreaInsets();
  const [route, setRoute] = useState({ screen: 'Home', params: {} });
  const [fontsLoaded] = useFonts({ NotoSansKR_400Regular, NotoSansKR_700Bold });

  const navigate = useCallback((screen, params = {}) => {
    setRoute({ screen, params });
  }, []);

  const onLayoutRootView = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  const renderScreen = () => {
    switch (route.screen) {
      case 'Home':
      default:
        return <HomeScreen navigate={navigate} params={route.params} />;
    }
  };

  return (
    <View
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      onLayout={onLayoutRootView}
    >
      <StatusBar style="dark" />
      {renderScreen()}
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
});

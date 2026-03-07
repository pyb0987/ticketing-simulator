import { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';
import { View, Animated, StyleSheet, useWindowDimensions } from 'react-native';

const StackContext = createContext(null);

export function useNavigation() {
  return useContext(StackContext);
}

export default function MobileStackNavigator({ renderScreen, onRouteChange, activeTab, onTabPress }) {
  const { width } = useWindowDimensions();
  const [stack, setStack] = useState([{ screen: 'Home', params: {} }]);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [transitioning, setTransitioning] = useState(false);
  const [prevScreen, setPrevScreen] = useState(null);

  const currentRoute = stack[stack.length - 1];

  useEffect(() => {
    if (onRouteChange) {
      onRouteChange(currentRoute);
    }
  }, [currentRoute.screen]);

  // Handle tab switches from parent
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (activeTab !== prevTabRef.current) {
      prevTabRef.current = activeTab;
      const screenMap = { home: 'Home', practice: 'Practice', settings: 'Settings' };
      const target = screenMap[activeTab] || 'Home';
      setStack([{ screen: target, params: {} }]);
      slideAnim.setValue(0);
      setPrevScreen(null);
      setTransitioning(false);
    }
  }, [activeTab]);

  const animateIn = useCallback(() => {
    slideAnim.setValue(width);
    setTransitioning(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setTransitioning(false);
      setPrevScreen(null);
    });
  }, [width, slideAnim]);

  const push = useCallback((screen, params = {}) => {
    setPrevScreen(currentRoute);
    setStack((prev) => [...prev, { screen, params }]);
    animateIn();
  }, [currentRoute, animateIn]);

  const pop = useCallback(() => {
    if (stack.length <= 1) return;
    const target = stack[stack.length - 2];
    setPrevScreen(currentRoute);
    slideAnim.setValue(0);
    setTransitioning(true);
    Animated.timing(slideAnim, {
      toValue: width,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setStack((prev) => prev.slice(0, -1));
      setTransitioning(false);
      setPrevScreen(null);
      slideAnim.setValue(0);
    });
  }, [stack, currentRoute, width, slideAnim]);

  const replace = useCallback((screen, params = {}) => {
    setStack((prev) => [...prev.slice(0, -1), { screen, params }]);
  }, []);

  const resetTo = useCallback((screen, params = {}) => {
    setStack([{ screen, params }]);
    slideAnim.setValue(0);
    setPrevScreen(null);
    setTransitioning(false);
    // Also sync tab if it's a tab screen
    const tabMap = { Home: 'home', Practice: 'practice', Settings: 'settings' };
    if (tabMap[screen] && onTabPress) {
      onTabPress(tabMap[screen]);
    }
  }, [slideAnim, onTabPress]);

  const navigate = useCallback((screen, params = {}) => {
    push(screen, params);
  }, [push]);

  const nav = { push, pop, replace, resetTo, navigate, currentRoute, canGoBack: stack.length > 1 };

  return (
    <StackContext.Provider value={nav}>
      <View style={styles.container}>
        {/* Previous screen (visible during transitions) */}
        {transitioning && prevScreen && (
          <View style={StyleSheet.absoluteFill}>
            {renderScreen(prevScreen.screen, prevScreen.params)}
          </View>
        )}

        {/* Current screen */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            transitioning && { transform: [{ translateX: slideAnim }] },
          ]}
        >
          {renderScreen(currentRoute.screen, currentRoute.params)}
        </Animated.View>
      </View>
    </StackContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
});

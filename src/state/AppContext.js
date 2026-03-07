import { createContext, useContext, useReducer } from 'react';
import { appReducer, initialState } from './reducer';
import { setCurrentLocale } from '../utils/i18n';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Sync locale synchronously before children render
  setCurrentLocale(state.locale);

  const value = {
    ...state,
    dispatch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

import { createContext, useContext, useReducer } from 'react';

const AppContext = createContext(null);

const initialState = {
  // Define your app state here
};

function appReducer(state, action) {
  switch (action.type) {
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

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

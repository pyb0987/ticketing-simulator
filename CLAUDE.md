# 티켓팅 시뮬레이터 (ticketing-simulator)

## Tech Stack
- Expo (React Native) - Web + Mobile
- React Context for state management
- Vercel for web deployment

## Project Structure
- `src/components/` - Reusable UI components
- `src/screens/` - Full-screen views (multi-screen navigation)
- `src/state/` - Context providers + constants
- `src/utils/` - Helper functions (i18n, etc.)

## Development
- `npm start` - Expo dev server
- `npm run web` - Web version
- `npm run build` - Production web build (with SEO postbuild)

## Conventions
- Feature-based file organization
- React Context + useReducer for state (immutable updates)
- Korean as primary UI language
- NotoSansKR font family
- ErrorBoundary wraps entire app
- Platform.OS === 'web' for web-specific code
- Custom lightweight navigator (useState-based routing, no react-navigation)

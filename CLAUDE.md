# 티켓팅 시뮬레이터 (ticketing-simulator)

## Tech Stack
- Expo SDK 55 (React Native) - Web + Mobile
- React Context + useReducer for state management
- AsyncStorage for persistence
- Vercel for web deployment

## Project Structure
- `src/components/` - Shared UI components (SeatMapGrid, AreaMap, BotCheckSlider, etc.)
- `src/screens/` - Desktop full-screen views (10 screens, popup-based booking flow)
- `src/mobile/` - Mobile-only app shell (MobileShell, 11 screens, stack navigator, bottom tabs)
- `src/mobile/navigation/` - Custom MobileStackNavigator with animated transitions
- `src/state/` - AppContext, reducer, actions, constants (THEME, DIFFICULTY, SEAT_GRADES)
- `src/utils/` - i18n (4 languages), seatMapGenerator, captchaGenerator, timeUtils, responsive

## Development
- `npm start` - Expo dev server
- `npm run web` - Web version
- `npm run build` - Production web build

## Conventions
- Feature-based file organization
- React Context + useReducer for state (immutable updates)
- Korean as primary UI language (4 languages: ko, en, es, ja)
- NotoSansKR font family
- ErrorBoundary wraps entire app
- Custom lightweight navigator (useState-based routing, no react-navigation)
- Desktop (>=768px): popup-based booking flow over EventDetail
- Mobile (<768px): separate MobileShell with stack navigation + bottom tabs
- Shared business logic (state, utils, components) between desktop and mobile

# currentDate
Today's date is 2026-03-07.

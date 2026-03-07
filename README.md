# 티켓팅 시뮬레이터 (Ticketing Simulator)

콘서트 티켓팅 실전 연습 시뮬레이터. 예매 버튼 클릭, 대기열, 캡차 입력, 구역/좌석 선택, 결제까지 실제 인터파크 플로우를 체험하며 실전 감각을 키울 수 있습니다.

## Features

- **전체 예매 플로우** - 공연상세 → 대기열 → 캡차 → 구역선택 → 좌석선택 → 결제 → 완료
- **단계별 연습** - 예매 버튼 클릭, 캡차 입력, 좌석 찾기를 개별 반복 연습
- **좌석 드릴** - 30초 타임어택으로 빈 좌석을 빠르게 찾는 연습
- **3단계 난이도** - 쉬움/보통/어려움 (잔여석 비율, 타이머, 대기열 길이 조절)
- **실시간 좌석 경쟁** - 다른 사람이 좌석을 가져가는 시뮬레이션 (Shadow Sold)
- **좌석 충돌 감지** - 선택한 좌석이 이미 팔린 경우 충돌 알림
- **봇 검사 슬라이더** - 구역/좌석 반복 시 봇 인증 팝업
- **구역 맵 + 좌석 격자** - 스테이지 기준 12구역 맵, 포도알 스타일 좌석
- **모바일 전용 UI** - 768px 이하에서 앱 스타일 별도 인터페이스 (바텀탭, 스택 네비게이션)
- **4개 언어 지원** - 한국어, English, Español, 日本語
- **소요시간 통계** - 단계별 소요시간 막대그래프 + 연습 기록

## Tech Stack

- **Framework**: React Native (Expo SDK 55)
- **Web**: react-native-web
- **State**: React Context + useReducer
- **Fonts**: NotoSansKR (expo-google-fonts)
- **Storage**: AsyncStorage
- **Deploy**: Vercel

## Getting Started

```bash
npm install
npm run web
```

## Build & Deploy

```bash
npm run build
vercel --prod
```

## Project Structure

```
ticketing-simulator/
├── App.js                  # 루트 (데스크톱/모바일 분기)
├── src/
│   ├── components/         # 공통 UI (SeatMapGrid, AreaMap, BotCheckSlider 등 16개)
│   ├── screens/            # 데스크톱 화면 (10개)
│   ├── mobile/
│   │   ├── MobileShell.js  # 모바일 앱 셸
│   │   ├── screens/        # 모바일 전용 화면 (11개)
│   │   ├── components/     # 모바일 전용 컴포넌트 (BottomSheet, StepProgress)
│   │   └── navigation/     # 스택 네비게이터, 헤더, 바텀탭
│   ├── state/              # Context, reducer, actions, constants
│   └── utils/              # i18n, 좌석맵 생성, 캡차, 시간 포맷
├── scripts/                # 빌드 스크립트
└── public/                 # manifest.json, favicon
```

## Deployment

- **URL**: https://ticketing-simulator-fawn.vercel.app

## License

Private

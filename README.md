# Evolution Future Mobile App With EXPO

Cross-platform mobile application for the Evolution Future SaaS platform built with React Native and Expo (IOS and Android)

## Features

- 🔐 Secure authentication (email/password, OAuth, biometric)
- 📊 Dashboard and analytics
- 👥 Team collaboration
- 🏢 Multi-tenant organization support
- 🔔 Push notifications
- 📡 Real-time updates via WebSocket
- 📴 Offline support with automatic sync
- 🤖 AI assistant integration
- 📸 Media upload (camera, photo library)
- 🔗 Deep linking support
- 🎨 White-label branding
- 🌐 Internationalization ready

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator
- Expo Go app on physical device (optional)

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
```

### Running on Devices

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web browser
npm run web
```

### Environment Configuration

Copy `.env.example` to `.env.development` and configure:

```env
API_BASE_URL=http://localhost:3000
WS_BASE_URL=ws://localhost:3000
APP_ENV=development
```

For staging and production, create `.env.staging` and `.env.production` respectively.

## Project Structure

```
mobile/
├── src/
│   ├── components/      # Reusable UI components
│   ├── screens/         # Screen components
│   ├── navigation/      # Navigation configuration
│   ├── stores/          # Zustand state management
│   ├── services/        # API, WebSocket, storage services
│   ├── hooks/           # Custom React hooks
│   ├── utils/           # Utility functions
│   ├── constants/       # App constants and config
│   ├── types/           # TypeScript type definitions
│   └── i18n/            # Internationalization
├── assets/              # Images, fonts, icons
├── app.json             # Expo configuration
├── eas.json             # EAS Build configuration
└── package.json
```

## Development

### Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

### Building

```bash
# Development build
eas build --profile development --platform ios
eas build --profile development --platform android

# Production build
eas build --profile production --platform all
```

### Deployment

```bash
# Submit to App Store
eas submit --platform ios

# Submit to Play Store
eas submit --platform android
```

## Architecture

- **Framework**: React Native with Expo SDK 55+
- **Language**: TypeScript with strict mode
- **State Management**: Zustand
- **Navigation**: React Navigation v7
- **API Client**: Axios with interceptors
- **Real-time**: Socket.IO client
- **Storage**: Expo SecureStore + AsyncStorage
- **Testing**: Jest + React Native Testing Library

## API Integration

The mobile app integrates with the existing Evolution Future backend API:

- Authentication: `/api/auth/*`
- User management: `/api/user/*`
- Teams: `/api/team/*`
- Organizations: `/api/organization/*`
- Notifications: `/api/notifications/*`
- Analytics: `/api/analytics/*`
- AI: `/api/ai/*`

## Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and type checking
4. Test on both iOS and Android
5. Submit a pull request

## License

Proprietary - Evolution Future Platform

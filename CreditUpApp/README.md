# CreditUp Mobile App

A React Native (Expo) application for credit card recommendations based on user spending patterns.

## Features

- **Multi-Authentication**: Email/Password, Mobile OTP, Google OAuth
- **Eligibility Check**: Validates age, income, and credit score
- **Spending Profiler**: Detailed spending category analysis
- **Smart Recommendations**: AI-powered card suggestions based on spending
- **Card Comparison**: Side-by-side comparison of multiple cards
- **Card Details**: Complete information about each credit card
- **Redux State Management**: Centralized state with Redux Toolkit
- **RTK Query**: Efficient API calls with caching and automatic refetching
- **Beautiful UI**: Modern design with Tailwind CSS (NativeWind)

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **API Integration**: RTK Query
- **Navigation**: React Navigation v7
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Secure Storage**: Expo Secure Store
- **UI Components**: Custom components with Material Icons

## Project Structure

```
CreditUpApp/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   ├── navigation/         # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/            # All app screens
│   │   ├── auth/          # Authentication screens
│   │   ├── eligibility/   # Eligibility check screens
│   │   ├── profiler/      # Spending profiler screens
│   │   ├── recommendations/ # Card recommendations
│   │   ├── cards/         # Card details & comparison
│   │   ├── profile/       # User profile
│   │   ├── reports/       # Analytics
│   │   └── features/      # Additional features
│   ├── store/             # Redux store
│   │   ├── index.ts       # Store configuration
│   │   ├── slices/        # Redux slices
│   │   └── services/      # RTK Query services
│   └── hooks/             # Custom hooks
├── assets/                # Images and static files
├── App.tsx               # Root component
├── package.json
└── tailwind.config.js    # Tailwind configuration
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- Android Studio (for Android development)
- Xcode (for iOS development, Mac only)

### Installation

1. **Install Dependencies**

```bash
cd CreditUpApp
npm install
```

2. **Configure API Endpoint**

Update the API base URL in `src/store/services/apiSlice.ts`:

```typescript
const API_BASE_URL = 'YOUR_BACKEND_URL/api';
// For local development: 'http://localhost:5000/api'
// For production: 'https://your-api.com/api'
```

3. **Start Development Server**

```bash
npm start
```

This will start the Expo development server.

### Running on Devices

#### Android

```bash
npm run android
```

Or scan the QR code with Expo Go app.

#### iOS (Mac only)

```bash
npm run ios
```

Or scan the QR code with Expo Go app.

### Building for Production

#### Android APK

```bash
npx eas build --platform android --profile preview
```

#### iOS

```bash
npx eas build --platform ios --profile production
```

## App Flow

1. **Welcome Screen** → User sees the landing page
2. **Auth Screens** → Register/Login with multiple options
3. **Eligibility Check** → User inputs basic details
4. **Spending Profiler** → User enters monthly spending by category
5. **Recommendations** → Smart card suggestions with value calculations
6. **Card Details** → View detailed information about each card
7. **Comparison** → Compare multiple cards side-by-side
8. **Profile** → Manage user settings and preferences

## Key Components

### Redux Store

- **authSlice**: Manages authentication state and user session
- **userSlice**: Stores user profile and eligibility information
- **apiSlice**: RTK Query base configuration for API calls

### Services (RTK Query)

- **authService**: Login, register, OTP verification
- **userService**: Profile management
- **eligibilityService**: Eligibility checks
- **recommendationService**: Card recommendations and comparisons
- **cardService**: Card information retrieval

### Custom Components

- **Button**: Customizable button with variants and loading states
- **Input**: Text input with labels, icons, and error messages
- **Card**: Container component for content sections

## Styling

The app uses NativeWind (Tailwind CSS for React Native) with a custom color scheme:

- **Primary**: `#46ec13` (Green)
- **Background Dark**: `#131811`
- **Surface Dark**: `#1e2318`
- **Text Secondary**: `#a3b99d`

Custom colors are defined in `tailwind.config.js`.

## State Management

### Auth Flow

1. User logs in → `authService.login()` API call
2. Success → Dispatch `setCredentials()` with user data and token
3. Token saved to Expo Secure Store
4. Navigation automatically switches to authenticated screens

### Data Flow

1. User actions trigger RTK Query mutations/queries
2. Data automatically cached and synced
3. UI updates reactively based on Redux state
4. Optimistic updates for better UX

## Security Features

- JWT token authentication
- Secure storage for sensitive data (tokens)
- HTTPS API calls (in production)
- Input validation on both client and server
- Password hashing (server-side)

## Environment Variables

Create a `.env` file for configuration (if needed):

```env
API_BASE_URL=http://localhost:5000/api
```

## Debugging

### React Native Debugger

1. Install React Native Debugger
2. Run app in development mode
3. Open debugger and connect

### Flipper

Expo supports Flipper for advanced debugging:

```bash
npx expo install react-native-flipper
```

### Logs

View logs in terminal or Expo Dev Tools.

## Common Issues

### Metro Bundler Cache

Clear cache if you encounter issues:

```bash
npm start -- --clear
```

### Module Not Found

Reinstall dependencies:

```bash
rm -rf node_modules
npm install
```

### Android Build Errors

Clean and rebuild:

```bash
cd android
./gradlew clean
cd ..
npm run android
```

## API Integration

The app expects the backend API to be running. See `../backend/README.md` for backend setup instructions.

## Testing

### Run Tests

```bash
npm test
```

### E2E Testing

(To be implemented)

## Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## Future Enhancements

- [ ] Push notifications for card offers
- [ ] In-app card application tracking
- [ ] Credit score tracking integration
- [ ] Spending analytics dashboard
- [ ] Dark/Light theme toggle
- [ ] Multi-language support
- [ ] Bill payment reminders
- [ ] Rewards tracker

## Support

For issues or questions, please contact the development team or open an issue on GitHub.

## License

Proprietary - All rights reserved


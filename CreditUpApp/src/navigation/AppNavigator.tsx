import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { setToken, setUser, setLoading } from '../store/slices/authSlice';
import { setUserState } from '../store/slices/userSlice';
import { useTheme } from '../context/ThemeContext';

// Import screens
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import OTPScreen from '../screens/auth/OTPScreen';
import EligibilityCheckScreen from '../screens/eligibility/EligibilityCheckScreen';
import NotEligibleScreen from '../screens/eligibility/NotEligibleScreen';
import CreditScoreInfoScreen from '../screens/eligibility/CreditScoreInfoScreen';
import SpendingProfilerScreen from '../screens/profiler/SpendingProfilerScreen';
import PersonalDetailsScreen from '../screens/profiler/PersonalDetailsScreen';
import MainTabNavigator from '../navigation/MainTabNavigator';
import CardDetailsScreen from '../screens/cards/CardDetailsScreen';
import CardComparisonScreen from '../screens/cards/CardComparisonScreen';
import CardManagerScreen from '../screens/cards/CardManagerScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import CreditScoreBoosterScreen from '../screens/features/CreditScoreBoosterScreen';
import SplashScreen from '../screens/SplashScreen';

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: { fromGoogle?: boolean; email?: string; full_name?: string; google_id?: string } | undefined;
  OTP: { mobile_number: string; isNewUser?: boolean };
  EligibilityCheck: undefined;
  NotEligible: { reasons: string[]; suggestions: string[]; recheck_date?: string };
  CreditScoreInfo: undefined;
  PersonalDetails: undefined;
  SpendingProfiler: undefined;
  MainTabs: undefined;
  Home: undefined;
  Analysis: undefined;
  Recommendations: undefined;
  CardDetails: { cardId: string };
  CardComparison: { cardIds: string[] };
  CardManager: undefined;
  Profile: undefined;
  Reports: undefined;
  CreditScoreBooster: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const { hasCompletedEligibility, hasCompletedSpending } = useAppSelector((state) => state.user);
  const { colors } = useTheme();
  const [isSplashFinished, setIsSplashFinished] = useState(false);

  useEffect(() => {
    // Check for stored token, user data, and onboarding state on app launch
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        const userData = await AsyncStorage.getItem('userData');
        const userProfile = await AsyncStorage.getItem('userProfile');
        const hasCompletedEligibilityStr = await AsyncStorage.getItem('hasCompletedEligibility');
        const hasCompletedSpendingStr = await AsyncStorage.getItem('hasCompletedSpending');

        if (token) {
          dispatch(setToken(token));

          // Restore user data if available
          if (userData) {
            try {
              const user = JSON.parse(userData);
              dispatch(setUser(user));
            } catch (e) {
              console.error('Error parsing user data:', e);
            }
          }

          // Restore user onboarding state
          const userStateToRestore: any = {};

          if (userProfile) {
            try {
              userStateToRestore.profile = JSON.parse(userProfile);
            } catch (e) {
              console.error('Error parsing user profile:', e);
            }
          }

          if (hasCompletedEligibilityStr) {
            try {
              userStateToRestore.hasCompletedEligibility = JSON.parse(hasCompletedEligibilityStr);
            } catch (e) {
              console.error('Error parsing eligibility status:', e);
            }
          }

          if (hasCompletedSpendingStr) {
            try {
              userStateToRestore.hasCompletedSpending = JSON.parse(hasCompletedSpendingStr);
            } catch (e) {
              console.error('Error parsing spending status:', e);
            }
          }

          // Dispatch the restored state
          if (Object.keys(userStateToRestore).length > 0) {
            dispatch(setUserState(userStateToRestore));
          }
        } else {
          dispatch(setLoading(false));
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        dispatch(setLoading(false));
      }
    };

    checkAuth();
  }, []);

  if (isLoading || !isSplashFinished) {
    return <SplashScreen onFinish={() => setIsSplashFinished(true)} />;
  }

  // Construct Navigation Theme based on app theme
  const navigationTheme = {
    ...DefaultTheme,
    dark: isAuthenticated ? (colors.background === '#131811') : false, // syncing with darkTheme background check
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
          animationDuration: 250,
        }}
      >
        {!isAuthenticated ? (
          // Auth Stack
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="OTP" component={OTPScreen} />
          </>
        ) : (
          // App Stack - Show MainTabs if onboarding complete, otherwise start from EligibilityCheck
          <>
            {hasCompletedEligibility && hasCompletedSpending ? (
              // User has completed onboarding - start at MainTabs
              <>
                <Stack.Screen name="MainTabs" component={MainTabNavigator} />
                <Stack.Screen name="EligibilityCheck" component={EligibilityCheckScreen} />
                <Stack.Screen name="NotEligible" component={NotEligibleScreen} />
                <Stack.Screen name="CreditScoreInfo" component={CreditScoreInfoScreen} />
                <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
                <Stack.Screen name="SpendingProfiler" component={SpendingProfilerScreen} />
                <Stack.Screen name="CardDetails" component={CardDetailsScreen} />
                <Stack.Screen name="CardComparison" component={CardComparisonScreen} />
                <Stack.Screen name="CardManager" component={CardManagerScreen} />
                <Stack.Screen name="Reports" component={ReportsScreen} />
                <Stack.Screen name="CreditScoreBooster" component={CreditScoreBoosterScreen} />
              </>
            ) : (
              // User hasn't completed onboarding - start from EligibilityCheck
              <>
                <Stack.Screen name="EligibilityCheck" component={EligibilityCheckScreen} />
                <Stack.Screen name="NotEligible" component={NotEligibleScreen} />
                <Stack.Screen name="CreditScoreInfo" component={CreditScoreInfoScreen} />
                <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
                <Stack.Screen name="SpendingProfiler" component={SpendingProfilerScreen} />
                <Stack.Screen name="MainTabs" component={MainTabNavigator} />
                <Stack.Screen name="CardDetails" component={CardDetailsScreen} />
                <Stack.Screen name="CardComparison" component={CardComparisonScreen} />
                <Stack.Screen name="CardManager" component={CardManagerScreen} />
                <Stack.Screen name="Reports" component={ReportsScreen} />
                <Stack.Screen name="CreditScoreBooster" component={CreditScoreBoosterScreen} />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}


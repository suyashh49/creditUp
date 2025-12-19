import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { setToken, setLoading } from '../store/slices/authSlice';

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
import RecommendationsScreen from '../screens/recommendations/RecommendationsScreen';
import CardDetailsScreen from '../screens/cards/CardDetailsScreen';
import CardComparisonScreen from '../screens/cards/CardComparisonScreen';
import CardManagerScreen from '../screens/cards/CardManagerScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import CreditScoreBoosterScreen from '../screens/features/CreditScoreBoosterScreen';

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  OTP: { mobile_number: string; isNewUser?: boolean };
  EligibilityCheck: undefined;
  NotEligible: { reasons: string[]; suggestions: string[]; recheck_date?: string };
  CreditScoreInfo: undefined;
  PersonalDetails: undefined;
  SpendingProfiler: undefined;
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

  useEffect(() => {
    // Check for stored token on app launch
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          dispatch(setToken(token));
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

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#131811' },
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
          // App Stack
          <>
            <Stack.Screen name="EligibilityCheck" component={EligibilityCheckScreen} />
            <Stack.Screen name="NotEligible" component={NotEligibleScreen} />
            <Stack.Screen name="CreditScoreInfo" component={CreditScoreInfoScreen} />
            <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
            <Stack.Screen name="SpendingProfiler" component={SpendingProfilerScreen} />
            <Stack.Screen name="Recommendations" component={RecommendationsScreen} />
            <Stack.Screen name="CardDetails" component={CardDetailsScreen} />
            <Stack.Screen name="CardComparison" component={CardComparisonScreen} />
            <Stack.Screen name="CardManager" component={CardManagerScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Reports" component={ReportsScreen} />
            <Stack.Screen name="CreditScoreBooster" component={CreditScoreBoosterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}


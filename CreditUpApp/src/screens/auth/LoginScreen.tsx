
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useLoginMutation, useGoogleAuthMutation } from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import { setEligibilityCompleted, setSpendingCompleted, setUserProfile } from '../../store/slices/userSlice';
import Button from '../../components/Button';
import Header from '../../components/Header';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { useTheme } from '../../context/ThemeContext';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

// Required for expo-auth-session to work properly on Android
WebBrowser.maybeCompleteAuthSession();

// Google OAuth Client IDs — replace with your actual credentials
const GOOGLE_WEB_CLIENT_ID = 'YOUR_GOOGLE_WEB_CLIENT_ID_HERE';
const GOOGLE_ANDROID_CLIENT_ID = 'YOUR_GOOGLE_ANDROID_CLIENT_ID_HERE';
const GOOGLE_IOS_CLIENT_ID = 'YOUR_GOOGLE_IOS_CLIENT_ID_HERE';

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [googleAuth, { isLoading: isGoogleLoading }] = useGoogleAuthMutation();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  const { colors, isDark } = useTheme();

  const [loginMethod, setLoginMethod] = useState<'email' | 'mobile'>('email');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; mobile?: string }>({});

  // Google Sign-In setup
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
  });

  // Handle Google Sign-In response
  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      if (id_token) {
        handleGoogleSignIn(id_token);
      }
    } else if (response?.type === 'error') {
      showAlert({
        title: 'Google Sign-In Failed',
        message: response.error?.message || 'An error occurred during Google sign-in',
        icon: 'error-outline',
        iconColor: '#ef4444',
        buttons: [{ text: 'OK', style: 'default' }]
      });
    }
  }, [response]);

  const handleGoogleSignIn = async (id_token: string) => {
    try {
      const result = await googleAuth({ id_token }).unwrap();

      if (result.data.isNewUser) {
        // New user — navigate to Register screen with Google data
        const { google_data } = result.data;
        navigation.navigate('Register', {
          fromGoogle: true,
          email: google_data?.email || '',
          full_name: google_data?.full_name || '',
          google_id: google_data?.google_id || '',
        });
      } else {
        // Existing user — set credentials and proceed
        if (result.data.user && result.data.token) {
          dispatch(setCredentials({ user: result.data.user, token: result.data.token }));

          // Set onboarding status
          if (result.data.onboarding) {
            dispatch(setEligibilityCompleted(result.data.onboarding.hasCompletedEligibility));
            dispatch(setSpendingCompleted(result.data.onboarding.hasCompletedSpending));
          }

          // Set user profile if available
          if (result.data.profile) {
            dispatch(setUserProfile({
              age: result.data.profile.age,
              monthly_salary: result.data.profile.monthly_salary,
              employment_type: result.data.profile.employment_type,
              credit_score: result.data.profile.credit_score,
              is_eligible: result.data.profile.is_eligible,
            }));
          }
        }
      }
    } catch (error: any) {
      showAlert({
        title: 'Google Sign-In Failed',
        message: error?.data?.message || 'An error occurred during Google authentication',
        icon: 'error-outline',
        iconColor: '#ef4444',
        buttons: [{ text: 'OK', style: 'default' }]
      });
    }
  };

  // Tab animation values
  const tabPosition = useSharedValue(0); // 0 = email, 1 = mobile
  const contentOpacity = useSharedValue(1);

  useEffect(() => {
    // Animate tab indicator
    tabPosition.value = withSpring(loginMethod === 'email' ? 0 : 1, {
      damping: 38,
      stiffness: 150,
    });

    // Quick fade out and in for content
    contentOpacity.value = withTiming(1, { duration: 100 }, () => {
      contentOpacity.value = withTiming(1, { duration: 150 });
    });
  }, [loginMethod]);

  // Animated style for sliding indicator
  const indicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{
        translateX: interpolate(
          tabPosition.value,
          [0, 1],
          [0, 1], // Will be multiplied by tab width
          Extrapolate.CLAMP
        ) * 100 + '%' as any, // Percentage-based positioning
      }],
    };
  });

  // Simplified indicator style with percentage
  const tabIndicatorStyle = useAnimatedStyle(() => {
    return {
      left: `${tabPosition.value * 50}%`,
    };
  });

  // Content fade animation
  const contentAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: contentOpacity.value,
    };
  });

  const validateForm = () => {
    const newErrors: { email?: string; password?: string; mobile?: string } = {};

    if (loginMethod === 'email') {
      if (!email) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = 'Email is invalid';
      }

      if (!password) {
        newErrors.password = 'Password is required';
      } else if (password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    } else {
      if (!mobile) {
        newErrors.mobile = 'Mobile number is required';
      } else if (!/^\d{10}$/.test(mobile)) {
        newErrors.mobile = 'Mobile number must be 10 digits';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      if (loginMethod === 'mobile') {
        // Navigate to OTP screen for mobile login
        navigation.navigate('OTP', { mobile_number: mobile, isNewUser: false });
      } else {
        // Email login with password
        const payload = { email, password };
        const result = await login(payload as any).unwrap();

        // Set auth credentials
        dispatch(setCredentials({ user: result.data.user, token: result.data.token }));

        // Set onboarding status from server
        if (result.data.onboarding) {
          dispatch(setEligibilityCompleted(result.data.onboarding.hasCompletedEligibility));
          dispatch(setSpendingCompleted(result.data.onboarding.hasCompletedSpending));
        }

        // Set user profile if available
        if (result.data.profile) {
          dispatch(setUserProfile({
            age: result.data.profile.age,
            monthly_salary: result.data.profile.monthly_salary,
            employment_type: result.data.profile.employment_type,
            credit_score: result.data.profile.credit_score,
            is_eligible: result.data.profile.is_eligible,
          }));
        }
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'An error occurred';

      // Check if it's a "user not found" error
      const isUserNotFound = errorMessage.toLowerCase().includes('not found') ||
        errorMessage.toLowerCase().includes('does not exist') ||
        errorMessage.toLowerCase().includes('invalid credentials');

      if (isUserNotFound) {
        showAlert({
          title: 'User Not Found',
          message: 'User not found, please sign up to CreditUp',
          icon: 'person-off',
          iconColor: '#ef4444',
          buttons: [
            {
              text: 'Register',
              onPress: () => navigation.navigate('Register'),
              style: 'default'
            }
          ]
        });
      } else {
        showAlert({
          title: 'Login Failed',
          message: errorMessage,
          icon: 'error-outline',
          iconColor: '#ef4444',
          buttons: [{ text: 'OK', style: 'default' }]
        });
      }
    }
  };

  // Theme-aware input styles
  const inputBgColor = isDark ? '#1e271c' : '#f9fafb';
  const inputBorderColor = isDark ? '#41543b' : '#e5e7eb';
  const tabBgColor = isDark ? '#1e271c' : '#f3f4f6';
  const tabBorderColor = isDark ? '#2a3627' : '#e5e7eb';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Gradient Effects */}
      <View className="absolute top-0 right-0 w-[300px] h-[300px] -mr-20 -mt-20 opacity-10">
        <LinearGradient
          colors={[colors.primary, 'transparent']}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </View>
      <View className="absolute bottom-0 left-0 w-[200px] h-[200px] -ml-20 -mb-20 opacity-5">
        <LinearGradient
          colors={[colors.primary, 'transparent']}
          style={{ flex: 1, borderRadius: 100 }}
        />
      </View>

      <Header />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center px-4 pt-4 pb-8 z-10 w-full">
            {/* Title */}
            <View className="mb-6 items-center">
              <Text style={{ color: colors.textPrimary }} className="text-[32px] font-extrabold mb-2 text-center">
                Welcome Back
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-base font-medium text-center">
                Securely login to your account
              </Text>
            </View>

            {/* Tab Selector - Animated */}
            <View
              className="mb-8 p-1.5 rounded-full flex-row relative"
              style={{ backgroundColor: tabBgColor, borderWidth: 1, borderColor: tabBorderColor }}
            >
              {/* Animated sliding indicator */}
              <Animated.View
                className="absolute top-1.5 bottom-1.5 rounded-full bg-primary"
                style={[{ width: '48%' }, tabIndicatorStyle]}
              />

              <TouchableOpacity
                className="flex-1 py-2.5 rounded-full z-10"
                onPress={() => setLoginMethod('email')}
                activeOpacity={0.8}
              >
                <Text
                  style={{ color: loginMethod === 'email' ? colors.primaryDark : colors.textSecondary }}
                  className="text-sm font-bold text-center"
                >
                  Email
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-2.5 rounded-full z-10"
                onPress={() => setLoginMethod('mobile')}
                activeOpacity={0.8}
              >
                <Text
                  style={{ color: loginMethod === 'mobile' ? colors.primaryDark : colors.textSecondary }}
                  className="text-sm font-semibold text-center"
                >
                  Mobile Number
                </Text>
              </TouchableOpacity>
            </View>

            {/* Form - Animated content */}
            <Animated.View style={contentAnimatedStyle} className="gap-5">
              {/* Email/Mobile Input */}
              <View className="gap-2">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold pl-2">
                  {loginMethod === 'email' ? 'Email Address' : 'Mobile Number'}
                </Text>
                <View className="relative">
                  <TextInput
                    className="w-full h-14 rounded-full px-6 text-base"
                    style={{
                      backgroundColor: inputBgColor,
                      borderWidth: 1,
                      borderColor: inputBorderColor,
                      color: colors.textPrimary
                    }}
                    placeholder={loginMethod === 'email' ? 'name@example.com' : '1234567890'}
                    placeholderTextColor={colors.textSecondary}
                    value={loginMethod === 'email' ? email : mobile}
                    onChangeText={loginMethod === 'email' ? setEmail : setMobile}
                    keyboardType={loginMethod === 'email' ? 'email-address' : 'phone-pad'}
                    autoCapitalize="none"
                    maxLength={loginMethod === 'mobile' ? 10 : undefined}
                  />
                  <View className="absolute right-4 top-0 bottom-0 justify-center">
                    <MaterialIcons
                      name={loginMethod === 'email' ? 'email' : 'phone'}
                      size={20}
                      color={colors.textSecondary}
                    />
                  </View>
                </View>
                {(loginMethod === 'email' ? errors.email : errors.mobile) && (
                  <Text className="text-red-500 text-xs pl-2">
                    {loginMethod === 'email' ? errors.email : errors.mobile}
                  </Text>
                )}
              </View>

              {/* Password Input - Only for Email Login */}
              {loginMethod === 'email' && (
                <View className="gap-2">
                  <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold pl-2">Password</Text>
                  <View className="relative">
                    <TextInput
                      className="w-full h-14 rounded-full px-6 text-base"
                      style={{
                        backgroundColor: inputBgColor,
                        borderWidth: 1,
                        borderColor: inputBorderColor,
                        color: colors.textPrimary
                      }}
                      placeholder="Enter your password"
                      placeholderTextColor={colors.textSecondary}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity
                      className="absolute right-4 top-0 bottom-0 justify-center"
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <MaterialIcons
                        name={showPassword ? 'visibility' : 'visibility-off'}
                        size={20}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password && (
                    <Text className="text-red-500 text-xs pl-2">{errors.password}</Text>
                  )}
                  <View className="items-end pr-2 pt-1">
                    <TouchableOpacity>
                      <Text className="text-sm font-semibold text-primary">
                        Forgot Password?
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Login/Get OTP Button */}
              <TouchableOpacity
                className="w-full h-14 rounded-full bg-primary items-center justify-center mt-2"
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={{ color: colors.primaryDark }} className="text-base font-bold">
                  {isLoading
                    ? (loginMethod === 'email' ? 'Logging in...' : 'Sending OTP...')
                    : (loginMethod === 'email' ? 'Log In' : 'Get OTP')
                  }
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Divider */}
            <View className="relative my-8">
              <View className="absolute inset-0 items-center justify-center">
                <View style={{ borderTopColor: colors.border }} className="w-full border-t" />
              </View>
              <View className="relative items-center justify-center">
                <Text style={{ backgroundColor: colors.background, color: colors.textSecondary }} className="px-3 text-sm font-medium">
                  Or continue with
                </Text>
              </View>
            </View>

            {/* Social Login Buttons */}
            <View className="flex-row gap-4">
              <TouchableOpacity
                className="flex-1 h-14 rounded-full flex-row items-center justify-center gap-3"
                style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor }}
                onPress={() => promptAsync()}
                disabled={!request || isGoogleLoading}
              >
                {isGoogleLoading ? (
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                  <MaterialIcons name="login" size={20} color={colors.textPrimary} />
                )}
                <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">
                  {isGoogleLoading ? 'Signing in...' : 'Google'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 h-14 rounded-full flex-row items-center justify-center gap-3"
                style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor }}
                onPress={() => showAlert({
                  title: 'Coming Soon',
                  message: 'Apple login will be available soon',
                  icon: 'info-outline',
                  buttons: [{ text: 'OK', style: 'default' }]
                })}
              >
                <MaterialIcons name="apple" size={20} color={colors.textPrimary} />
                <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">Apple</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View className="pt-8 items-center">
              <Text style={{ color: colors.textSecondary }} className="text-base">
                Don't have an account?{' '}
                <Text
                  className="font-extrabold text-primary"
                  onPress={() => navigation.navigate('Register')}
                >
                  Sign Up
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Custom Alert */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        icon={alertConfig.icon as any}
        iconColor={alertConfig.iconColor}
        onClose={hideAlert}
      />
    </SafeAreaView >
  );
}

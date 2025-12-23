
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useLoginMutation } from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import { setEligibilityCompleted, setSpendingCompleted, setUserProfile } from '../../store/slices/userSlice';
import Button from '../../components/Button';
import Header from '../../components/Header';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();

  const [loginMethod, setLoginMethod] = useState<'email' | 'mobile'>('email');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; mobile?: string }>({});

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

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      {/* Background Gradient Effects */}
      <View className="absolute top-0 right-0 w-[300px] h-[300px] -mr-20 -mt-20 opacity-10">
        <LinearGradient
          colors={['#46ec13', 'transparent']}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </View>
      <View className="absolute bottom-0 left-0 w-[200px] h-[200px] -ml-20 -mb-20 opacity-5">
        <LinearGradient
          colors={['#46ec13', 'transparent']}
          style={{ flex: 1, borderRadius: 100 }}
        />
      </View>

      {/* Header */}
      {/* <View className="flex-row items-center justify-between px-4 pb-2 pt-4 z-10">
        <View className="flex-row items-center gap-2">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-primary/20">
            <MaterialIcons name="credit-score" size={24} color="#46ec13" />
          </View>
          <Text className="text-lg font-bold text-white">CreditUp</Text>
        </View>
        <TouchableOpacity className="w-10 h-10 items-center justify-center rounded-full">
          <MaterialIcons name="help-outline" size={24} color="#9ca3af" />
        </TouchableOpacity>
      </View> */}
      {/* bring header a little down */}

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
              <Text className="text-white text-[32px] font-extrabold mb-2 text-center">
                Welcome Back
              </Text>
              <Text className="text-gray-400 text-base font-medium text-center">
                Securely login to your account
              </Text>
            </View>

            {/* Tab Selector */}
            <View className="mb-8 p-1.5 bg-[#1e271c] rounded-full flex-row gap-1 border border-[#2a3627]">
              <TouchableOpacity
                className={`flex-1 py-2.5 rounded-full ${loginMethod === 'email' ? 'bg-primary' : ''
                  }`}
                onPress={() => setLoginMethod('email')}
              >
                <Text
                  className={`text-sm font-bold text-center ${loginMethod === 'email' ? 'text-[#0d160b]' : 'text-gray-400'
                    }`}
                >
                  Email
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-2.5 rounded-full ${loginMethod === 'mobile' ? 'bg-primary' : ''
                  }`}
                onPress={() => setLoginMethod('mobile')}
              >
                <Text
                  className={`text-sm font-semibold text-center ${loginMethod === 'mobile' ? 'text-[#0d160b]' : 'text-gray-400'
                    }`}
                >
                  Mobile Number
                </Text>
              </TouchableOpacity>
            </View>

            {/* Form */}
            <View className="gap-5">
              {/* Email/Mobile Input */}
              <View className="gap-2">
                <Text className="text-white text-sm font-semibold pl-2">
                  {loginMethod === 'email' ? 'Email Address' : 'Mobile Number'}
                </Text>
                <View className="relative">
                  <TextInput
                    className="w-full h-14 rounded-full text-white border border-[#41543b] bg-[#1e271c] px-6 text-base"
                    placeholder={loginMethod === 'email' ? 'name@example.com' : '1234567890'}
                    placeholderTextColor="#a3b99d"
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
                      color="#a3b99d"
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
                  <Text className="text-white text-sm font-semibold pl-2">Password</Text>
                  <View className="relative">
                    <TextInput
                      className="w-full h-14 rounded-full text-white border border-[#41543b] bg-[#1e271c] px-6 text-base"
                      placeholder="Enter your password"
                      placeholderTextColor="#a3b99d"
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
                        color="#a3b99d"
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
                <Text className="text-[#0d160b] text-base font-bold">
                  {isLoading
                    ? (loginMethod === 'email' ? 'Logging in...' : 'Sending OTP...')
                    : (loginMethod === 'email' ? 'Log In' : 'Get OTP')
                  }
                </Text>
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View className="relative my-8">
              <View className="absolute inset-0 items-center justify-center">
                <View className="w-full border-t border-gray-700" />
              </View>
              <View className="relative items-center justify-center">
                <Text className="bg-background-dark px-3 text-sm font-medium text-gray-400">
                  Or continue with
                </Text>
              </View>
            </View>

            {/* Social Login Buttons */}
            <View className="flex-row gap-4">
              <TouchableOpacity
                className="flex-1 h-14 rounded-full border border-[#41543b] bg-[#1e271c] flex-row items-center justify-center gap-3"
                onPress={() => showAlert({
                  title: 'Coming Soon',
                  message: 'Google login will be available soon',
                  icon: 'info-outline',
                  buttons: [{ text: 'OK', style: 'default' }]
                })}
              >
                <MaterialIcons name="login" size={20} color="#fff" />
                <Text className="text-sm font-bold text-white">Google</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 h-14 rounded-full border border-[#41543b] bg-[#1e271c] flex-row items-center justify-center gap-3"
                onPress={() => showAlert({
                  title: 'Coming Soon',
                  message: 'Apple login will be available soon',
                  icon: 'info-outline',
                  buttons: [{ text: 'OK', style: 'default' }]
                })}
              >
                <MaterialIcons name="apple" size={20} color="#fff" />
                <Text className="text-sm font-bold text-white">Apple</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View className="pt-8 items-center">
              <Text className="text-gray-400 text-base">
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
    </SafeAreaView>
  );
}

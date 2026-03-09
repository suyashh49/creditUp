/** @jsxImportSource nativewind */
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useRegisterMutation, useCompleteGoogleProfileMutation } from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type RegisterScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
  route: RouteProp<RootStackParamList, 'Register'>;
};

export default function RegisterScreen({ navigation, route }: RegisterScreenProps) {
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const [completeGoogleProfile, { isLoading: isGoogleLoading }] = useCompleteGoogleProfileMutation();
  const { colors, isDark } = useTheme();

  // Check if coming from Google OAuth
  const fromGoogle = route.params?.fromGoogle || false;
  const googleId = route.params?.google_id || '';

  const [formData, setFormData] = useState({
    full_name: route.params?.full_name || '',
    email: route.params?.email || '',
    mobile_number: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<any>({});

  // Theme-aware input styles
  const inputBgColor = isDark ? '#1e271c' : '#f9fafb';
  const inputBorderColor = isDark ? '#41543b' : '#e5e7eb';
  const disabledInputBgColor = isDark ? '#151d13' : '#f3f4f6';

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.full_name) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.mobile_number) {
      newErrors.mobile_number = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile_number)) {
      newErrors.mobile_number = 'Mobile number must be 10 digits';
    }

    // Password only required for non-Google registration
    if (!fromGoogle) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      if (fromGoogle) {
        // Google registration — create user via complete-profile endpoint
        const result = await completeGoogleProfile({
          google_id: googleId,
          email: formData.email,
          full_name: formData.full_name,
          mobile_number: formData.mobile_number,
        }).unwrap();

        // Set credentials temporarily (user still needs OTP verification)
        dispatch(setCredentials({ user: result.data.user, token: result.data.token }));

        // Navigate to OTP screen for mobile verification
        navigation.navigate('OTP', {
          mobile_number: formData.mobile_number,
          isNewUser: true,
        });
      } else {
        // Standard email registration
        const result = await register({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password,
          mobile_number: formData.mobile_number,
        }).unwrap();

        dispatch(setCredentials(result.data));
      }
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error?.data?.message || 'An error occurred'
      );
    }
  };

  const buttonLoading = fromGoogle ? isGoogleLoading : isLoading;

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

      {/* Header */}
      <View className="px-4 pb-2 pt-4 z-10">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            className="w-12 h-12 items-center justify-center rounded-full"
            onPress={() => navigation.navigate('Login')}
          >
            <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <View className="absolute left-0 right-0 items-center pointer-events-none">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 rounded-full bg-primary items-center justify-center">
                <MaterialIcons name="trending-up" size={20} color={colors.primaryDark} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="font-bold text-2xl">CreditUp</Text>
            </View>
          </View>
          <View className="w-12" />
        </View>
      </View>


      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-4 pt-2 z-10 w-full">
            {/* Title */}
            <View className="items-center pt-4 pb-2">
              <Text style={{ color: colors.textPrimary }} className="text-[32px] font-extrabold text-center mb-2">
                {fromGoogle ? 'Complete Your Profile' : 'Unlock Your Credit Potential'}
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-base text-center px-4 mb-8">
                {fromGoogle
                  ? 'Just a few more details to get you started with CreditUp.'
                  : 'Join CreditUp to find the perfect card for your new career.'}
              </Text>
            </View>

            {/* Google Badge (only for Google registration) */}
            {fromGoogle && (
              <View className="flex-row items-center justify-center gap-2 mb-6 py-3 px-4 rounded-full self-center"
                style={{ backgroundColor: isDark ? '#1e271c' : '#f0fdf4', borderWidth: 1, borderColor: isDark ? '#2a3627' : '#bbf7d0' }}
              >
                <MaterialIcons name="verified" size={18} color={colors.primary} />
                <Text style={{ color: colors.primary }} className="text-sm font-semibold">
                  Verified via Google
                </Text>
              </View>
            )}

            {/* Form */}
            <View className="gap-5">
              {/* Full Name Input */}
              <View className="gap-2">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold ml-1">
                  Full Name
                </Text>
                <View className="relative">
                  <TextInput
                    className="w-full h-14 rounded-full pl-12 pr-4 text-base"
                    style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor, color: colors.textPrimary }}
                    placeholder="Enter your full name"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.full_name}
                    onChangeText={(text) =>
                      setFormData({ ...formData, full_name: text })
                    }
                  />
                  <View className="absolute left-4 top-0 bottom-0 justify-center">
                    <MaterialIcons name="person" size={24} color={colors.textSecondary} />
                  </View>
                </View>
                {errors.full_name && (
                  <Text className="text-red-500 text-xs ml-1">
                    {errors.full_name}
                  </Text>
                )}
              </View>

              {/* Email Input */}
              <View className="gap-2">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold ml-1">
                  Email
                </Text>
                <View className="relative">
                  <TextInput
                    className="w-full h-14 rounded-full pl-12 pr-12 text-base"
                    style={{
                      backgroundColor: fromGoogle ? disabledInputBgColor : inputBgColor,
                      borderWidth: 1,
                      borderColor: inputBorderColor,
                      color: fromGoogle ? colors.textSecondary : colors.textPrimary,
                    }}
                    placeholder="name@company.com"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.email}
                    onChangeText={(text) =>
                      setFormData({ ...formData, email: text })
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!fromGoogle}
                  />
                  <View className="absolute left-4 top-0 bottom-0 justify-center">
                    <MaterialIcons name="email" size={24} color={colors.textSecondary} />
                  </View>
                  {fromGoogle ? (
                    <View className="absolute right-4 top-0 bottom-0 justify-center">
                      <MaterialIcons name="lock" size={20} color={colors.textSecondary} />
                    </View>
                  ) : (
                    formData.email && /\S+@\S+\.\S+/.test(formData.email) && (
                      <View className="absolute right-4 top-0 bottom-0 justify-center">
                        <MaterialIcons name="check-circle" size={24} color={colors.primary} />
                      </View>
                    )
                  )}
                </View>
                {errors.email && (
                  <Text className="text-red-500 text-xs ml-1">{errors.email}</Text>
                )}
              </View>

              {/* Mobile Number Input */}
              <View className="gap-2">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold ml-1">
                  Mobile Number
                </Text>
                <View className="relative">
                  <TextInput
                    className="w-full h-14 rounded-full pl-12 pr-4 text-base"
                    style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor, color: colors.textPrimary }}
                    placeholder="1234567890"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.mobile_number}
                    onChangeText={(text) =>
                      setFormData({ ...formData, mobile_number: text })
                    }
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                  <View className="absolute left-4 top-0 bottom-0 justify-center">
                    <MaterialIcons name="smartphone" size={24} color={colors.textSecondary} />
                  </View>
                </View>
                {errors.mobile_number && (
                  <Text className="text-red-500 text-xs ml-1">
                    {errors.mobile_number}
                  </Text>
                )}
              </View>

              {/* Password Input — Hidden for Google registration */}
              {!fromGoogle && (
                <View className="gap-2">
                  <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold ml-1">
                    Password
                  </Text>
                  <View className="relative">
                    <TextInput
                      className="w-full h-14 rounded-full pl-12 pr-12 text-base"
                      style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor, color: colors.textPrimary }}
                      placeholder="Create a password"
                      placeholderTextColor={colors.textSecondary}
                      value={formData.password}
                      onChangeText={(text) =>
                        setFormData({ ...formData, password: text })
                      }
                      secureTextEntry={!showPassword}
                    />
                    <View className="absolute left-4 top-0 bottom-0 justify-center">
                      <MaterialIcons name="lock" size={24} color={colors.textSecondary} />
                    </View>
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
                    <Text className="text-red-500 text-xs ml-1">
                      {errors.password}
                    </Text>
                  )}
                </View>
              )}
            </View>

            {/* Spacer */}
            <View className="flex-1 min-h-[40px]" />

            {/* Footer */}
            <View className="gap-5 pb-8 pt-4">
              {/* Sign Up Button */}
              <TouchableOpacity
                className="w-full h-14 bg-primary rounded-full items-center justify-center flex-row"
                onPress={handleRegister}
                disabled={buttonLoading}
              >
                <Text style={{ color: colors.primaryDark }} className="text-lg font-bold">
                  {buttonLoading
                    ? 'Creating Account...'
                    : fromGoogle
                      ? 'Continue & Verify Mobile'
                      : 'Sign Up'}
                </Text>
                {!buttonLoading && (
                  <MaterialIcons
                    name="arrow-forward"
                    size={20}
                    color={colors.primaryDark}
                    style={{ marginLeft: 8 }}
                  />
                )}
              </TouchableOpacity>

              {/* Login Link */}
              <View className="flex-row items-center justify-center gap-2">
                <Text style={{ color: colors.textSecondary }} className="text-sm font-medium">
                  Already a member?
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text className="text-primary text-sm font-bold">Log in</Text>
                </TouchableOpacity>
              </View>

              {/* Security Badge */}
              <View className="flex-row items-center justify-center gap-2 mt-4 opacity-60">
                <MaterialIcons name="lock" size={18} color={colors.textSecondary} />
                <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">
                  Bank-grade Security
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

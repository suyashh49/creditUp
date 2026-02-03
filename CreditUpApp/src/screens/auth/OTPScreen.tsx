import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  useSendOTPMutation,
  useVerifyOTPMutation,
} from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import { setEligibilityCompleted, setSpendingCompleted, setUserProfile } from '../../store/slices/userSlice';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type OTPScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OTP'>;
  route: RouteProp<RootStackParamList, 'OTP'>;
};

export default function OTPScreen({ navigation, route }: OTPScreenProps) {
  const dispatch = useAppDispatch();
  const [sendOTP, { isLoading: isSending }] = useSendOTPMutation();
  const [verifyOTP, { isLoading: isVerifying }] = useVerifyOTPMutation();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  const { colors, isDark } = useTheme();

  const [mobileNumber] = useState(route.params?.mobile_number || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);

  // OTP input refs
  const otpRefs = useRef<Array<TextInput | null>>([]);

  // Auto-send OTP when screen loads
  useEffect(() => {
    handleSendOTP();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleSendOTP = async () => {
    try {
      const result = await sendOTP({ mobile_number: mobileNumber }).unwrap();
      setTimer(30);

      // Show dev OTP in development
      if (result.otp && __DEV__) {
        showAlert({
          title: 'OTP Sent',
          message: `OTP sent to ${mobileNumber} \n Dev OTP: ${result.otp}`,
          icon: 'check-circle',
          buttons: [{ text: 'OK', style: 'default' }]
        });
      }
    } catch (error: any) {
      showAlert({
        title: 'Error',
        message: error?.data?.message || 'Failed to send OTP',
        icon: 'error-outline',
        iconColor: '#ef4444',
        buttons: [{ text: 'OK', style: 'default' }]
      });
    }
  };

  const handleVerifyOTP = async (skipValidation = false, providedOtp?: string) => {
    const otpCode = providedOtp || otp.join('');
    if (!skipValidation && otpCode.length !== 6) {
      showAlert({
        title: 'Incomplete OTP',
        message: 'Please enter the complete 6-digit OTP',
        icon: 'info-outline',
        buttons: [{ text: 'OK', style: 'default' }]
      });
      return;
    }

    try {
      const result = await verifyOTP({
        mobile_number: mobileNumber,
        otp: otpCode,
      }).unwrap();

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
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Invalid OTP. Please try again.';

      // Check if it's a "user not registered" error
      const isUserNotRegistered = errorMessage.toLowerCase().includes('not found') ||
        errorMessage.toLowerCase().includes('does not exist') ||
        errorMessage.toLowerCase().includes('please provide full name and email');

      if (isUserNotRegistered) {
        showAlert({
          title: 'User Not Registered',
          message: 'No account found with this mobile number. Please sign up to CreditUp',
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
          title: 'Verification Failed',
          message: errorMessage,
          icon: 'error-outline',
          iconColor: '#ef4444',
          buttons: [{ text: 'OK', style: 'default' }]
        });
      }
    }
  };

  const handleOTPChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all 6 digits entered
    if (index === 5 && value) {
      const completeOtp = [...newOtp];
      completeOtp[5] = value;
      if (completeOtp.every(digit => digit)) {
        const otpString = completeOtp.join('');
        setOtp(completeOtp);
        // Auto-verify after a short delay, pass the complete OTP directly
        setTimeout(() => handleVerifyOTP(true, otpString), 300);
      }
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const maskNumber = (number: string) => {
    if (number.length !== 10) return number;
    return `${number.slice(0, 2)}***${number.slice(-4)}`;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Effects */}
      <View className="absolute top-0 right-0 w-[300px] h-[300px] -mr-20 -mt-20 opacity-10">
        <LinearGradient
          colors={[colors.primary, 'transparent']}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </View>

      {/* Header with Back Button */}
      <View className="flex-row items-center justify-between px-4 pt-2 pb-2">
        <TouchableOpacity
          className="w-12 h-12 items-center justify-center"
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Header />
        </View>
        <View className="w-12" />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View className="flex-1 items-center px-6 pt-8">
          {/* Icon Illustration */}
          <View className="mb-8 mt-4 relative">
            <View className="absolute inset-0 bg-primary/20 rounded-full" style={{ width: 96, height: 96, opacity: 0.3 }} />
            <View
              className="relative p-5 rounded-full border border-primary/30 shadow-xl"
              style={{ backgroundColor: colors.surface, shadowColor: colors.primary, shadowOpacity: 0.15, shadowRadius: 15 }}
            >
              <MaterialIcons name="lock-person" size={48} color={colors.primary} />
            </View>
          </View>

          {/* Headline */}
          <Text style={{ color: colors.textPrimary }} className="text-[32px] font-bold text-center mb-4 tracking-tight">
            Verify it's you
          </Text>

          {/* Subtitle */}
          <Text style={{ color: colors.textSecondary }} className="text-base font-medium text-center leading-relaxed mb-10 max-w-xs">
            We sent a 6-digit code to{'\n'}
            <Text style={{ color: colors.textPrimary, fontWeight: 'bold' }}>+91 {maskNumber(mobileNumber)}</Text>.{'\n'}
            Enter it below to secure your account.
          </Text>

          {/* OTP Input */}
          <View className="w-full mb-8">
            <View className="flex-row justify-between gap-2">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => (otpRefs.current[index] = ref)}
                  className="w-12 h-14 text-center text-2xl font-bold border-2 rounded-2xl"
                  style={[
                    { backgroundColor: colors.surface, color: colors.textPrimary },
                    digit
                      ? { borderColor: colors.primary, shadowColor: colors.primary, shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } }
                      : { borderColor: colors.borderLight }
                  ]}
                  value={digit}
                  onChangeText={(value) => handleOTPChange(index, value)}
                  onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(index, key)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  autoFocus={index === 0}
                  placeholder="•"
                  placeholderTextColor={colors.textSecondary}
                />
              ))}
            </View>
          </View>

          {/* Timer / Resend */}
          <View className="flex-col items-center gap-2 mb-auto">
            <Text style={{ color: colors.textSecondary }} className="text-sm font-medium">
              Didn't receive the code?
            </Text>
            {timer > 0 ? (
              <View className="flex-row items-center gap-2 px-4 py-2 rounded-full">
                <MaterialIcons name="schedule" size={18} color={colors.primary} />
                <Text className="text-primary font-bold text-sm">
                  Resend code in {formatTime(timer)}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={handleSendOTP}
                className="flex-row items-center gap-2 px-4 py-2 rounded-full"
                style={{ backgroundColor: isDark ? 'transparent' : colors.surface }}
              >
                <MaterialIcons name="refresh" size={18} color={colors.primary} />
                <Text className="text-primary font-bold text-sm">Resend Code</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Action Button */}
          <View className="w-full mt-8 mb-4">
            <TouchableOpacity
              onPress={() => handleVerifyOTP()}
              disabled={isVerifying || otp.join('').length !== 6}
              className={`w-full h-14 rounded-full items-center justify-center flex-row gap-2 ${isVerifying || otp.join('').length !== 6 ? 'bg-primary/40' : 'bg-primary'}`}
              activeOpacity={0.8}
              style={{
                shadowColor: colors.primary,
                shadowOpacity: 0.39,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 4 }
              }}
            >
              <Text style={{ color: colors.primaryDark }} className="font-bold text-lg">
                {isVerifying ? 'Verifying...' : 'Verify & Continue'}
              </Text>
              {!isVerifying && (
                <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
              )}
            </TouchableOpacity>
          </View>
        </View>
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


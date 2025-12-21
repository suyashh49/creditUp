import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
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
import Input from '../../components/Input';
import Button from '../../components/Button';
import Header from '../../components/Header';

type OTPScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OTP'>;
  route: RouteProp<RootStackParamList, 'OTP'>;
};

export default function OTPScreen({ navigation, route }: OTPScreenProps) {
  const dispatch = useAppDispatch();
  const [sendOTP, { isLoading: isSending }] = useSendOTPMutation();
  const [verifyOTP, { isLoading: isVerifying }] = useVerifyOTPMutation();

  const [mobileNumber, setMobileNumber] = useState(route.params?.mobile_number || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState('');

  // OTP input refs
  const otpRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleSendOTP = async () => {
    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError('Please enter a valid mobile number');
      return;
    }

    try {
      const result = await sendOTP({ mobile_number: mobileNumber }).unwrap();
      setOtpSent(true);
      setTimer(60);
      Alert.alert('OTP Sent', `OTP sent to ${mobileNumber}${result.otp ? `\n\nDev OTP: ${result.otp}` : ''}`);
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter complete OTP');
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
      Alert.alert('Verification Failed', error?.data?.message || 'Invalid OTP');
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
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <View className="px-4 pt-4 pb-6">
          <TouchableOpacity
            className="w-10 h-10 items-center justify-center"
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="px-6">
          <Text className="text-white text-3xl font-bold mb-2">
            {otpSent ? 'Verify OTP' : 'Mobile Login'}
          </Text>
          <Text className="text-text-secondary text-base mb-8">
            {otpSent
              ? `Enter the OTP sent to ${mobileNumber}`
              : 'Enter your mobile number to receive OTP'}
          </Text>

          {!otpSent ? (
            <>
              <Input
                label="Mobile Number"
                placeholder="Enter your mobile number"
                value={mobileNumber}
                onChangeText={(text) => {
                  setMobileNumber(text);
                  setError('');
                }}
                keyboardType="phone-pad"
                maxLength={10}
                icon="phone"
                error={error}
                containerStyle={{ marginBottom: 24 }}
              />

              <Button
                title="Send OTP"
                onPress={handleSendOTP}
                loading={isSending}
                fullWidth
                icon="send"
              />
            </>
          ) : (
            <>
              {/* OTP Input */}
              <View className="flex-row justify-between mb-6">
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => (otpRefs.current[index] = ref)}
                    className="w-12 h-14 bg-surface-dark border border-white/10 rounded-xl text-white text-center text-xl font-bold"
                    value={digit}
                    onChangeText={(value) => handleOTPChange(index, value)}
                    onKeyPress={({ nativeEvent: { key } }) =>
                      handleKeyPress(index, key)
                    }
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                  />
                ))}
              </View>

              {/* Resend OTP */}
              <View className="flex-row items-center justify-center mb-6">
                {timer > 0 ? (
                  <Text className="text-text-secondary text-sm">
                    Resend OTP in {timer}s
                  </Text>
                ) : (
                  <TouchableOpacity onPress={handleSendOTP}>
                    <Text className="text-primary text-sm font-bold">
                      Resend OTP
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <Button
                title="Verify & Login"
                onPress={handleVerifyOTP}
                loading={isVerifying}
                fullWidth
                icon="check"
              />

              {/* Change Number */}
              <TouchableOpacity
                className="mt-4"
                onPress={() => {
                  setOtpSent(false);
                  setOtp(['', '', '', '', '', '']);
                }}
              >
                <Text className="text-text-secondary text-sm text-center">
                  Change Mobile Number
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

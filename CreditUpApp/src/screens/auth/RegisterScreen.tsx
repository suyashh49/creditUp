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
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useRegisterMutation } from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Header from '../../components/Header';
type RegisterScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    mobile_number: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<any>({});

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
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile_number)) {
      newErrors.mobile_number = 'Invalid mobile number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      const result = await register({
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        mobile_number: formData.mobile_number,
      }).unwrap();

      dispatch(setCredentials(result.data));
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error?.data?.message || 'An error occurred'
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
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
              Create Account
            </Text>
            <Text className="text-text-secondary text-base mb-8">
              Sign up to get started with CreditUp
            </Text>

            {/* Full Name Input */}
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChangeText={(text) =>
                setFormData({ ...formData, full_name: text })
              }
              icon="person"
              error={errors.full_name}
              containerStyle={{ marginBottom: 20 }}
            />

            {/* Email Input */}
            <Input
              label="Email Address"
              placeholder="Enter your email"
              value={formData.email}
              onChangeText={(text) =>
                setFormData({ ...formData, email: text })
              }
              keyboardType="email-address"
              autoCapitalize="none"
              icon="email"
              error={errors.email}
              containerStyle={{ marginBottom: 20 }}
            />

            {/* Mobile Number Input */}
            <Input
              label="Mobile Number"
              placeholder="Enter your mobile number"
              value={formData.mobile_number}
              onChangeText={(text) =>
                setFormData({ ...formData, mobile_number: text })
              }
              keyboardType="phone-pad"
              icon="phone"
              error={errors.mobile_number}
              containerStyle={{ marginBottom: 20 }}
            />

            {/* Password Input */}
            <Input
              label="Password"
              placeholder="Create a password"
              value={formData.password}
              onChangeText={(text) =>
                setFormData({ ...formData, password: text })
              }
              secureTextEntry
              icon="lock"
              error={errors.password}
              containerStyle={{ marginBottom: 20 }}
            />

            {/* Confirm Password Input */}
            <Input
              label="Confirm Password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChangeText={(text) =>
                setFormData({ ...formData, confirmPassword: text })
              }
              secureTextEntry
              icon="lock"
              error={errors.confirmPassword}
              containerStyle={{ marginBottom: 24 }}
            />

            {/* Register Button */}
            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={isLoading}
              fullWidth
              icon="arrow-forward"
            />

            {/* Terms */}
            <Text className="text-text-secondary text-xs text-center mt-4">
              By signing up, you agree to our{' '}
              <Text className="text-primary">Terms of Service</Text> and{' '}
              <Text className="text-primary">Privacy Policy</Text>
            </Text>

            {/* Login Link */}
            <View className="flex-row items-center justify-center mt-6 mb-6">
              <Text className="text-text-secondary text-sm">
                Already have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text className="text-primary text-sm font-bold">
                  Login
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

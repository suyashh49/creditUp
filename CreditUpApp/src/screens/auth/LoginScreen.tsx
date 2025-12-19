
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useLoginMutation } from '../../store/services/authService';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials } from '../../store/slices/authSlice';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Header from '../../components/Header';
type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const result = await login({ email, password }).unwrap();
      dispatch(setCredentials(result.data));
    } catch (error: any) {
      Alert.alert('Login Failed', error?.data?.message || 'An error occurred');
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
              Welcome Back
            </Text>
            <Text className="text-text-secondary text-base mb-8">
              Login to continue your journey
            </Text>

            {/* Email Input */}
            <Input
              label="Email Address"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              icon="email"
              error={errors.email}
              containerStyle={{ marginBottom: 20 }}
            />

            {/* Password Input */}
            <Input
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              icon="lock"
              error={errors.password}
              containerStyle={{ marginBottom: 24 }}
            />

            {/* Login Button */}
            <Button
              title="Login"
              onPress={handleLogin}
              loading={isLoading}
              fullWidth
              icon="arrow-forward"
            />

            {/* Divider */}
            <View className="flex-row items-center my-6">
              <View className="flex-1 h-[1px] bg-white/10" />
              <Text className="text-text-secondary text-sm mx-4">OR</Text>
              <View className="flex-1 h-[1px] bg-white/10" />
            </View>

            {/* Mobile Login Button */}
            <Button
              title="Login with Mobile OTP"
              onPress={() => navigation.navigate('OTP', { mobile_number: '', isNewUser: false })}
              variant="outline"
              fullWidth
              icon="phone"
              style={{ marginBottom: 16 }}
            />

            {/* Google Login Button */}
            <Button
              title="Login with Google"
              onPress={() => Alert.alert('Coming Soon', 'Google login will be available soon')}
              variant="secondary"
              fullWidth
              icon="login"
            />

            {/* Register Link */}
            <View className="flex-row items-center justify-center mt-8">
              <Text className="text-text-secondary text-sm">
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text className="text-primary text-sm font-bold">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

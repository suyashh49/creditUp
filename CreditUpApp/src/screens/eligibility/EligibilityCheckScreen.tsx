import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useCheckEligibilityMutation } from '../../store/services/eligibilityService';
import { useAppDispatch } from '../../hooks/redux';
import { setEligibilityCompleted, setUserProfile } from '../../store/slices/userSlice';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Header from '../../components/Header';

type EligibilityCheckScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EligibilityCheck'>;
};

const EMPLOYMENT_TYPES = [
  { value: 'salaried_private', label: 'Salaried - Private Sector' },
  { value: 'salaried_government', label: 'Salaried - Government' },
  { value: 'self_employed', label: 'Self Employed' },
  { value: 'business_owner', label: 'Business Owner' },
  { value: 'freelancer', label: 'Freelancer' },
];

export default function EligibilityCheckScreen({
  navigation,
}: EligibilityCheckScreenProps) {
  const dispatch = useAppDispatch();
  const [checkEligibility, { isLoading }] = useCheckEligibilityMutation();

  const [formData, setFormData] = useState({
    age: '',
    monthly_salary: '',
    employment_type: '',
    credit_score: '',
  });

  const [errors, setErrors] = useState<any>({});
  const [showCreditScore, setShowCreditScore] = useState(false);

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else if (parseInt(formData.age) < 18 || parseInt(formData.age) > 80) {
      newErrors.age = 'Age must be between 18 and 80';
    }

    if (!formData.monthly_salary) {
      newErrors.monthly_salary = 'Monthly salary is required';
    } else if (parseInt(formData.monthly_salary) < 0) {
      newErrors.monthly_salary = 'Invalid salary';
    }

    if (!formData.employment_type) {
      newErrors.employment_type = 'Employment type is required';
    }

    if (showCreditScore && formData.credit_score) {
      const score = parseInt(formData.credit_score);
      if (score < 300 || score > 900) {
        newErrors.credit_score = 'Credit score must be between 300 and 900';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckEligibility = async () => {
    if (!validateForm()) return;

    try {
      const result = await checkEligibility({
        age: parseInt(formData.age),
        monthly_salary: parseFloat(formData.monthly_salary),
        employment_type: formData.employment_type,
        credit_score: formData.credit_score ? parseInt(formData.credit_score) : undefined,
      }).unwrap();

      // Update user profile in Redux
      dispatch(setUserProfile({
        age: parseInt(formData.age),
        monthly_salary: parseFloat(formData.monthly_salary),
        employment_type: formData.employment_type,
        credit_score: formData.credit_score ? parseInt(formData.credit_score) : undefined,
        is_eligible: result.data.is_eligible,
      }));

      dispatch(setEligibilityCompleted(true));

      if (result.data.is_eligible) {
        // Navigate to spending profiler
        navigation.navigate('SpendingProfiler');
      } else {
        // Navigate to not eligible screen
        navigation.navigate('NotEligible', {
          reasons: result.data.reasons || [],
          suggestions: result.data.suggestions || [],
          recheck_date: result.data.recheck_date,
        });
      }
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to check eligibility');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Page Title */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold mb-2">
            Check Eligibility
          </Text>
          <Text className="text-text-secondary text-base">
            Let's see if you qualify for a credit card
          </Text>
        </View>

        {/* Content */}
        <View className="px-6 py-4">
          {/* Age */}
          <Input
            label="Age"
            placeholder="Enter your age"
            value={formData.age}
            onChangeText={(text) => setFormData({ ...formData, age: text })}
            keyboardType="number-pad"
            icon="cake"
            error={errors.age}
            containerStyle={{ marginBottom: 20 }}
          />

          {/* Monthly Salary */}
          <Input
            label="Monthly In-hand Salary (₹)"
            placeholder="Enter your monthly salary"
            value={formData.monthly_salary}
            onChangeText={(text) =>
              setFormData({ ...formData, monthly_salary: text })
            }
            keyboardType="number-pad"
            icon="account-balance-wallet"
            error={errors.monthly_salary}
            containerStyle={{ marginBottom: 20 }}
          />

          {/* Employment Type */}
          <View className="mb-5">
            <Text className="text-white text-sm font-semibold mb-3">
              Employment Type
            </Text>
            {EMPLOYMENT_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                className={`flex-row items-center bg-surface-dark border rounded-xl px-4 py-4 mb-2 ${formData.employment_type === type.value
                    ? 'border-primary'
                    : 'border-white/10'
                  }`}
                onPress={() =>
                  setFormData({ ...formData, employment_type: type.value })
                }
              >
                <View
                  className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${formData.employment_type === type.value
                      ? 'border-primary'
                      : 'border-white/30'
                    }`}
                >
                  {formData.employment_type === type.value && (
                    <View className="w-3 h-3 rounded-full bg-primary" />
                  )}
                </View>
                <Text className="text-white text-base">{type.label}</Text>
              </TouchableOpacity>
            ))}
            {errors.employment_type && (
              <Text className="text-red-500 text-xs mt-1 ml-1">
                {errors.employment_type}
              </Text>
            )}
          </View>

          {/* Credit Score Section */}
          <Card
            title="Credit Score"
            icon="trending-up"
            style={{ marginBottom: 20 }}
          >
            <Text className="text-text-secondary text-sm mb-4">
              Do you know your credit score?
            </Text>

            <View className="flex-row gap-3 mb-4">
              <TouchableOpacity
                className={`flex-1 py-3 rounded-xl border ${showCreditScore ? 'bg-primary/10 border-primary' : 'border-white/10'
                  }`}
                onPress={() => setShowCreditScore(true)}
              >
                <Text
                  className={`text-center font-semibold ${showCreditScore ? 'text-primary' : 'text-white'
                    }`}
                >
                  Yes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-3 rounded-xl border ${!showCreditScore ? 'bg-primary/10 border-primary' : 'border-white/10'
                  }`}
                onPress={() => {
                  setShowCreditScore(false);
                  setFormData({ ...formData, credit_score: '' });
                }}
              >
                <Text
                  className={`text-center font-semibold ${!showCreditScore ? 'text-primary' : 'text-white'
                    }`}
                >
                  No
                </Text>
              </TouchableOpacity>
            </View>

            {showCreditScore ? (
              <Input
                placeholder="Enter your credit score (300-900)"
                value={formData.credit_score}
                onChangeText={(text) =>
                  setFormData({ ...formData, credit_score: text })
                }
                keyboardType="number-pad"
                error={errors.credit_score}
              />
            ) : (
              <TouchableOpacity
                className="flex-row items-center justify-between bg-white/5 p-4 rounded-xl"
                onPress={() => navigation.navigate('CreditScoreInfo')}
              >
                <Text className="text-primary text-sm font-semibold">
                  How to check your credit score?
                </Text>
                <MaterialIcons name="arrow-forward" size={18} color="#46ec13" />
              </TouchableOpacity>
            )}
          </Card>

          {/* Check Eligibility Button */}
          <Button
            title="Check Eligibility"
            onPress={handleCheckEligibility}
            loading={isLoading}
            fullWidth
            icon="check-circle"
            style={{ marginBottom: 20 }}
          />

          {/* Info Card */}
          <View className="bg-primary/10 border border-primary/20 p-4 rounded-xl">
            <View className="flex-row items-center gap-2 mb-2">
              <MaterialIcons name="info" size={20} color="#46ec13" />
              <Text className="text-primary text-sm font-bold">
                Why we need this?
              </Text>
            </View>
            <Text className="text-text-secondary text-sm">
              This information helps us determine your eligibility and recommend
              the best credit cards suited for your profile.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

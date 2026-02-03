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
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useCheckEligibilityMutation } from '../../store/services/eligibilityService';
import { useGetUserProfileQuery } from '../../store/services/userService';
import { useAppDispatch } from '../../hooks/redux';
import { setEligibilityCompleted, setUserProfile } from '../../store/slices/userSlice';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type EligibilityCheckScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EligibilityCheck'>;
};

const EMPLOYMENT_TYPES = [
  { value: 'salaried_private', label: 'Salaried' },
  { value: 'private_sector', label: 'Private Sector' },
  { value: 'self_employed', label: 'Self-Employed' },
  { value: 'salaried_government', label: 'Government / PSU' },
];

export default function EligibilityCheckScreen({
  navigation,
}: EligibilityCheckScreenProps) {
  const dispatch = useAppDispatch();
  const [checkEligibility, { isLoading }] = useCheckEligibilityMutation();
  const { data: profileData, isLoading: isProfileLoading } = useGetUserProfileQuery();
  const { colors, isDark } = useTheme();

  const [currentStep, setCurrentStep] = useState(0); // 0 = credit score, 1 = personal details
  const [formData, setFormData] = useState({
    age: 24,
    monthly_salary: 45000,
    employment_type: 'salaried_private',
    credit_score: 750,
  });

  const [errors, setErrors] = useState<any>({});
  const [showCreditScore, setShowCreditScore] = useState(true);
  const [showEmploymentDropdown, setShowEmploymentDropdown] = useState(false);
  const [ageText, setAgeText] = useState('24'); // Temporary state for age input
  const [creditScoreText, setCreditScoreText] = useState('750'); // Temporary state for credit score input
  const hasLoadedProfileData = useRef(false);

  // Theme-aware input styles
  const inputBgColor = isDark ? '#1e271c' : '#f9fafb';
  const inputBorderColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';

  // Fetch and populate stored profile data from DB
  useEffect(() => {
    // Only load data once when component mounts and profile data is available
    if (profileData?.data?.profile && !hasLoadedProfileData.current) {
      try {
        const profile = profileData.data.profile;
        const updatedFormData: any = {};
        let hasStoredData = false;

        // Check and populate credit score - ensure it's a number
        if (profile.credit_score) {
          const creditScore = Number(profile.credit_score);
          if (!isNaN(creditScore) && creditScore >= 300 && creditScore <= 900) {
            updatedFormData.credit_score = creditScore;
            hasStoredData = true;
          }
        }

        // Check and populate age - ensure it's a number
        if (profile.age) {
          const age = Number(profile.age);
          if (!isNaN(age) && age >= 18 && age <= 80) {
            updatedFormData.age = age;
            hasStoredData = true;
          }
        }

        // Check and populate monthly salary - ensure it's a number
        if (profile.monthly_salary) {
          const salary = Number(profile.monthly_salary);
          if (!isNaN(salary) && salary > 0) {
            updatedFormData.monthly_salary = salary;
            hasStoredData = true;
          }
        }

        // Check and populate employment type - ensure it's a string
        if (profile.employment_type && typeof profile.employment_type === 'string') {
          const isValidEmploymentType = EMPLOYMENT_TYPES.some(
            (type) => type.value === profile.employment_type
          );
          if (isValidEmploymentType) {
            updatedFormData.employment_type = profile.employment_type;
            hasStoredData = true;
          }
        }

        // Update formData if we have any stored data
        if (hasStoredData && Object.keys(updatedFormData).length > 0) {
          setFormData((prev) => ({
            ...prev,
            ...updatedFormData,
          }));

          // Update text inputs as well
          if (updatedFormData.credit_score !== undefined) {
            setCreditScoreText(String(updatedFormData.credit_score));
          }
          if (updatedFormData.age !== undefined) {
            setAgeText(String(updatedFormData.age));
          }

          // Mark as loaded
          hasLoadedProfileData.current = true;
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
        // Don't crash, just use default values
        hasLoadedProfileData.current = true;
      }
    }
  }, [profileData]);

  const validateForm = () => {
    const newErrors: any = {};

    if (formData.age < 18 || formData.age > 80) {
      newErrors.age = 'Age must be between 18 and 80';
    }

    if (formData.monthly_salary < 0) {
      newErrors.monthly_salary = 'Invalid salary';
    }

    if (!formData.employment_type) {
      newErrors.employment_type = 'Employment type is required';
    }

    if (showCreditScore && formData.credit_score) {
      const score = formData.credit_score;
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
        age: formData.age,
        monthly_salary: formData.monthly_salary,
        employment_type: formData.employment_type,
        credit_score: showCreditScore ? formData.credit_score : undefined,
      }).unwrap();

      // Update user profile in Redux
      dispatch(setUserProfile({
        age: formData.age,
        monthly_salary: formData.monthly_salary,
        employment_type: formData.employment_type,
        credit_score: showCreditScore ? formData.credit_score : undefined,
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

  const handleBackPress = () => {
    if (currentStep === 1) {
      setCurrentStep(0);
    } else {
      navigation.goBack();
    }
  };

  const getCreditScoreLabel = (score: number) => {
    if (score >= 750) return { text: 'Excellent Score', color: '#10b981', bgColor: '#10b981' };
    if (score >= 650) return { text: 'Good Score', color: '#3b82f6', bgColor: '#3b82f6' };
    if (score >= 550) return { text: 'Fair Score', color: '#f59e0b', bgColor: '#f59e0b' };
    return { text: 'Needs Improvement', color: '#ef4444', bgColor: '#ef4444' };
  };

  const scoreLabel = getCreditScoreLabel(formData.credit_score);

  const selectedEmployment = EMPLOYMENT_TYPES.find(t => t.value === formData.employment_type);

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
      <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
        {currentStep === 1 ? (
          <TouchableOpacity
            className="w-12 h-12 items-center justify-center rounded-full"
            onPress={handleBackPress}
          >
            <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View className="w-12" />
        )}
        <View className="items-center flex-1">
          <Header />
        </View>
        <View className="w-12" />
      </View>

      {/* Progress Indicator */}
      <View className="flex-row items-center justify-center gap-2 py-6">
        <View className={`h-1.5 rounded-full ${currentStep === 0 ? 'w-8 bg-primary' : 'w-1.5 bg-primary/40'}`} />
        <View style={{ backgroundColor: currentStep === 1 ? colors.primary : colors.borderLight }} className="h-1.5 w-1.5 rounded-full" />
        <View style={{ backgroundColor: colors.borderLight }} className="h-1.5 w-1.5 rounded-full" />
        <View style={{ backgroundColor: colors.borderLight }} className="h-1.5 w-1.5 rounded-full" />
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 0 ? (
          /* Credit Score Step */
          <View className="flex-1 px-6">
            {/* Title */}
            <View className="py-2">
              <Text style={{ color: colors.textPrimary }} className="text-[32px] font-extrabold text-center mb-3">
                What is your current <Text className="text-primary">Credit Score</Text>?
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-base text-center">
                Enter your score or check it instantly using your PAN card.
              </Text>
            </View>

            <View className="h-6" />

            {/* Credit Score Display */}
            <View className="items-center justify-center relative">
              <View className="relative z-10 flex-row items-baseline gap-1">
                <TextInput
                  className="text-[80px] font-bold text-center min-w-[200px]"
                  style={{ color: colors.textPrimary }}
                  value={creditScoreText}
                  onChangeText={(text) => {
                    // Allow any input while typing
                    setCreditScoreText(text);
                  }}
                  onBlur={() => {
                    // Validate and update formData when done editing
                    const numValue = parseInt(creditScoreText);
                    if (isNaN(numValue) || numValue < 300) {
                      setFormData({ ...formData, credit_score: 300 });
                      setCreditScoreText('300');
                    } else if (numValue > 900) {
                      setFormData({ ...formData, credit_score: 900 });
                      setCreditScoreText('900');
                    } else {
                      setFormData({ ...formData, credit_score: numValue });
                      setCreditScoreText(numValue.toString());
                    }
                  }}
                  onFocus={() => {
                    // Sync creditScoreText with current score when focusing
                    setCreditScoreText(formData.credit_score.toString());
                  }}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <Text style={{ color: colors.textSecondary, opacity: 0.2 }} className="text-2xl font-medium">/ 900</Text>
              </View>
              <View
                className="px-3 py-1 rounded-full text-xs font-bold mt-2 border flex-row items-center gap-1.5"
                style={{
                  backgroundColor: `${scoreLabel.bgColor}20`,
                  borderColor: `${scoreLabel.bgColor}50`,
                }}
              >
                <MaterialIcons name="verified" size={16} color={scoreLabel.color} />
                <Text className="text-xs font-bold" style={{ color: scoreLabel.color }}>
                  {scoreLabel.text}
                </Text>
              </View>
            </View>

            {/* Slider */}
            <View className="mt-10 mb-2 w-full">
              <View className="flex-row justify-between text-xs font-semibold mb-3 px-1">
                <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold">300</Text>
                <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold">900</Text>
              </View>
              <View className="relative h-6 items-center">
                <Slider
                  style={{ width: '100%', height: 40 }}
                  minimumValue={300}
                  maximumValue={900}
                  step={10}
                  value={formData.credit_score}
                  onValueChange={(value: number) => {
                    const roundedValue = Math.round(value);
                    setFormData({ ...formData, credit_score: roundedValue });
                    setCreditScoreText(roundedValue.toString());
                  }}
                  minimumTrackTintColor={colors.primary}
                  maximumTrackTintColor={isDark ? '#1e271c' : '#e5e7eb'}
                  thumbTintColor={colors.primary}
                />
              </View>
            </View>

            {/* Divider */}
            <View className="flex-row items-center gap-3 mt-8 mb-4 opacity-60">
              <View style={{ backgroundColor: colors.borderLight }} className="h-px flex-1" />
              <Text style={{ color: colors.textSecondary }} className="text-[10px] uppercase tracking-widest font-bold">
                Or check via PAN
              </Text>
              <View style={{ backgroundColor: colors.borderLight }} className="h-px flex-1" />
            </View>

            {/* Check Score Button */}
            <TouchableOpacity
              onPress={() => navigation.navigate('CreditScoreInfo')}
              className="p-4 rounded-2xl flex-row items-center gap-4 overflow-hidden"
              style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor }}
            >
              <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }} className="w-12 h-12 rounded-full items-center justify-center">
                <MaterialIcons name="badge" size={24} color={colors.textPrimary} />
              </View>
              <View className="flex-1">
                <Text style={{ color: colors.textPrimary }} className="text-sm font-bold mb-0.5">
                  Check My Credit Score
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">
                  Use PAN card • Takes 30s
                </Text>
              </View>
              <MaterialIcons name="arrow-forward-ios" size={16} color={colors.borderLight} />
            </TouchableOpacity>

            <View className="flex-1" />

            {/* Continue Button */}
            <View className="py-6">
              <TouchableOpacity
                className={`w-full h-14 bg-primary rounded-full items-center justify-center flex-row gap-2 ${isProfileLoading ? 'opacity-50' : ''}`}
                onPress={() => setCurrentStep(1)}
                disabled={isProfileLoading}
              >
                <Text style={{ color: colors.primaryDark }} className="font-bold text-lg">
                  {isProfileLoading ? 'Loading...' : 'Continue'}
                </Text>
                {!isProfileLoading && (
                  <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Personal Details Step */
          <View className="flex-1">
            {/* Fixed Title - Not in ScrollView */}
            <View className="px-6 pt-2 pb-4">
              <Text style={{ color: colors.textPrimary }} className="text-[32px] font-bold mb-3">
                Eligibility: Your Details
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-base font-medium">
                Enter your employment and financial details to check your card compatibility.
              </Text>
            </View>

            {/* Scrollable Content */}
            <ScrollView
              className="flex-1 px-6"
              showsVerticalScrollIndicator={false}
            >
              {/* Employment Type Dropdown */}
              <View className="mb-8">
                <Text style={{ color: colors.textPrimary }} className="text-lg font-bold mb-4">Employment Type</Text>
                <TouchableOpacity
                  className="rounded-2xl px-6 py-5 flex-row items-center justify-between"
                  style={{ backgroundColor: inputBgColor, borderWidth: 2, borderColor: 'transparent' }}
                  onPress={() => setShowEmploymentDropdown(!showEmploymentDropdown)}
                >
                  <Text style={{ color: colors.textPrimary }} className="text-lg font-medium">
                    {selectedEmployment?.label || 'Select employment type'}
                  </Text>
                  <MaterialIcons
                    name={showEmploymentDropdown ? "expand-less" : "expand-more"}
                    size={24}
                    color={colors.primary}
                  />
                </TouchableOpacity>

                {showEmploymentDropdown && (
                  <View
                    className="rounded-2xl mt-2 overflow-hidden"
                    style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor }}
                  >
                    {EMPLOYMENT_TYPES.map((type, index) => (
                      <TouchableOpacity
                        key={type.value}
                        className="px-6 py-4 flex-row items-center justify-between"
                        style={index < EMPLOYMENT_TYPES.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.borderLight } : undefined}
                        onPress={() => {
                          setFormData({ ...formData, employment_type: type.value });
                          setShowEmploymentDropdown(false);
                        }}
                      >
                        <Text
                          style={{ color: formData.employment_type === type.value ? colors.primary : colors.textPrimary }}
                          className="text-lg font-medium"
                        >
                          {type.label}
                        </Text>
                        {formData.employment_type === type.value && (
                          <MaterialIcons name="check-circle" size={20} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Age with Editable Input */}
              <View className="mb-8">
                <View className="flex-row items-center justify-between mb-4">
                  <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">Age</Text>
                  <View className="bg-primary/10 px-2 py-1 rounded-md">
                    <Text className="text-xs font-semibold text-primary">Years</Text>
                  </View>
                </View>
                <View
                  className="flex-row items-center justify-between rounded-full p-2 pr-6"
                  style={{ backgroundColor: inputBgColor, borderWidth: 1, borderColor: inputBorderColor }}
                >
                  <TouchableOpacity
                    className="w-12 h-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                    onPress={() => {
                      if (formData.age > 18) {
                        const newAge = formData.age - 1;
                        setFormData({ ...formData, age: newAge });
                        setAgeText(newAge.toString());
                      }
                    }}
                  >
                    <MaterialIcons name="remove" size={24} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <TextInput
                    className="text-2xl font-bold text-center w-20"
                    style={{ color: colors.textPrimary }}
                    value={ageText}
                    onChangeText={(text) => {
                      // Allow any input while typing
                      setAgeText(text);
                    }}
                    onBlur={() => {
                      // Validate and update formData when done editing
                      const numValue = parseInt(ageText);
                      if (isNaN(numValue) || numValue < 18) {
                        setFormData({ ...formData, age: 18 });
                        setAgeText('18');
                      } else if (numValue > 80) {
                        setFormData({ ...formData, age: 80 });
                        setAgeText('80');
                      } else {
                        setFormData({ ...formData, age: numValue });
                        setAgeText(numValue.toString());
                      }
                    }}
                    onFocus={() => {
                      // Sync ageText with current age when focusing
                      setAgeText(formData.age.toString());
                    }}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <TouchableOpacity
                    className="w-12 h-12 items-center justify-center rounded-full bg-primary"
                    onPress={() => {
                      if (formData.age < 80) {
                        const newAge = formData.age + 1;
                        setFormData({ ...formData, age: newAge });
                        setAgeText(newAge.toString());
                      }
                    }}
                  >
                    <MaterialIcons name="add" size={24} color={colors.primaryDark} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Monthly Salary */}
              <View className="mb-6">
                <Text style={{ color: colors.textPrimary }} className="text-lg font-bold mb-2">
                  Monthly In-hand Takeaway Income
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-sm mb-4">
                  Post-tax amount deposited to bank
                </Text>
                <View className="relative w-full mb-6">
                  <Text style={{ color: colors.textSecondary, opacity: 0.5 }} className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-light">
                    ₹
                  </Text>
                  <TextInput
                    className="w-full bg-transparent text-5xl font-bold py-4 pl-8"
                    style={{ color: colors.textPrimary, borderBottomWidth: 2, borderBottomColor: colors.borderLight }}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    value={formData.monthly_salary.toLocaleString()}
                    onChangeText={(text) => {
                      const numValue = parseInt(text.replace(/,/g, '')) || 0;
                      setFormData({ ...formData, monthly_salary: numValue });
                    }}
                    keyboardType="number-pad"
                  />
                </View>
                <View className="relative pt-1">
                  <Slider
                    style={{ width: '100%', height: 40 }}
                    minimumValue={10000}
                    maximumValue={200000}
                    step={1000}
                    value={formData.monthly_salary}
                    onValueChange={(value: number) =>
                      setFormData({ ...formData, monthly_salary: Math.round(value) })
                    }
                    minimumTrackTintColor={colors.primary}
                    maximumTrackTintColor={isDark ? '#1e271c' : '#e5e7eb'}
                    thumbTintColor={colors.primary}
                  />
                  <View className="flex-row justify-between mt-2">
                    <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">₹10k</Text>
                    <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">₹100k</Text>
                    <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">₹200k+</Text>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Fixed Check Eligibility Button - Not in ScrollView */}
            <View className="px-6 pt-4 pb-6" style={{ backgroundColor: colors.background }}>
              <TouchableOpacity
                className="w-full bg-primary h-14 rounded-full items-center justify-center flex-row gap-2"
                onPress={handleCheckEligibility}
                disabled={isLoading}
              >
                <Text style={{ color: colors.primaryDark }} className="text-lg font-bold">
                  {isLoading ? 'Checking...' : 'Check Eligibility'}
                </Text>
                {!isLoading && (
                  <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}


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
      <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
        {currentStep === 1 ? (
          <TouchableOpacity
            className="w-12 h-12 items-center justify-center rounded-full"
            onPress={handleBackPress}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View className="w-12" />
        )}
        <View className="items-center flex-1">
          {/* <Text className="text-white text-lg font-bold">
            {currentStep === 0 ? 'Profiler' : 'Eligibility Check'}
          </Text>
          <Text className="text-xs text-gray-400 font-medium">
            {currentStep === 0 ? 'Financial Health' : ''}
          </Text> */}
          <Header />
        </View>
        <View className="w-12" />
      </View>

      {/* Progress Indicator */}
      <View className="flex-row items-center justify-center gap-2 py-6">
        <View className={`h-1.5 rounded-full ${currentStep === 0 ? 'w-8 bg-primary' : 'w-1.5 bg-primary/40'}`} />
        <View className={`h-1.5 w-1.5 rounded-full ${currentStep === 1 ? 'bg-primary' : 'bg-white/20'}`} />
        <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
        <View className="h-1.5 w-1.5 rounded-full bg-white/20" />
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
              <Text className="text-white text-[32px] font-extrabold text-center mb-3">
                What is your current <Text className="text-primary">Credit Score</Text>?
              </Text>
              <Text className="text-gray-400 text-base text-center">
                Enter your score or check it instantly using your PAN card.
              </Text>
            </View>

            <View className="h-6" />

            {/* Credit Score Display */}
            <View className="items-center justify-center relative">
              <View className="relative z-10 flex-row items-baseline gap-1">
                <TextInput
                  className="text-[80px] font-bold text-white text-center min-w-[200px]"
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
                <Text className="text-2xl text-white/20 font-medium">/ 900</Text>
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
              <View className="flex-row justify-between text-xs font-semibold text-gray-500 mb-3 px-1">
                <Text className="text-gray-500 text-xs font-semibold">300</Text>
                <Text className="text-gray-500 text-xs font-semibold">900</Text>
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
                  minimumTrackTintColor="#46ec13"
                  maximumTrackTintColor="#1e271c"
                  thumbTintColor="#46ec13"
                />
              </View>
            </View>

            {/* Divider */}
            <View className="flex-row items-center gap-3 mt-8 mb-4 opacity-60">
              <View className="h-px bg-white/10 flex-1" />
              <Text className="text-[10px] uppercase tracking-widest font-bold text-gray-400">
                Or check via PAN
              </Text>
              <View className="h-px bg-white/10 flex-1" />
            </View>

            {/* Check Score Button */}
            <TouchableOpacity onPress={() => navigation.navigate('CreditScoreInfo')} className="bg-[#1e271c] border border-white/5 p-4 rounded-2xl flex-row items-center gap-4 overflow-hidden">
              <View className="w-12 h-12 rounded-full bg-white/5 items-center justify-center">
                <MaterialIcons name="badge" size={24} color="#fff" />
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm font-bold mb-0.5">
                  Check My Credit Score
                </Text>
                <Text className="text-gray-400 text-xs font-medium">
                  Use PAN card • Takes 30s
                </Text>
              </View>
              <MaterialIcons name="arrow-forward-ios" size={16} color="#ffffff20" />
            </TouchableOpacity>

            <View className="flex-1" />

            {/* Continue Button */}
            <View className="py-6">
              <TouchableOpacity
                className={`w-full h-14 bg-primary rounded-full items-center justify-center flex-row gap-2 ${isProfileLoading ? 'opacity-50' : ''}`}
                onPress={() => setCurrentStep(1)}
                disabled={isProfileLoading}
              >
                <Text className="text-background-dark font-bold text-lg">
                  {isProfileLoading ? 'Loading...' : 'Continue'}
                </Text>
                {!isProfileLoading && (
                  <MaterialIcons name="arrow-forward" size={20} color="#131811" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Personal Details Step */
          <View className="flex-1">
            {/* Fixed Title - Not in ScrollView */}
            <View className="px-6 pt-2 pb-4">
              <Text className="text-white text-[32px] font-bold mb-3">
                Eligibility: Your Details
              </Text>
              <Text className="text-white/60 text-base font-medium">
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
                <Text className="text-white text-lg font-bold mb-4">Employment Type</Text>
                <TouchableOpacity
                  className="bg-[#1e271c] border-2 border-transparent rounded-2xl px-6 py-5 flex-row items-center justify-between"
                  onPress={() => setShowEmploymentDropdown(!showEmploymentDropdown)}
                >
                  <Text className="text-white text-lg font-medium">
                    {selectedEmployment?.label || 'Select employment type'}
                  </Text>
                  <MaterialIcons
                    name={showEmploymentDropdown ? "expand-less" : "expand-more"}
                    size={24}
                    color="#46ec13"
                  />
                </TouchableOpacity>

                {showEmploymentDropdown && (
                  <View className="bg-[#1e271c] border border-white/5 rounded-2xl mt-2 overflow-hidden">
                    {EMPLOYMENT_TYPES.map((type, index) => (
                      <TouchableOpacity
                        key={type.value}
                        className={`px-6 py-4 flex-row items-center justify-between ${index < EMPLOYMENT_TYPES.length - 1 ? 'border-b border-white/10' : ''
                          }`}
                        onPress={() => {
                          setFormData({ ...formData, employment_type: type.value });
                          setShowEmploymentDropdown(false);
                        }}
                      >
                        <Text
                          className={`text-lg font-medium ${formData.employment_type === type.value ? 'text-primary' : 'text-white'
                            }`}
                        >
                          {type.label}
                        </Text>
                        {formData.employment_type === type.value && (
                          <MaterialIcons name="check-circle" size={20} color="#46ec13" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Age with Editable Input */}
              <View className="mb-8">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white text-lg font-bold">Age</Text>
                  <View className="bg-primary/10 px-2 py-1 rounded-md">
                    <Text className="text-xs font-semibold text-primary">Years</Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between bg-[#1e271c] rounded-full p-2 pr-6 border border-white/5">
                  <TouchableOpacity
                    className="w-12 h-12 items-center justify-center rounded-full bg-white/5"
                    onPress={() => {
                      if (formData.age > 18) {
                        const newAge = formData.age - 1;
                        setFormData({ ...formData, age: newAge });
                        setAgeText(newAge.toString());
                      }
                    }}
                  >
                    <MaterialIcons name="remove" size={24} color="#fff" />
                  </TouchableOpacity>
                  <TextInput
                    className="text-white text-2xl font-bold text-center w-20"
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
                    <MaterialIcons name="add" size={24} color="#131811" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Monthly Salary */}
              <View className="mb-6">
                <Text className="text-white text-lg font-bold mb-2">
                  Monthly In-hand Takeaway Income
                </Text>
                <Text className="text-white/40 text-sm mb-4">
                  Post-tax amount deposited to bank
                </Text>
                <View className="relative w-full mb-6">
                  <Text className="absolute left-0 top-1/2 -translate-y-1/2 text-white/50 text-4xl font-light">
                    ₹
                  </Text>
                  <TextInput
                    className="w-full bg-transparent border-b-2 border-white/10 text-white text-5xl font-bold py-4 pl-8"
                    placeholder="0"
                    placeholderTextColor="#ffffff20"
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
                    minimumTrackTintColor="#46ec13"
                    maximumTrackTintColor="#1e271c"
                    thumbTintColor="#46ec13"
                  />
                  <View className="flex-row justify-between text-xs text-white/40 mt-2">
                    <Text className="text-xs text-white/40 font-medium">₹10k</Text>
                    <Text className="text-xs text-white/40 font-medium">₹100k</Text>
                    <Text className="text-xs text-white/40 font-medium">₹200k+</Text>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Fixed Check Eligibility Button - Not in ScrollView */}
            <View className="px-6 pt-4 pb-6 bg-background-dark">
              <TouchableOpacity
                className="w-full bg-primary h-14 rounded-full items-center justify-center flex-row gap-2"
                onPress={handleCheckEligibility}
                disabled={isLoading}
              >
                <Text className="text-black text-lg font-bold">
                  {isLoading ? 'Checking...' : 'Check Eligibility'}
                </Text>
                {!isLoading && (
                  <MaterialIcons name="arrow-forward" size={20} color="#131811" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

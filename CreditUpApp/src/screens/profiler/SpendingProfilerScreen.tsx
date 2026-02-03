import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useSaveSpendingDataMutation, useGetUserProfileQuery } from '../../store/services/userService';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setSpendingCompleted } from '../../store/slices/userSlice';
import Header from '../../components/Header';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { useTheme } from '../../context/ThemeContext';

type SpendingProfilerScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SpendingProfiler'>;
};

const SPENDING_CATEGORIES = [
  {
    key: 'rent',
    label: 'Rent / Housing',
    subtitle: 'Monthly rent or mortgage',
    icon: 'home',
    inputType: 'slider',
    max: 50000,
    section: 'Essentials'
  },
  {
    key: 'groceries',
    label: 'Groceries',
    subtitle: 'Food & household items',
    icon: 'shopping-cart',
    inputType: 'slider',
    max: 50000,
    section: 'Essentials'
  },
  {
    key: 'utilities',
    label: 'Utilities & Recharges',
    subtitle: 'Electricity, Wifi, Mobile',
    icon: 'bolt',
    inputType: 'slider',
    max: 50000,
    section: 'Services'
  },
  {
    key: 'fuel',
    label: 'Fuel & Commute',
    subtitle: 'Petrol, Uber, Metro card',
    icon: 'local-gas-station',
    inputType: 'slider',
    max: 50000,
    section: 'Services'
  },
  {
    key: 'dining',
    label: 'Dining & Food Delivery',
    subtitle: 'Restaurants & Swiggy/Zomato',
    icon: 'restaurant',
    inputType: 'slider',
    max: 50000,
    section: 'Lifestyle'
  },
  {
    key: 'online_general',
    label: 'Online Shopping',
    subtitle: 'Amazon, Myntra, etc.',
    icon: 'shopping-bag',
    inputType: 'slider',
    max: 50000,
    section: 'Lifestyle'
  },
  {
    key: 'entertainment',
    label: 'Entertainment',
    subtitle: 'Movies, OTT, Events',
    icon: 'movie',
    inputType: 'slider',
    max: 50000,
    section: 'Lifestyle'
  },
  {
    key: 'travel',
    label: 'Travel',
    subtitle: 'Flights, Hotels, Vacation',
    icon: 'flight',
    inputType: 'slider',
    max: 50000,
    section: 'Lifestyle'
  },
];

export default function SpendingProfilerScreen({
  navigation,
}: SpendingProfilerScreenProps) {
  const dispatch = useAppDispatch();
  const [saveSpendingData, { isLoading }] = useSaveSpendingDataMutation();
  const { data: profileData, isLoading: isProfileLoading } = useGetUserProfileQuery();
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  const { profile } = useAppSelector((state) => state.user);
  const { colors, isDark } = useTheme();

  // Calculate smart defaults based on monthly income
  const calculateSmartDefaults = () => {
    const monthlyIncome = profile?.monthly_salary || 50000; // Default to 50k if not set

    // Typical Indian spending patterns (as % of monthly income)
    return {
      rent: Math.round(monthlyIncome * 0.125),           // 12.5% - Rent/Housing
      groceries: Math.round(monthlyIncome * 0.05),      // 5% - Groceries
      utilities: Math.round(monthlyIncome * 0.03),      // 3% - Utilities & Recharges
      fuel: Math.round(monthlyIncome * 0.04),           // 4% - Fuel & Commute
      dining: Math.round(monthlyIncome * 0.066),         // 6.6% - Dining & Food Delivery
      online_general: Math.round(monthlyIncome * 0.066), // 6.6% - Online Shopping
      entertainment: Math.round(monthlyIncome * 0.04),  // 4% - Entertainment
      travel: Math.round(monthlyIncome * 0.066),         // 6.6% - Travel
      offline_general: 0,                               // Keep offline general at 0
    };
  };

  const [spending, setSpending] = useState<{ [key: string]: number }>(calculateSmartDefaults());
  const [isDataFromDB, setIsDataFromDB] = useState(false);

  // State for temporary text input values (for editable estimate fields)
  const [tempTextValues, setTempTextValues] = useState<{ [key: string]: string }>({});

  // Theme-aware card styles
  const cardBgColor = isDark ? '#1e271c' : '#ffffff';
  const cardBorderColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
  const footerBgColor = isDark ? '#1e271c' : '#ffffff';
  const footerGradient = isDark
    ? ['transparent', '#142210', '#142210'] as const
    : ['transparent', '#ffffff', '#ffffff'] as const;

  const updateSpending = (key: string, value: number) => {
    setSpending({ ...spending, [key]: Math.round(value) });
  };

  const updateTempText = (key: string, text: string) => {
    setTempTextValues({ ...tempTextValues, [key]: text });
  };

  // Fetch spending data from DB and populate if available
  useEffect(() => {
    if (profileData?.data?.profile?.spending_data) {
      const storedSpending = profileData.data.profile.spending_data as { [key: string]: number };

      // Check if stored spending has any non-zero values
      const hasValidData = Object.values(storedSpending).some((val: any) => val > 0);

      if (hasValidData) {
        // Merge stored data with smart defaults to ensure all categories exist
        const smartDefaults = calculateSmartDefaults();
        const mergedSpending: { [key: string]: number } = { ...smartDefaults };

        // Override with stored values
        Object.keys(storedSpending).forEach((key) => {
          if (storedSpending[key] !== undefined && storedSpending[key] !== null) {
            mergedSpending[key] = storedSpending[key];
          }
        });

        setSpending(mergedSpending);
        setIsDataFromDB(true);
      }
    }
  }, [profileData]);

  // Show info alert on first load
  useEffect(() => {
    if (!isProfileLoading) {
      const monthlyIncome = profile?.monthly_salary || 50000;

      if (isDataFromDB) {
        showAlert({
          title: 'Saved Spending Data',
          message: 'We\'ve loaded your previously saved spending data. Feel free to adjust these values as needed.',
          icon: 'history',
          iconColor: '#3b82f6',
          buttons: [{ text: 'Got it', style: 'default' }]
        });
      } else {
        showAlert({
          title: 'Smart Predictions',
          message: `We've prefilled spending estimates based on your monthly income of ₹${monthlyIncome.toLocaleString('en-IN')}. Feel free to adjust these values to match your actual spending.`,
          icon: 'auto-awesome',
          iconColor: colors.primary,
          buttons: [{ text: 'Got it', style: 'default' }]
        });
      }
    }
  }, [isProfileLoading, isDataFromDB]); // Trigger when data is loaded

  const calculateTotal = () => {
    return Object.values(spending).reduce((total, value) => {
      return total + (value || 0);
    }, 0);
  };

  const getRiskScore = () => {
    const total = calculateTotal();
    if (total < 20000) return { text: 'Low Risk', color: colors.primary, icon: 'verified-user' };
    if (total < 50000) return { text: 'Medium Risk', color: '#3b82f6', icon: 'shield' };
    return { text: 'High Risk', color: '#f59e0b', icon: 'warning' };
  };

  const handleSaveSpending = async () => {
    const spendingData: any = {};
    let hasData = false;

    Object.keys(spending).forEach((key) => {
      const value = spending[key];
      if (!isNaN(value) && value > 0) {
        spendingData[key] = value;
        hasData = true;
      } else {
        spendingData[key] = 0;
      }
    });

    if (!hasData) {
      showAlert({
        title: 'Error',
        message: 'Please enter at least one spending category',
        icon: 'error-outline',
        iconColor: '#ef4444',
        buttons: [{ text: 'OK', style: 'default' }]
      });
      return;
    }

    try {
      await saveSpendingData({ spending_data: spendingData }).unwrap();
      dispatch(setSpendingCompleted(true));

      showAlert({
        title: 'Success',
        message: "Spending profile saved! Now let's find your perfect credit card.",
        icon: 'check-circle',
        iconColor: colors.primary,
        buttons: [{ text: 'Continue', onPress: () => navigation.navigate('MainTabs'), style: 'default' }]
      });
    } catch (error: any) {
      showAlert({
        title: 'Error',
        message: error?.data?.message || 'Failed to save spending data',
        icon: 'error-outline',
        iconColor: '#ef4444',
        buttons: [{ text: 'OK', style: 'default' }]
      });
    }
  };

  const riskScore = getRiskScore();

  // Group categories by section
  const sections = ['Essentials', 'Services', 'Lifestyle'];
  const categoriesBySection = sections.map(section => ({
    title: section,
    icon: section === 'Essentials' ? 'cottage' : section === 'Services' ? 'construction' : 'shopping-bag',
    categories: SPENDING_CATEGORIES.filter(cat => cat.section === section)
  }));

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
      <Header />

      {/* Title Section */}
      <View className="px-6 pt-2 pb-4">
        <View className="flex-row justify-between items-end mb-2">
          <View className="flex-1">
            <Text style={{ color: colors.textPrimary }} className="text-[32px] font-extrabold leading-tight">
              Calibrate{'\t'}
              <Text className="text-primary">Your Spend</Text>
            </Text>
          </View>
          <MaterialIcons name="equalizer" size={32} color={colors.primary} style={{ opacity: 0.8 }} />
        </View>
        <Text style={{ color: colors.textSecondary }} className="text-sm font-medium leading-normal">
          Tell us where your money goes to find your perfect card match.
        </Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 220 }}
        showsVerticalScrollIndicator={false}
        className="flex-1 px-4 pt-4"
      >
        {categoriesBySection.map((section, sectionIdx) => (
          <View key={section.title} className={sectionIdx > 0 ? 'mt-6' : ''}>
            {/* Section Header */}
            <View className="flex-row items-center gap-2 px-2 mb-4">
              <MaterialIcons name={section.icon as any} size={20} color={colors.primary} />
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">{section.title}</Text>
            </View>

            {/* Category Cards */}
            {section.categories.map((category) => (
              <View
                key={category.key}
                className="rounded-2xl p-5 mb-4"
                style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
              >
                {/* Card Header */}
                <View className="flex-row justify-between items-start mb-4">
                  <View className="flex-1">
                    <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-1">
                      {category.label}
                    </Text>
                    <Text style={{ color: colors.textSecondary }} className="text-xs">
                      {category.subtitle}
                    </Text>
                  </View>
                  <MaterialIcons
                    name={category.icon as any}
                    size={24}
                    color={colors.textSecondary}
                  />
                </View>

                {/* Input */}
                {category.inputType === 'text' ? (
                  <View className="relative">
                    <View className="absolute left-4 top-0 bottom-0 justify-center z-10">
                      <Text style={{ color: colors.textSecondary }} className="font-bold text-xl">
                        ₹
                      </Text>
                    </View>
                    <TextInput
                      className="w-full font-bold text-xl rounded-lg py-3 pl-10 pr-4 border-2 border-transparent focus:border-primary"
                      style={{ backgroundColor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.03)', color: colors.textPrimary }}
                      placeholder="0"
                      placeholderTextColor={colors.textSecondary}
                      value={spending[category.key] ? spending[category.key].toString() : ''}
                      onChangeText={(text) => {
                        const numValue = parseInt(text.replace(/[^0-9]/g, '')) || 0;
                        updateSpending(category.key, numValue);
                      }}
                      keyboardType="number-pad"
                    />
                  </View>
                ) : (
                  <View>
                    <View className="flex-row justify-between items-end mb-2">
                      <Text style={{ color: colors.textSecondary }} className="text-xs font-mono tracking-wide">
                        ESTIMATE
                      </Text>
                      <View className="flex-row items-center">
                        <Text className="text-2xl font-mono font-bold text-primary">₹</Text>
                        <TextInput
                          className="text-2xl font-mono font-bold text-primary min-w-[80px] text-right"
                          value={tempTextValues[category.key] !== undefined
                            ? tempTextValues[category.key]
                            : (spending[category.key] || 0).toLocaleString('en-IN')
                          }
                          onChangeText={(text) => {
                            // Allow typing while maintaining comma formatting
                            updateTempText(category.key, text.replace(/[^0-9]/g, ''));
                          }}
                          onFocus={() => {
                            // On focus, show raw number without formatting
                            updateTempText(category.key, (spending[category.key] || 0).toString());
                          }}
                          onBlur={() => {
                            // On blur, validate and update spending
                            const numValue = parseInt(tempTextValues[category.key] || '0');
                            const maxValue = category.max || 100000;
                            if (!isNaN(numValue)) {
                              const validValue = Math.min(Math.max(0, numValue), maxValue);
                              updateSpending(category.key, validValue);
                            }
                            // Clear temp text to show formatted value again
                            const newTempValues = { ...tempTextValues };
                            delete newTempValues[category.key];
                            setTempTextValues(newTempValues);
                          }}
                          keyboardType="number-pad"
                          maxLength={8}
                        />
                      </View>
                    </View>
                    <Slider
                      style={{ width: '100%', height: 40 }}
                      minimumValue={0}
                      maximumValue={category.max || 100000}
                      step={100}
                      value={spending[category.key] || 0}
                      onValueChange={(value) => {
                        updateSpending(category.key, value);
                        // Clear temp text when slider is used
                        if (tempTextValues[category.key] !== undefined) {
                          const newTempValues = { ...tempTextValues };
                          delete newTempValues[category.key];
                          setTempTextValues(newTempValues);
                        }
                      }}
                      minimumTrackTintColor={colors.primary}
                      maximumTrackTintColor={isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}
                      thumbTintColor={colors.primary}
                    />
                    <View className="flex-row justify-between mt-1">
                      <Text style={{ color: colors.textSecondary }} className="text-[10px] uppercase font-bold tracking-wider">
                        Low
                      </Text>
                      <Text style={{ color: colors.textSecondary }} className="text-[10px] uppercase font-bold tracking-wider">
                        Avg
                      </Text>
                      <Text style={{ color: colors.textSecondary }} className="text-[10px] uppercase font-bold tracking-wider">
                        High
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>
        ))}

        <View className="h-4" />
      </ScrollView>

      {/* Sticky Footer */}
      <View className="absolute bottom-0 left-0 right-0 z-30">
        {/* Gradient overlay */}
        <LinearGradient
          colors={footerGradient}
          style={{ position: 'absolute', top: -15, left: 0, right: 0, height: 40 }}
          pointerEvents="none"
        />

        <View
          className="border-t px-5 pt-4 pb-8 rounded-t-3xl"
          style={{ backgroundColor: footerBgColor, borderColor: colors.borderLight }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold uppercase tracking-wider mb-1">
                Total Monthly
              </Text>
              <Text style={{ color: colors.textPrimary }} className="text-2xl font-mono font-extrabold">
                ₹{calculateTotal().toLocaleString('en-IN')}
              </Text>
            </View>
            <View className="h-10 w-px mx-4" style={{ backgroundColor: colors.borderLight }} />
            <View className="items-end">
              <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold mb-1">
                Risk Score
              </Text>
              <View className="flex-row items-center gap-1">
                <Text className="text-sm font-bold" style={{ color: riskScore.color }}>
                  {riskScore.text}
                </Text>
                <MaterialIcons name={riskScore.icon as any} size={16} color={riskScore.color} />
              </View>
            </View>
          </View>

          <TouchableOpacity
            className="w-full flex-row items-center justify-center gap-2 bg-primary py-4 rounded-xl mb-3 active:opacity-90"
            onPress={handleSaveSpending}
            disabled={isLoading}
          >
            <Text style={{ color: colors.primaryDark }} className="text-lg font-bold">
              {isLoading ? 'Analyzing...' : 'Analyze Profile'}
            </Text>
            <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
          </TouchableOpacity>
        </View>
      </View>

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


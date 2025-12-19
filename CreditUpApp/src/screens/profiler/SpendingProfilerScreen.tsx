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
import { useSaveSpendingDataMutation } from '../../store/services/userService';
import { useAppDispatch } from '../../hooks/redux';
import { setSpendingCompleted } from '../../store/slices/userSlice';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Header from '../../components/Header';

type SpendingProfilerScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SpendingProfiler'>;
};

const SPENDING_CATEGORIES = [
  { key: 'groceries', label: 'Groceries', icon: 'shopping-cart' },
  { key: 'rent', label: 'Rent & Maintenance', icon: 'home' },
  { key: 'utilities', label: 'Utility Bills', icon: 'bolt' },
  { key: 'fuel', label: 'Fuel', icon: 'local-gas-station' },
  { key: 'dining', label: 'Dining & Food Delivery', icon: 'restaurant' },
  { key: 'travel', label: 'Travel', icon: 'flight' },
  { key: 'entertainment', label: 'Entertainment', icon: 'movie' },
  { key: 'online_general', label: 'Online Shopping', icon: 'shopping-bag' },
  { key: 'offline_general', label: 'Offline Shopping', icon: 'store' },
];

export default function SpendingProfilerScreen({
  navigation,
}: SpendingProfilerScreenProps) {
  const dispatch = useAppDispatch();
  const [saveSpendingData, { isLoading }] = useSaveSpendingDataMutation();

  const [spending, setSpending] = useState<{ [key: string]: string }>({
    groceries: '',
    rent: '',
    utilities: '',
    fuel: '',
    dining: '',
    travel: '',
    entertainment: '',
    online_general: '',
    offline_general: '',
  });

  const updateSpending = (key: string, value: string) => {
    setSpending({ ...spending, [key]: value });
  };

  const calculateTotal = () => {
    return Object.values(spending).reduce((total, value) => {
      return total + (parseFloat(value) || 0);
    }, 0);
  };

  const handleSaveSpending = async () => {
    const spendingData: any = {};
    let hasData = false;

    Object.keys(spending).forEach((key) => {
      const value = parseFloat(spending[key]);
      if (!isNaN(value) && value > 0) {
        spendingData[key] = value;
        hasData = true;
      } else {
        spendingData[key] = 0;
      }
    });

    if (!hasData) {
      Alert.alert('Error', 'Please enter at least one spending category');
      return;
    }

    try {
      await saveSpendingData({ spending_data: spendingData }).unwrap();
      dispatch(setSpendingCompleted(true));

      Alert.alert(
        'Success',
        'Spending profile saved! Now let\'s find your perfect credit card.',
        [{ text: 'Continue', onPress: () => navigation.navigate('Recommendations') }]
      );
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to save spending data');
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Spending Profile?',
      'We recommend filling this out for accurate recommendations.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => {
            dispatch(setSpendingCompleted(true));
            navigation.navigate('Recommendations');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Page Title */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold mb-2">
            Your Spending Profile
          </Text>
          <Text className="text-text-secondary text-base">
            Tell us your average monthly spending
          </Text>
        </View>

        {/* Content */}
        <View className="px-6 py-4">
          {/* Info Card */}
          <View className="bg-primary/10 border border-primary/20 p-4 rounded-xl mb-6">
            <View className="flex-row items-center gap-2 mb-2">
              <MaterialIcons name="lightbulb" size={20} color="#46ec13" />
              <Text className="text-primary text-sm font-bold">
                Why we need this?
              </Text>
            </View>
            <Text className="text-text-secondary text-sm">
              We'll analyze your spending to recommend cards with the best
              rewards for YOUR spending pattern.
            </Text>
          </View>

          {/* Spending Categories */}
          {SPENDING_CATEGORIES.map((category) => (
            <View key={category.key} className="mb-4">
              <View className="flex-row items-center mb-2">
                <MaterialIcons
                  name={category.icon as any}
                  size={20}
                  color="#46ec13"
                />
                <Text className="text-white text-sm font-semibold ml-2">
                  {category.label}
                </Text>
              </View>
              <Input
                placeholder="Enter monthly amount in ₹"
                value={spending[category.key]}
                onChangeText={(text) => updateSpending(category.key, text)}
                keyboardType="number-pad"
              />
            </View>
          ))}

          {/* Total */}
          <Card
            title="Total Monthly Spend"
            icon="account-balance-wallet"
            style={{ marginTop: 20, marginBottom: 24 }}
          >
            <Text className="text-primary text-3xl font-bold">
              ₹{calculateTotal().toLocaleString('en-IN')}
            </Text>
            <Text className="text-text-secondary text-sm mt-1">
              per month • ₹{(calculateTotal() * 12).toLocaleString('en-IN')} per year
            </Text>
          </Card>

          {/* Actions */}
          <Button
            title="Save & Continue"
            onPress={handleSaveSpending}
            loading={isLoading}
            fullWidth
            icon="arrow-forward"
            style={{ marginBottom: 12 }}
          />

          <TouchableOpacity
            className="py-3"
            onPress={handleSkip}
          >
            <Text className="text-text-secondary text-sm text-center">
              Skip for now
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

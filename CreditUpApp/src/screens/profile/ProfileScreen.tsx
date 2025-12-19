import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Header from '../../components/Header';

type ProfileScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
};

export default function ProfileScreen({ navigation }: ProfileScreenProps) {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-6">
          <Text className="text-white text-3xl font-bold mb-6">Profile</Text>

          {/* User Info */}
          <Card icon="person" style={{ marginBottom: 20 }}>
            <Text className="text-white text-xl font-bold mb-2">
              {user?.full_name}
            </Text>
            <Text className="text-text-secondary text-sm mb-1">
              {user?.email}
            </Text>
            {user?.mobile_number && (
              <Text className="text-text-secondary text-sm">
                {user.mobile_number}
              </Text>
            )}
          </Card>

          {/* Menu Items */}
          <TouchableOpacity
            className="bg-surface-dark border border-white/10 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            onPress={() => navigation.navigate('EligibilityCheck')}
          >
            <View className="flex-row items-center">
              <MaterialIcons name="check-circle" size={24} color="#46ec13" />
              <Text className="text-white ml-3 text-base">Eligibility Check</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#a3b99d" />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-surface-dark border border-white/10 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            onPress={() => navigation.navigate('SpendingProfiler')}
          >
            <View className="flex-row items-center">
              <MaterialIcons name="account-balance-wallet" size={24} color="#46ec13" />
              <Text className="text-white ml-3 text-base">Spending Profile</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#a3b99d" />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-surface-dark border border-white/10 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            onPress={() => navigation.navigate('CardManager')}
          >
            <View className="flex-row items-center">
              <MaterialIcons name="credit-card" size={24} color="#46ec13" />
              <Text className="text-white ml-3 text-base">Card Manager</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#a3b99d" />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-surface-dark border border-white/10 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            onPress={() => navigation.navigate('CreditScoreBooster')}
          >
            <View className="flex-row items-center">
              <MaterialIcons name="trending-up" size={24} color="#46ec13" />
              <Text className="text-white ml-3 text-base">Credit Score Booster</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color="#a3b99d" />
          </TouchableOpacity>

          <Button
            title="Logout"
            onPress={handleLogout}
            variant="outline"
            fullWidth
            icon="logout"
            style={{ marginTop: 20 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


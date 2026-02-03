import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type ReportsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Reports'>;
};

export default function ReportsScreen({ navigation }: ReportsScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Header />
      <ScrollView>
        <View className="px-6 pt-6">
          <Text style={{ color: colors.textPrimary }} className="text-2xl font-bold">Reports & Analytics</Text>
          <Text style={{ color: colors.textSecondary }} className="mt-2">Track your credit journey - Coming soon...</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

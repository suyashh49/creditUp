import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';

type ReportsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Reports'>;
};

export default function ReportsScreen({ navigation }: ReportsScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <Header />
      <ScrollView>
        <View className="px-6 pt-6">
          <Text className="text-white text-2xl font-bold">Reports & Analytics</Text>
          <Text className="text-text-secondary mt-2">Track your credit journey - Coming soon...</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


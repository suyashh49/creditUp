import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type PersonalDetailsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'PersonalDetails'>;
};

export default function PersonalDetailsScreen({ navigation }: PersonalDetailsScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Header />
      <ScrollView>
        <View className="px-6 pt-6">
          <Text style={{ color: colors.textPrimary }} className="text-2xl font-bold">Personal Details</Text>
          <Text style={{ color: colors.textSecondary }} className="mt-2">Coming soon...</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


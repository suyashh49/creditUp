import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type CardManagerScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CardManager'>;
};

export default function CardManagerScreen({ navigation }: CardManagerScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Header />
      <ScrollView>
        <View className="px-6 pt-6">
          <Text style={{ color: colors.textPrimary }} className="text-2xl font-bold">Card Manager</Text>
          <Text style={{ color: colors.textSecondary }} className="mt-2">Manage your credit cards - Coming soon...</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

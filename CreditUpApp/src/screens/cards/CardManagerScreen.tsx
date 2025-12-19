import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';

type CardManagerScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CardManager'>;
};

export default function CardManagerScreen({ navigation }: CardManagerScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <Header />
      <ScrollView>
        <View className="px-6 pt-6">
          <Text className="text-white text-2xl font-bold">Card Manager</Text>
          <Text className="text-text-secondary mt-2">Manage your credit cards - Coming soon...</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


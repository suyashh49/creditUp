import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Card from '../../components/Card';
import Header from '../../components/Header';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

type CreditScoreBoosterScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreditScoreBooster'>;
};

export default function CreditScoreBoosterScreen({ navigation }: CreditScoreBoosterScreenProps) {
  const { colors } = useTheme();

  const tips = [
    {
      title: 'Pay Bills on Time',
      description: 'Payment history accounts for 35% of your credit score',
      icon: 'event',
    },
    {
      title: 'Keep Credit Utilization Low',
      description: 'Try to use less than 30% of your available credit',
      icon: 'pie-chart',
    },
    {
      title: 'Don\'t Close Old Accounts',
      description: 'Length of credit history matters',
      icon: 'history',
    },
    {
      title: 'Limit Hard Inquiries',
      description: 'Too many credit applications can hurt your score',
      icon: 'search',
    },
    {
      title: 'Mix Credit Types',
      description: 'Having different types of credit can help',
      icon: 'category',
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Effects */}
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
      <Header />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-6">
          <Text style={{ color: colors.textPrimary }} className="text-center text-3xl font-bold mb-2">
            Credit Score Booster
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-center text-base mb-6">
            Tips to improve your credit score
          </Text>

          {tips.map((tip, index) => (
            <Card
              key={index}
              title={tip.title}
              subtitle={tip.description}
              icon={tip.icon as any}
              style={{ marginBottom: 16 }}
            >
              <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
                {tip.description}
              </Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

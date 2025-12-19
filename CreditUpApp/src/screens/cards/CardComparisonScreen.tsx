import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useCompareCardsMutation } from '../../store/services/recommendationService';
import Header from '../../components/Header';

type CardComparisonScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CardComparison'>;
  route: RouteProp<RootStackParamList, 'CardComparison'>;
};

export default function CardComparisonScreen({ navigation, route }: CardComparisonScreenProps) {
  const { cardIds } = route.params;
  const [compareCards, { data, isLoading }] = useCompareCardsMutation();

  React.useEffect(() => {
    compareCards({ card_ids: cardIds });
  }, []);

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-dark items-center justify-center">
        <ActivityIndicator size="large" color="#46ec13" />
        <Text className="text-white mt-4">Comparing cards...</Text>
      </SafeAreaView>
    );
  }

  const comparison = data?.data?.comparison || [];

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <View className="px-4 pt-4 pb-6">
          <TouchableOpacity
            className="w-10 h-10 items-center justify-center"
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View className="px-6">
          <Text className="text-white text-3xl font-bold mb-2">
            Card Comparison
          </Text>
          <Text className="text-text-secondary text-base mb-6">
            Side-by-side comparison of {comparison.length} cards
          </Text>

          {/* Comparison Table */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              {/* Headers */}
              <View className="flex-row mb-4">
                <View className="w-40" />
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white font-bold text-sm mb-1">
                      {card.card_name}
                    </Text>
                    <Text className="text-text-secondary text-xs">
                      {card.bank_name}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Net Value */}
              <View className="flex-row mb-2">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Net Annual Value</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-primary font-bold">
                      {formatCurrency(card.net_value)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Total Rewards */}
              <View className="flex-row mb-2">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Total Rewards</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white">
                      {formatCurrency(card.total_rewards)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Annual Fee */}
              <View className="flex-row mb-2">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Annual Fee</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white">
                      {formatCurrency(card.annual_fee)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Joining Fee */}
              <View className="flex-row mb-2">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Joining Fee</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white">
                      {formatCurrency(card.joining_fee)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Min Income */}
              <View className="flex-row mb-2">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Min Income</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white">
                      {formatCurrency(card.min_income)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Min Credit Score */}
              <View className="flex-row mb-6">
                <View className="w-40 justify-center">
                  <Text className="text-text-secondary text-sm">Min Credit Score</Text>
                </View>
                {comparison.map((card: any) => (
                  <View key={card.card_id} className="w-48 ml-2 bg-surface-dark border border-white/10 p-4 rounded-xl">
                    <Text className="text-white">
                      {card.min_credit_score}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


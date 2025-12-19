import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useLazyGetRecommendationsQuery } from '../../store/services/recommendationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Header from '../../components/Header';

type RecommendationsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Recommendations'>;
};

export default function RecommendationsScreen({
  navigation,
}: RecommendationsScreenProps) {
  const [trigger, { data, isLoading, isFetching, refetch }] = useLazyGetRecommendationsQuery();
  const [selectedCards, setSelectedCards] = useState<string[]>([]);

  React.useEffect(() => {
    trigger();
  }, []);

  const toggleCardSelection = (cardId: string) => {
    if (selectedCards.includes(cardId)) {
      setSelectedCards(selectedCards.filter((id) => id !== cardId));
    } else if (selectedCards.length < 3) {
      setSelectedCards([...selectedCards, cardId]);
    }
  };

  const handleCompare = () => {
    if (selectedCards.length >= 2) {
      navigation.navigate('CardComparison', { cardIds: selectedCards });
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-dark items-center justify-center">
        <ActivityIndicator size="large" color="#46ec13" />
        <Text className="text-white mt-4">Analyzing your profile...</Text>
      </SafeAreaView>
    );
  }

  const recommendations = data?.data?.recommendations || [];

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => refetch()}
            tintColor="#46ec13"
          />
        }
      >
        {/* Page Title */}
        <View className="px-6 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold mb-2">
            Your Perfect Match
          </Text>
          <Text className="text-text-secondary text-base">
            Based on your spending of{' '}
            {formatCurrency(data?.data?.total_monthly_spend || 0)}/month
          </Text>
        </View>

        {/* Content */}
        <View className="px-6 py-4">
          {recommendations.length === 0 ? (
            <Card
              title="No Recommendations"
              icon="info"
            >
              <Text className="text-text-secondary text-sm">
                Please complete your spending profile to get personalized recommendations.
              </Text>
              <Button
                title="Update Spending Profile"
                onPress={() => navigation.navigate('SpendingProfiler')}
                variant="outline"
                fullWidth
                style={{ marginTop: 16 }}
              />
            </Card>
          ) : (
            <>
              {/* Compare Button */}
              {selectedCards.length >= 2 && (
                <View className="mb-4">
                  <Button
                    title={`Compare ${selectedCards.length} Cards`}
                    onPress={handleCompare}
                    fullWidth
                    icon="compare"
                  />
                </View>
              )}

              {/* Stats */}
              <View className="flex-row gap-3 mb-6">
                <View className="flex-1 bg-surface-dark border border-white/10 p-4 rounded-2xl">
                  <Text className="text-text-secondary text-xs mb-1">Annual Spend</Text>
                  <Text className="text-white text-lg font-bold">
                    {formatCurrency(data?.data?.total_annual_spend || 0)}
                  </Text>
                </View>
                <View className="flex-1 bg-surface-dark border border-white/10 p-4 rounded-2xl">
                  <Text className="text-text-secondary text-xs mb-1">Cards Analyzed</Text>
                  <Text className="text-white text-lg font-bold">
                    {data?.data?.total_cards_analyzed || 0}
                  </Text>
                </View>
              </View>

              {/* Recommendations */}
              {recommendations.map((card: any, index: number) => (
                <TouchableOpacity
                  key={card.card_id}
                  className={`bg-surface-dark border rounded-2xl p-5 mb-4 ${selectedCards.includes(card.card_id)
                      ? 'border-primary'
                      : 'border-white/10'
                    }`}
                  onPress={() => navigation.navigate('CardDetails', { cardId: card.card_id })}
                  onLongPress={() => toggleCardSelection(card.card_id)}
                >
                  {/* Best Match Badge */}
                  {index === 0 && (
                    <View className="absolute -top-2 -right-2 bg-primary px-3 py-1 rounded-full">
                      <Text className="text-background-dark text-xs font-bold">
                        BEST MATCH
                      </Text>
                    </View>
                  )}

                  {/* Selection Checkbox */}
                  {selectedCards.length > 0 && (
                    <View className="absolute top-4 left-4 z-10">
                      <View
                        className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selectedCards.includes(card.card_id)
                            ? 'bg-primary border-primary'
                            : 'border-white/30'
                          }`}
                      >
                        {selectedCards.includes(card.card_id) && (
                          <MaterialIcons name="check" size={16} color="#131811" />
                        )}
                      </View>
                    </View>
                  )}

                  {/* Card Header */}
                  <View className="flex-row items-start justify-between mb-4">
                    <View className="flex-1">
                      <Text className="text-white text-lg font-bold mb-1">
                        {card.card_name}
                      </Text>
                      <Text className="text-text-secondary text-sm">
                        {card.bank_name}
                      </Text>
                    </View>
                  </View>

                  {/* Value Highlight */}
                  <View className="bg-primary/10 border border-primary/20 p-4 rounded-xl mb-4">
                    <Text className="text-text-secondary text-xs mb-1">
                      Annual Value for You
                    </Text>
                    <Text className="text-primary text-2xl font-bold">
                      {formatCurrency(card.net_annual_value)}
                    </Text>
                    <Text className="text-text-secondary text-xs mt-1">
                      Rewards: {formatCurrency(card.total_rewards)} • Fee:{' '}
                      {formatCurrency(card.annual_fee)}
                    </Text>
                  </View>

                  {/* Best For Tags */}
                  {card.best_for && card.best_for.length > 0 && (
                    <View className="flex-row flex-wrap gap-2 mb-3">
                      {card.best_for.slice(0, 3).map((tag: string, i: number) => (
                        <View
                          key={i}
                          className="bg-white/5 px-3 py-1 rounded-full"
                        >
                          <Text className="text-primary text-xs font-semibold">
                            {tag.replace(/_/g, ' ').toUpperCase()}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Features */}
                  {card.features && card.features.length > 0 && (
                    <View className="space-y-2">
                      {card.features.slice(0, 2).map((feature: string, i: number) => (
                        <View key={i} className="flex-row items-start">
                          <MaterialIcons
                            name="check-circle"
                            size={16}
                            color="#46ec13"
                            style={{ marginRight: 6, marginTop: 2 }}
                          />
                          <Text className="flex-1 text-text-secondary text-sm">
                            {feature}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Arrow */}
                  <View className="absolute bottom-5 right-5">
                    <MaterialIcons name="arrow-forward" size={20} color="#46ec13" />
                  </View>
                </TouchableOpacity>
              ))}

              {/* Update Profile Button */}
              <Button
                title="Update Spending Profile"
                onPress={() => navigation.navigate('SpendingProfiler')}
                variant="outline"
                fullWidth
                icon="edit"
                style={{ marginTop: 12 }}
              />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

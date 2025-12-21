import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useGetCardByIdQuery } from '../../store/services/cardService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Header from '../../components/Header';

type CardDetailsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CardDetails'>;
  route: RouteProp<RootStackParamList, 'CardDetails'>;
};

export default function CardDetailsScreen({
  navigation,
  route,
}: CardDetailsScreenProps) {
  const { cardId } = route.params;
  const { data, isLoading } = useGetCardByIdQuery(cardId);

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const handleApply = () => {
    if (data?.data?.card?.apply_url) {
      Linking.openURL(data.data.card.apply_url);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-dark items-center justify-center">
        <ActivityIndicator size="large" color="#46ec13" />
      </SafeAreaView>
    );
  }

  const card = data?.data?.card;

  if (!card) {
    return (
      <SafeAreaView className="flex-1 bg-background-dark items-center justify-center">
        <Text className="text-white">Card not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      {/* Background Gradient Effects */}
      <View className="absolute top-0 right-0 w-[300px] h-[300px] -mr-20 -mt-20 opacity-10">
        <LinearGradient
          colors={['#46ec13', 'transparent']}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </View>
      <View className="absolute bottom-0 left-0 w-[200px] h-[200px] -ml-20 -mb-20 opacity-5">
        <LinearGradient
          colors={['#46ec13', 'transparent']}
          style={{ flex: 1, borderRadius: 100 }}
        />
      </View>

      {/* Header with Back Button and Share */}
      <View className="flex-row items-center justify-between px-4 pt-2 pb-2">
        <TouchableOpacity
          className="w-12 h-12 items-center justify-center"
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Header />
        </View>
        <TouchableOpacity className="w-12 h-12 items-center justify-center">
          <MaterialIcons name="share" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-4">
          {/* Card Title */}
          <Text className="text-white text-3xl font-bold mb-2">
            {card.card_name}
          </Text>
          <Text className="text-text-secondary text-lg mb-6">
            {card.bank_name}
          </Text>

          {/* Fees */}
          <Card title="Fees & Charges" icon="account-balance-wallet" style={{ marginBottom: 20 }}>
            <View className="space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-text-secondary">Joining Fee</Text>
                <Text className="text-white font-bold">
                  {formatCurrency(card.fees.joining)}
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-text-secondary">Annual Fee</Text>
                <Text className="text-white font-bold">
                  {formatCurrency(card.fees.annual)}
                </Text>
              </View>
              {card.fees.waiver_spend > 0 && (
                <View className="bg-primary/10 border border-primary/20 p-3 rounded-lg mt-2">
                  <Text className="text-text-secondary text-sm">
                    Fee waiver on annual spend of{' '}
                    <Text className="text-primary font-bold">
                      {formatCurrency(card.fees.waiver_spend)}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
          </Card>

          {/* Eligibility */}
          <Card title="Eligibility" icon="person" style={{ marginBottom: 20 }}>
            <View className="space-y-3">
              <View className="flex-row items-start">
                <MaterialIcons name="check-circle" size={18} color="#46ec13" style={{ marginRight: 8, marginTop: 2 }} />
                <Text className="flex-1 text-text-secondary">
                  Minimum Income: {formatCurrency(card.min_income)}/month
                </Text>
              </View>
              <View className="flex-row items-start">
                <MaterialIcons name="check-circle" size={18} color="#46ec13" style={{ marginRight: 8, marginTop: 2 }} />
                <Text className="flex-1 text-text-secondary">
                  Minimum Credit Score: {card.min_credit_score}
                </Text>
              </View>
            </View>
          </Card>

          {/* Features */}
          <Card title="Key Features" icon="star" style={{ marginBottom: 20 }}>
            <View className="space-y-3">
              {card.features.map((feature: string, index: number) => (
                <View key={index} className="flex-row items-start">
                  <MaterialIcons
                    name="check-circle"
                    size={18}
                    color="#46ec13"
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                  <Text className="flex-1 text-text-secondary">{feature}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Rewards */}
          <Card title="Rewards" icon="card-giftcard" style={{ marginBottom: 20 }}>
            <View className="space-y-2">
              {Object.entries(card.reward_matrix).map(([key, value]: [string, any]) => {
                if (value > 0) {
                  return (
                    <View key={key} className="flex-row justify-between items-center py-2">
                      <Text className="text-text-secondary capitalize">
                        {key.replace(/_/g, ' ')}
                      </Text>
                      <Text className="text-primary font-bold">
                        {(value * 100).toFixed(1)}%
                      </Text>
                    </View>
                  );
                }
                return null;
              })}
            </View>
          </Card>

          {/* Milestone Benefits */}
          {card.milestone_benefits && card.milestone_benefits.length > 0 && (
            <Card title="Milestone Benefits" icon="flag" style={{ marginBottom: 20 }}>
              {card.milestone_benefits.map((milestone: any, index: number) => (
                <View key={index} className="bg-white/5 p-4 rounded-xl mb-3">
                  <Text className="text-white font-bold mb-1">
                    Spend {formatCurrency(milestone.spend_amount)}
                  </Text>
                  <Text className="text-text-secondary text-sm mb-2">
                    {milestone.description}
                  </Text>
                  <Text className="text-primary font-bold">
                    Get {formatCurrency(milestone.benefit_value)}
                  </Text>
                </View>
              ))}
            </Card>
          )}

          {/* Best For */}
          {card.best_for && card.best_for.length > 0 && (
            <Card title="Best For" icon="thumb-up" style={{ marginBottom: 20 }}>
              <View className="flex-row flex-wrap gap-2">
                {card.best_for.map((tag: string, index: number) => (
                  <View key={index} className="bg-primary/10 border border-primary/20 px-3 py-2 rounded-full">
                    <Text className="text-primary text-sm font-semibold">
                      {tag.replace(/_/g, ' ').toUpperCase()}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* Apply Button */}
          <Button
            title="Apply Now"
            onPress={handleApply}
            fullWidth
            icon="arrow-forward"
            style={{ marginBottom: 20 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


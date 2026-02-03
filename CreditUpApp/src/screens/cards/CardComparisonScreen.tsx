import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useCompareCardsMutation } from '../../store/services/recommendationService';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');
const CARD_WIDTH = 150; // Fixed width for each card column

type CardComparisonScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CardComparison'>;
  route: RouteProp<RootStackParamList, 'CardComparison'>;
};

export default function CardComparisonScreen({ navigation, route }: CardComparisonScreenProps) {
  const { cardIds } = route.params;
  const [compareCards, { data, isLoading }] = useCompareCardsMutation();
  const { colors, isDark } = useTheme();

  React.useEffect(() => {
    compareCards({ card_ids: cardIds });
  }, []);

  const handleApply = (cardId: string) => {
    navigation.navigate('CardDetails', { cardId });
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  // Theme-aware styles
  const cardBgColor = isDark ? 'rgba(30,44,30,1)' : '#ffffff';
  const cardBorderColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
  const innerCardBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textPrimary, marginTop: 16 }} className="text-base">Comparing cards...</Text>
      </SafeAreaView>
    );
  }

  const comparison = data?.data?.comparison || [];

  // Reusable row component with horizontal scroll
  const ComparisonRow = ({ label, getValue }: { label: string; getValue: (card: any) => string }) => (
    <View className="mb-4 px-5">
      <Text style={{ color: colors.textSecondary }} className="text-sm mb-2 font-medium">{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
      >
        <View className="flex-row" style={{ gap: 12 }}>
          {comparison.map((card: any) => (
            <View
              key={card.card_id}
              style={{ width: CARD_WIDTH, backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
              className="p-4 rounded-2xl"
            >
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
                {getValue(card)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Gradient Effects */}
      <View className="absolute top-0 right-0 w-[300px] h-[300px] -mr-20 -mt-20 opacity-10">
        <LinearGradient
          colors={[colors.primary, 'transparent']}
          style={{ flex: 1, borderRadius: 150 }}
        />
      </View>

      {/* Header with Back Button */}
      <View className="flex-row items-center justify-between px-4 pt-2 pb-2">
        <TouchableOpacity
          className="w-12 h-12 items-center justify-center"
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Header />
        </View>
        <View className="w-12" />
      </View>

      {/* Title Section */}
      <View className="px-5 pt-2 pb-3">
        <Text style={{ color: colors.textPrimary }} className="text-2xl font-bold mb-1">
          Card Comparison
        </Text>
        <Text style={{ color: colors.textSecondary }} className="text-sm">
          Side-by-side comparison of {comparison.length} cards
        </Text>
      </View>

      {/* Main Content - Vertical Scroll */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Card Headers with Horizontal Scroll */}
        <View className="mb-6 mt-2">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingRight: 40 }}
          >
            <View className="flex-row" style={{ gap: 12 }}>
              {comparison.map((card: any, index: number) => (
                <View key={card.card_id} style={{ width: CARD_WIDTH }}>
                  {/* Card Preview */}
                  <View className="relative overflow-hidden rounded-xl mb-2" style={{ height: 65 }}>
                    <LinearGradient
                      colors={index === 0 ? ['#2a3528', '#1a2318'] : (isDark ? ['#252525', '#1a1a1a'] : ['#f5f5f5', '#e8e8e8'])}
                      style={{ flex: 1, padding: 10 }}
                    >
                      <MaterialIcons name="credit-card" size={18} color={isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.3)"} />
                      {index === 0 && (
                        <View className="absolute top-2 right-2 bg-primary px-1.5 py-0.5 rounded-full">
                          <Text style={{ color: colors.primaryDark }} className="text-[8px] font-bold">Top Pick</Text>
                        </View>
                      )}
                    </LinearGradient>
                  </View>

                  {/* Card Name */}
                  <Text style={{ color: colors.textPrimary }} className="text-[11px] font-bold mb-0.5 text-center" numberOfLines={2}>
                    {card.card_name}
                  </Text>
                  <Text style={{ color: colors.textSecondary }} className="text-[9px] text-center mb-2" numberOfLines={1}>
                    {card.bank_name}
                  </Text>

                  {/* Apply Button */}
                  <TouchableOpacity
                    className={`py-2 rounded-full ${index === 0 ? 'bg-primary' : ''}`}
                    style={index !== 0 ? { backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor } : undefined}
                    onPress={() => handleApply(card.card_id)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={{ color: index === 0 ? colors.primaryDark : colors.textPrimary }}
                      className="text-xs font-bold text-center"
                    >
                      Apply
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Net Annual Value - Highlighted Section */}
        <View className="px-5 mb-6">
          <View className="bg-primary/10 border border-primary/20 rounded-2xl p-4">
            <View className="flex-row items-center mb-3" style={{ gap: 6 }}>
              <MaterialIcons name="trending-up" size={16} color={colors.primary} />
              <Text className="text-primary text-xs font-bold uppercase tracking-wider">
                Net Annual Value
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row" style={{ gap: 12 }}>
                {comparison.map((card: any) => (
                  <View
                    key={card.card_id}
                    style={{ width: CARD_WIDTH - 10, backgroundColor: innerCardBg, borderWidth: 1, borderColor: cardBorderColor }}
                    className="rounded-xl p-3"
                  >
                    <Text className="text-primary text-xl font-extrabold">
                      {formatCurrency(card.net_value)}
                    </Text>
                    <Text style={{ color: colors.textSecondary }} className="text-[9px] mt-0.5">Annual savings</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Fees & Charges Section */}
        <View className="mb-4">
          <View className="flex-row items-center mb-3 px-5" style={{ gap: 6 }}>
            <MaterialIcons name="account-balance-wallet" size={16} color={colors.primary} />
            <Text className="text-primary text-xs font-bold uppercase tracking-wider">
              Fees & Charges
            </Text>
          </View>

          <ComparisonRow
            label="Total Rewards"
            getValue={(card) => formatCurrency(card.total_rewards)}
          />

          <ComparisonRow
            label="Annual Fee"
            getValue={(card) => formatCurrency(card.annual_fee)}
          />

          <ComparisonRow
            label="Joining Fee"
            getValue={(card) => formatCurrency(card.joining_fee)}
          />
        </View>

        {/* Eligibility Section */}
        <View className="mb-6">
          <View className="flex-row items-center mb-3 px-5" style={{ gap: 6 }}>
            <MaterialIcons name="verified-user" size={16} color={colors.primary} />
            <Text className="text-primary text-xs font-bold uppercase tracking-wider">
              Eligibility
            </Text>
          </View>

          <ComparisonRow
            label="Minimum Income"
            getValue={(card) => `${formatCurrency(card.min_income)}/mo`}
          />

          <ComparisonRow
            label="Minimum Credit Score"
            getValue={(card) => String(card.min_credit_score)}
          />
        </View>

        {/* Action Button */}
        <View className="px-5">
          <TouchableOpacity
            className="h-12 bg-primary rounded-full flex-row items-center justify-center"
            style={{ gap: 8 }}
            onPress={() => {
              if (comparison.length > 0) {
                navigation.navigate('CardDetails', { cardId: comparison[0].card_id });
              }
            }}
            activeOpacity={0.7}
          >
            <MaterialIcons name="visibility" size={18} color={colors.primaryDark} />
            <Text style={{ color: colors.primaryDark }} className="font-bold text-sm">View Top Pick Details</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


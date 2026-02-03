import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  BackHandler,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useLazyGetRecommendationsQuery } from '../../store/services/recommendationService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Header from '../../components/Header';
import { useAppSelector } from '../../hooks/redux';
import { useTheme } from '../../context/ThemeContext';

export default function RecommendationsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const parentNavigation = navigation.getParent(); // Get parent navigator
  const { colors, isDark } = useTheme();

  const [trigger, { data, isLoading, isFetching }] = useLazyGetRecommendationsQuery();
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const { user } = useAppSelector((state) => state.auth);

  React.useEffect(() => {
    trigger();
  }, []);

  // Handle back button press - only show exit dialog when on main tab screen
  React.useEffect(() => {
    const backAction = () => {
      // Check if we can go back on the parent navigator
      const parent = navigation.getParent();
      const parentState = parent?.getState();

      // If there are routes to go back to in the parent stack, go back normally
      if (parentState && parentState.routes.length > 1) {
        parent?.goBack();
        return true;
      }

      // If we're on the last screen of the parent stack, show exit dialog
      Alert.alert('Exit App', 'Are you sure you want to exit?', [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        { text: 'YES', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  const toggleCardSelection = (cardId: string) => {
    if (selectedCards.includes(cardId)) {
      setSelectedCards(selectedCards.filter((id) => id !== cardId));
    } else if (selectedCards.length < 3) {
      setSelectedCards([...selectedCards, cardId]);
    }
  };

  const handleCompare = () => {
    if (selectedCards.length >= 2) {
      parentNavigation?.navigate('CardComparison', { cardIds: selectedCards });
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textPrimary, marginTop: 16 }}>Analyzing your profile...</Text>
      </SafeAreaView>
    );
  }

  const recommendations = data?.data?.recommendations || [];
  const filters = [
    { id: 'all', label: 'All Matches' },
    { id: 'no_fee', label: 'No Annual Fee' },
    { id: 'high_rewards', label: 'High Rewards' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Gradient Effects */}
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

      {/* Filter Chips */}
      <View className="pt-2 pb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          <View className="flex-row gap-3">
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                className={`px-5 py-2.5 rounded-full ${selectedFilter === filter.id ? 'bg-primary' : ''}`}
                style={selectedFilter !== filter.id ? {
                  backgroundColor: colors.surfaceHighlight,
                  borderWidth: 1,
                  borderColor: colors.borderLight
                } : undefined}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text
                  style={{ color: selectedFilter === filter.id ? colors.primaryDark : colors.textPrimary }}
                  className="text-sm font-bold"
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => trigger()}
            tintColor={colors.primary}
          />
        }
      >
        {/* Content */}
        <View className="px-4">
          {recommendations.length === 0 ? (
            <Card
              title="No Recommendations"
              icon="info"
            >
              <Text style={{ color: colors.textSecondary }} className="text-sm">
                Please complete your spending profile to get personalized recommendations.
              </Text>
              <Button
                title="Update Spending Profile"
                onPress={() => parentNavigation?.navigate('SpendingProfiler')}
                variant="outline"
                fullWidth
                style={{ marginTop: 16 }}
              />
            </Card>
          ) : (
            <>
              {/* Stats */}
              <View className="flex-row justify-between mb-8" style={{ gap: 12 }}>
                <View
                  className="flex-1 p-5 rounded-3xl mr-3"
                  style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                >
                  <Text style={{ color: colors.textSecondary }} className="text-xs mb-2 uppercase tracking-wider font-semibold">Annual Spend</Text>
                  <Text style={{ color: colors.textPrimary }} className="text-2xl font-extrabold">
                    {formatCurrency(data?.data?.total_annual_spend || 0)}
                  </Text>
                </View>
                <View
                  className="flex-1 p-5 rounded-3xl"
                  style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                >
                  <Text style={{ color: colors.textSecondary }} className="text-xs mb-2 uppercase tracking-wider font-semibold">Cards Analyzed</Text>
                  <Text style={{ color: colors.textPrimary }} className="text-2xl font-extrabold">
                    {data?.data?.total_cards_analyzed || 0}
                  </Text>
                </View>
              </View>

              {/* Hero Section: Top Pick */}
              {recommendations.length > 0 && (
                <View className="mb-6">
                  {/* Section Header */}
                  <View className="flex-row items-center mb-4">
                    <MaterialIcons name="stars" size={24} color={colors.primary} style={{ marginRight: 8 }} />
                    <Text style={{ color: colors.textPrimary }} className="text-xl font-bold" numberOfLines={1}>Your Top Pick</Text>
                  </View>
                  {/* Hero Card */}
                  <View className="relative overflow-hidden rounded-3xl shadow-2xl">
                    <LinearGradient
                      colors={isDark ? ['#253022', '#1a2318'] : ['#f0fdf4', '#dcfce7']}
                      style={{ borderWidth: 1, borderColor: colors.borderLight, borderRadius: 24 }}
                    >
                      {/* Decorative blur - using opacity instead of blur for React Native */}
                      <View
                        className="absolute top-0 right-0 h-40 w-40 rounded-full bg-primary/10"
                        style={{
                          opacity: 0.3,
                          transform: [{ translateX: 40 }, { translateY: -40 }]
                        }}
                      />

                      <View className="p-5">
                        {/* Badge Row */}
                        <View className="flex-row items-center justify-between mb-4">
                          <View className="flex-row items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1.5">
                            <MaterialIcons name="verified" size={14} color={colors.primary} />
                            <Text className="text-xs font-bold text-primary uppercase tracking-wider">
                              98% MATCH
                            </Text>
                          </View>
                          <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">
                            High Approval Odds
                          </Text>
                        </View>

                        {/* Credit Card Visual Mockup */}
                        <View className="relative w-full rounded-2xl overflow-hidden shadow-2xl mb-5" style={{ aspectRatio: 1.58 }}>
                          <LinearGradient
                            colors={['#5d5959ff', '#1a2318']}
                            style={{ flex: 1, padding: 16 }}
                          >

                            {/* Card Chip */}
                            <View className="absolute top-6 left-4">
                              <Text className="text-white text-l font-semibold">{recommendations[0].card_name}</Text>
                            </View>
                            {/* Card Number (masked) */}
                            <View className="absolute bottom-12 left-4">
                              <Text className="text-white/60 text-xs font-mono tracking-wider">
                                •••• •••• •••• ••••
                              </Text>
                            </View>

                            {/* Card Details */}
                            <View className="absolute bottom-4 left-4 right-4 flex-row justify-between items-end">
                              <View>
                                <Text className="text-white/40 text-[8px] uppercase mb-0.5">Card Holder</Text>
                                <Text className="text-white text-xs font-semibold">{user?.full_name.toUpperCase()}</Text>
                              </View>
                              <View className="items-end">
                                <Text className="text-white/40 text-[8px] uppercase mb-0.5">Expires</Text>
                                <Text className="text-white text-xs font-semibold">••/••</Text>
                              </View>
                            </View>

                            {/* Bank Logo Area - Top Right */}
                            <View className="absolute top-4 right-4">
                              <MaterialIcons name="credit-card" size={28} color="rgba(70, 236, 19, 0.6)" />
                            </View>
                          </LinearGradient>
                        </View>

                        {/* Card Title & Bank */}
                        <View className="mb-3">
                          <Text style={{ color: colors.textPrimary }} className="text-xl font-bold mb-1 leading-tight">
                            {recommendations[0].card_name}
                          </Text>
                          <Text style={{ color: colors.textSecondary }} className="text-sm">
                            {recommendations[0].bank_name}
                          </Text>
                        </View>

                        {/* Savings Amount */}
                        <View className="mb-4">
                          <Text className="text-primary text-3xl font-bold mb-1">
                            {formatCurrency(recommendations[0].net_annual_value)}
                          </Text>
                          <Text style={{ color: colors.textSecondary }} className="text-sm">est. annual savings</Text>
                        </View>

                        {/* Benefits List */}
                        <View className="gap-2.5 mb-6">
                          {recommendations[0].features?.slice(0, 3).map((feature: string, i: number) => (
                            <View key={i} className="flex-row items-start gap-2.5">
                              <MaterialIcons name="check-circle" size={16} color={colors.primary} style={{ marginTop: 2 }} />
                              <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-relaxed">{feature}</Text>
                            </View>
                          ))}
                        </View>

                        {/* Actions */}
                        <View className="flex-row gap-3">
                          <TouchableOpacity
                            className="flex-1 h-12 bg-primary rounded-full flex-row items-center justify-center gap-2"
                            onPress={() => parentNavigation?.navigate('CardDetails', { cardId: recommendations[0].card_id })}
                          >
                            <Text style={{ color: colors.primaryDark }} className="font-bold text-base">View Details</Text>
                            <MaterialIcons name="arrow-forward" size={18} color={colors.primaryDark} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            className={`w-12 h-12 rounded-full items-center justify-center border ${selectedCards.includes(recommendations[0].card_id) ? 'bg-primary border-primary' : ''}`}
                            style={!selectedCards.includes(recommendations[0].card_id) ? {
                              backgroundColor: colors.surfaceHighlight,
                              borderColor: colors.borderLight
                            } : undefined}
                            onPress={() => toggleCardSelection(recommendations[0].card_id)}
                          >
                            <MaterialIcons
                              name={selectedCards.includes(recommendations[0].card_id) ? 'check' : 'compare-arrows'}
                              size={22}
                              color={selectedCards.includes(recommendations[0].card_id) ? colors.primaryDark : colors.textPrimary}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </LinearGradient>
                  </View>
                </View>
              )}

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

              {/* Other Great Options */}
              {recommendations.length > 1 && (
                <View className="mb-6">
                  <View className="flex-row items-end justify-between mb-4 px-1">
                    <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">Other Great Options</Text>
                    {selectedCards.length >= 2 && (
                      <TouchableOpacity onPress={handleCompare}>
                        <Text className="text-primary text-sm font-bold">Compare All</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Secondary Cards */}
                  <View className="gap-4">
                    {recommendations.slice(1).map((card: any, index: number) => {
                      const isSelected = selectedCards.includes(card.card_id);
                      return (
                        <TouchableOpacity
                          key={card.card_id}
                          className="rounded-2xl p-4"
                          style={{
                            backgroundColor: colors.surface,
                            borderWidth: 1,
                            borderColor: isSelected ? colors.primary : colors.borderLight
                          }}
                          onPress={() => parentNavigation?.navigate('CardDetails', { cardId: card.card_id })}
                          onLongPress={() => toggleCardSelection(card.card_id)}
                        >
                          <View className="flex-row gap-3">
                            {/* Left side - Match badge */}
                            <View className="items-center justify-start pt-1">
                              <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }} className="px-2.5 py-1 rounded-full">
                                <Text style={{ color: colors.textPrimary }} className="text-xs font-bold">
                                  {85 - index * 3}%
                                </Text>
                              </View>
                              <Text style={{ color: colors.textSecondary }} className="text-[10px] mt-1">Match</Text>

                              {/* Compare Toggle Button */}
                              <TouchableOpacity
                                className={`mt-2 w-8 h-8 rounded-full items-center justify-center border ${isSelected ? 'bg-primary border-primary' : ''}`}
                                style={!isSelected ? {
                                  backgroundColor: colors.surfaceHighlight,
                                  borderColor: colors.borderLight
                                } : undefined}
                                onPress={(e) => {
                                  e.stopPropagation();
                                  toggleCardSelection(card.card_id);
                                }}
                              >
                                <MaterialIcons
                                  name={isSelected ? 'check' : 'add'}
                                  size={16}
                                  color={isSelected ? colors.primaryDark : colors.textPrimary}
                                />
                              </TouchableOpacity>
                            </View>

                            {/* Right side - Card info */}
                            <View className="flex-1">
                              <View className="flex-row justify-between items-start mb-2">
                                <View className="flex-1 pr-2">
                                  <Text style={{ color: colors.textPrimary }} className="font-bold text-lg mb-1 leading-tight">
                                    {card.card_name}
                                  </Text>
                                  <Text style={{ color: colors.textSecondary }} className="text-sm">
                                    {card.bank_name}
                                  </Text>
                                </View>
                              </View>

                              {/* Tags */}
                              {card.best_for && card.best_for.length > 0 && (
                                <View className="flex-row flex-wrap gap-2 mb-3">
                                  {card.best_for.slice(0, 2).map((tag: string, i: number) => (
                                    <View key={i} style={{ backgroundColor: colors.surfaceHighlight }} className="px-2.5 py-1 rounded-md">
                                      <Text style={{ color: colors.textSecondary }} className="text-sm font-medium">
                                        {tag.replace(/_/g, ' ')}
                                      </Text>
                                    </View>
                                  ))}
                                </View>
                              )}

                              {/* Value highlight */}
                              <View className="pt-3 flex-row items-center justify-between" style={{ borderTopWidth: 1, borderTopColor: colors.borderLight }}>
                                <View>
                                  <Text style={{ color: colors.textSecondary }} className="text-sm mb-0.5">Save up to</Text>
                                  <Text style={{ color: colors.textPrimary }} className="font-bold text-lg">
                                    {formatCurrency(card.net_annual_value)}
                                  </Text>
                                </View>
                                <View className="flex-row items-center gap-1">
                                  <Text className="text-primary text-sm font-bold">View Details</Text>
                                  <MaterialIcons name="chevron-right" size={16} color={colors.primary} />
                                </View>
                              </View>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Update Profile Button */}
              <TouchableOpacity
                className="h-12 bg-primary rounded-full flex-row items-center justify-center gap-2 mt-3"
                onPress={() => parentNavigation?.navigate('SpendingProfiler')}
              >
                <MaterialIcons name="edit" size={18} color={colors.primaryDark} />
                <Text style={{ color: colors.primaryDark }} className="font-bold text-base">Update Spending Profile</Text>
                <MaterialIcons name="arrow-forward" size={18} color={colors.primaryDark} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


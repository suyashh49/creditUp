import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useGetCreditScoreInfoQuery } from '../../store/services/eligibilityService';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type CreditScoreInfoScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreditScoreInfo'>;
};

export default function CreditScoreInfoScreen({
  navigation,
}: CreditScoreInfoScreenProps) {
  const { data, isLoading } = useGetCreditScoreInfoQuery();
  const { colors, isDark } = useTheme();

  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  // Theme-aware card styles
  const cardBgColor = isDark ? '#1e271c' : '#ffffff';
  const cardBorderColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
  const innerCardBgColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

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

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
        <TouchableOpacity
          className="w-12 h-12 items-center justify-center rounded-full"
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Header />
        </View>
        <View className="w-12" />
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-4">
          {/* Title Section */}
          <View className="mb-8">
            <Text style={{ color: colors.textPrimary }} className="text-[32px] text-center font-extrabold mb-3">
              Credit Score <Text className="text-primary">Guide</Text>
            </Text>
            <Text style={{ color: colors.textSecondary }} className="text-base text-center font-medium">
              Learn how to check your credit score for free and understand what it means
            </Text>
          </View>

          {/* What is Credit Score */}
          <View
            className="rounded-2xl p-6 mb-5 overflow-hidden"
            style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
          >
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <MaterialIcons name="help" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold flex-1">
                What is a Credit Score?
              </Text>
            </View>
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
              A credit score is a 3-digit number (300-900) that represents your
              creditworthiness. Banks use this to evaluate your credit card
              application. A higher score means better chances of approval.
            </Text>
          </View>

          {/* Score Ranges */}
          <View
            className="rounded-2xl p-6 mb-5 overflow-hidden"
            style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
          >
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <MaterialIcons name="analytics" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold flex-1">
                Score Ranges
              </Text>
            </View>
            <View className="gap-3">
              <View className="flex-row items-center justify-between bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                <Text style={{ color: colors.textPrimary }} className="font-semibold text-base">300 - 549</Text>
                <View className="flex-row items-center gap-2">
                  <MaterialIcons name="trending-down" size={16} color="#ef4444" />
                  <Text className="text-red-500 font-bold">Poor</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl">
                <Text style={{ color: colors.textPrimary }} className="font-semibold text-base">550 - 649</Text>
                <View className="flex-row items-center gap-2">
                  <MaterialIcons name="trending-down" size={16} color="#f59e0b" />
                  <Text className="text-orange-500 font-bold">Fair</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                <Text style={{ color: colors.textPrimary }} className="font-semibold text-base">650 - 749</Text>
                <View className="flex-row items-center gap-2">
                  <MaterialIcons name="trending-up" size={16} color="#3b82f6" />
                  <Text className="text-blue-500 font-bold">Good</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between bg-primary/10 border border-primary/20 p-4 rounded-xl">
                <Text style={{ color: colors.textPrimary }} className="font-semibold text-base">750 - 900</Text>
                <View className="flex-row items-center gap-2">
                  <MaterialIcons name="verified" size={16} color={colors.primary} />
                  <Text className="text-primary font-bold">Excellent</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Free Ways to Check */}
          <View
            className="rounded-2xl p-6 mb-5 overflow-hidden"
            style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
          >
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <MaterialIcons name="verified" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold flex-1">
                Free Ways to Check
              </Text>
            </View>
            {!isLoading && data?.data?.methods?.map((method: any, index: number) => (
              <TouchableOpacity
                key={index}
                className="p-4 rounded-xl mb-3"
                style={{ backgroundColor: innerCardBgColor, borderWidth: 1, borderColor: colors.borderLight }}
                onPress={() => method.url && handleOpenLink(method.url)}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <Text style={{ color: colors.textPrimary }} className="font-bold text-base">
                        {method.name}
                      </Text>
                      {method.free && (
                        <View className="bg-primary/20 border border-primary/30 px-2 py-0.5 rounded-md ml-2">
                          <Text className="text-primary text-xs font-bold">
                            FREE
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                      {method.description}
                    </Text>
                  </View>
                  {method.url && (
                    <View className="ml-3 w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                      <MaterialIcons
                        name="arrow-forward"
                        size={16}
                        color={colors.primary}
                      />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Required Documents */}
          <View
            className="rounded-2xl p-6 mb-5 overflow-hidden"
            style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
          >
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <MaterialIcons name="description" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold flex-1">
                Required Documents
              </Text>
            </View>
            <Text style={{ color: colors.textSecondary }} className="text-sm mb-4">
              You'll typically need:
            </Text>
            {!isLoading && data?.data?.required_documents?.map((doc: string, index: number) => (
              <View key={index} className="flex-row items-center mb-3 p-3 rounded-lg" style={{ backgroundColor: innerCardBgColor }}>
                <View className="w-6 h-6 rounded-full bg-primary/20 items-center justify-center mr-3">
                  <MaterialIcons name="check" size={14} color={colors.primary} />
                </View>
                <Text style={{ color: colors.textPrimary }} className="text-sm flex-1 font-medium">{doc}</Text>
              </View>
            ))}
          </View>

          {/* Pro Tips */}
          <View
            className="rounded-2xl p-6 mb-5 overflow-hidden"
            style={{ backgroundColor: cardBgColor, borderWidth: 1, borderColor: cardBorderColor }}
          >
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <MaterialIcons name="tips-and-updates" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold flex-1">
                Pro Tips
              </Text>
            </View>
            <View className="gap-4">
              <View className="flex-row items-start p-4 rounded-xl" style={{ backgroundColor: innerCardBgColor }}>
                <View className="w-6 h-6 rounded-full bg-primary/20 items-center justify-center mr-3 mt-0.5">
                  <MaterialIcons name="star" size={14} color={colors.primary} />
                </View>
                <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-6">
                  Check your score regularly to track improvements
                </Text>
              </View>
              <View className="flex-row items-start p-4 rounded-xl" style={{ backgroundColor: innerCardBgColor }}>
                <View className="w-6 h-6 rounded-full bg-primary/20 items-center justify-center mr-3 mt-0.5">
                  <MaterialIcons name="star" size={14} color={colors.primary} />
                </View>
                <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-6">
                  Checking your own score doesn't impact it
                </Text>
              </View>
              <View className="flex-row items-start p-4 rounded-xl" style={{ backgroundColor: innerCardBgColor }}>
                <View className="w-6 h-6 rounded-full bg-primary/20 items-center justify-center mr-3 mt-0.5">
                  <MaterialIcons name="star" size={14} color={colors.primary} />
                </View>
                <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-6">
                  Pay bills on time to improve your score
                </Text>
              </View>
            </View>
          </View>

          {/* CTA Button */}
          <TouchableOpacity
            className="w-full h-14 bg-primary rounded-full items-center justify-center flex-row gap-2 mb-4"
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="check" size={20} color={colors.primaryDark} />
            <Text style={{ color: colors.primaryDark }} className="font-bold text-lg">Got It!</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


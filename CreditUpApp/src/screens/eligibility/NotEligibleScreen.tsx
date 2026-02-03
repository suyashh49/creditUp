import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';

type NotEligibleScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'NotEligible'>;
  route: RouteProp<RootStackParamList, 'NotEligible'>;
};

export default function NotEligibleScreen({
  navigation,
  route,
}: NotEligibleScreenProps) {
  const { reasons, suggestions, recheck_date } = route.params;
  const { colors, isDark } = useTheme();

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Theme-aware option card style
  const optionCardBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      <Header />
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Page Title */}
        <View className="px-6 pt-6 pb-4 items-center">
          <View className="w-20 h-20 rounded-full bg-red-500/20 items-center justify-center mb-4">
            <MaterialIcons name="cancel" size={48} color="#ef4444" />
          </View>
          <Text style={{ color: colors.textPrimary }} className="text-3xl font-bold text-center mb-2">
            Not Eligible Yet
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-base text-center">
            Don't worry! Here's how you can qualify
          </Text>
        </View>

        {/* Content */}
        <View className="px-6 py-4">
          {/* Reasons */}
          {reasons && reasons.length > 0 && (
            <Card
              title="Reasons"
              icon="info"
              style={{ marginBottom: 20 }}
            >
              {reasons.map((reason, index) => (
                <View key={index} className="flex-row items-start mb-3">
                  <MaterialIcons
                    name="close"
                    size={20}
                    color="#ef4444"
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                  <Text style={{ color: colors.textPrimary }} className="flex-1 text-sm">
                    {reason}
                  </Text>
                </View>
              ))}
            </Card>
          )}

          {/* Suggestions */}
          {suggestions && suggestions.length > 0 && (
            <Card
              title="What Can You Do?"
              icon="lightbulb"
              style={{ marginBottom: 20 }}
            >
              {suggestions.map((suggestion, index) => (
                <View key={index} className="flex-row items-start mb-3">
                  <MaterialIcons
                    name="check-circle"
                    size={20}
                    color={colors.primary}
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                  <Text style={{ color: colors.textPrimary }} className="flex-1 text-sm">
                    {suggestion}
                  </Text>
                </View>
              ))}
            </Card>
          )}

          {/* Recheck Date */}
          {recheck_date && (
            <View className="bg-primary/10 border border-primary/20 p-5 rounded-2xl mb-6">
              <View className="flex-row items-center mb-2">
                <MaterialIcons name="event" size={24} color={colors.primary} />
                <Text className="text-primary text-lg font-bold ml-2">
                  Check Again
                </Text>
              </View>
              <Text style={{ color: colors.textSecondary }} className="text-sm">
                We recommend checking your eligibility again on{' '}
                <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>
                  {formatDate(recheck_date)}
                </Text>
              </Text>
            </View>
          )}

          {/* Alternative Options */}
          <Card
            title="Alternative Options"
            icon="credit-card"
            style={{ marginBottom: 20 }}
          >
            <Text style={{ color: colors.textSecondary }} className="text-sm mb-4">
              While you work on meeting the requirements, consider these options:
            </Text>

            <View className="space-y-3">
              <View className="p-4 rounded-xl" style={{ backgroundColor: optionCardBg }}>
                <Text style={{ color: colors.textPrimary }} className="font-semibold mb-1">
                  Secured Credit Card
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-sm">
                  Get a credit card backed by a fixed deposit
                </Text>
              </View>

              <View className="p-4 rounded-xl mt-3" style={{ backgroundColor: optionCardBg }}>
                <Text style={{ color: colors.textPrimary }} className="font-semibold mb-1">
                  Add-on Card
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-sm">
                  Request an add-on card from a family member
                </Text>
              </View>

              <View className="p-4 rounded-xl mt-3" style={{ backgroundColor: optionCardBg }}>
                <Text style={{ color: colors.textPrimary }} className="font-semibold mb-1">
                  Credit Builder Programs
                </Text>
                <Text style={{ color: colors.textSecondary }} className="text-sm">
                  Start with small credit-building products
                </Text>
              </View>
            </View>
          </Card>

          {/* Actions */}
          <Button
            title="Check Credit Score Info"
            onPress={() => navigation.navigate('CreditScoreInfo')}
            variant="outline"
            fullWidth
            icon="trending-up"
            style={{ marginBottom: 12 }}
          />

          <Button
            title="Try Again"
            onPress={() => navigation.navigate('EligibilityCheck')}
            fullWidth
            icon="refresh"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


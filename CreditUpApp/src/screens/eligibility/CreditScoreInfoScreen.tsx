import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useGetCreditScoreInfoQuery } from '../../store/services/eligibilityService';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Header from '../../components/Header';

type CreditScoreInfoScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreditScoreInfo'>;
};

export default function CreditScoreInfoScreen({
  navigation,
}: CreditScoreInfoScreenProps) {
  const { data, isLoading } = useGetCreditScoreInfoQuery();

  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
      <Header />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} style={{ flexGrow: 1 }}>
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
            Credit Score Guide
          </Text>
          <Text className="text-text-secondary text-base mb-8">
            Learn how to check your credit score for free
          </Text>

          {/* What is Credit Score */}
          <Card
            title="What is a Credit Score?"
            icon="help"
            style={{ marginBottom: 20 }}
          >
            <Text className="text-text-secondary text-sm leading-6">
              A credit score is a 3-digit number (300-900) that represents your
              creditworthiness. Banks use this to evaluate your credit card
              application. A higher score means better chances of approval.
            </Text>
          </Card>

          {/* Score Ranges */}
          <Card
            title="Score Ranges"
            icon="analytics"
            style={{ marginBottom: 20 }}
          >
            <View className="space-y-3">
              <View className="flex-row items-center justify-between bg-red-500/10 p-3 rounded-lg">
                <Text className="text-white font-semibold">300 - 549</Text>
                <Text className="text-red-500 font-bold">Poor</Text>
              </View>
              <View className="flex-row items-center justify-between bg-orange-500/10 p-3 rounded-lg mt-2">
                <Text className="text-white font-semibold">550 - 649</Text>
                <Text className="text-orange-500 font-bold">Fair</Text>
              </View>
              <View className="flex-row items-center justify-between bg-yellow-500/10 p-3 rounded-lg mt-2">
                <Text className="text-white font-semibold">650 - 749</Text>
                <Text className="text-yellow-500 font-bold">Good</Text>
              </View>
              <View className="flex-row items-center justify-between bg-green-500/10 p-3 rounded-lg mt-2">
                <Text className="text-white font-semibold">750 - 900</Text>
                <Text className="text-green-500 font-bold">Excellent</Text>
              </View>
            </View>
          </Card>

          {/* How to Check */}
          <Card
            title="Free Ways to Check"
            icon="verified"
            style={{ marginBottom: 20 }}
          >
            {!isLoading && data?.data?.methods?.map((method: any, index: number) => (
              <TouchableOpacity
                key={index}
                className="bg-white/5 p-4 rounded-xl mb-3"
                onPress={() => method.url && handleOpenLink(method.url)}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-1">
                      <Text className="text-white font-bold text-base">
                        {method.name}
                      </Text>
                      {method.free && (
                        <View className="bg-primary/20 px-2 py-1 rounded ml-2">
                          <Text className="text-primary text-xs font-bold">
                            FREE
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-text-secondary text-sm">
                      {method.description}
                    </Text>
                  </View>
                  {method.url && (
                    <MaterialIcons
                      name="arrow-forward"
                      size={20}
                      color="#46ec13"
                      style={{ marginLeft: 8 }}
                    />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </Card>

          {/* Required Documents */}
          <Card
            title="Required Documents"
            icon="description"
            style={{ marginBottom: 20 }}
          >
            <Text className="text-text-secondary text-sm mb-3">
              You'll typically need:
            </Text>
            {!isLoading && data?.data?.required_documents?.map((doc: string, index: number) => (
              <View key={index} className="flex-row items-center mb-2">
                <MaterialIcons name="check-circle" size={18} color="#46ec13" />
                <Text className="text-white text-sm ml-2">{doc}</Text>
              </View>
            ))}
          </Card>

          {/* Tips */}
          <Card
            title="Pro Tips"
            icon="tips-and-updates"
            style={{ marginBottom: 20 }}
          >
            <View className="space-y-3">
              <View className="flex-row items-start">
                <MaterialIcons
                  name="star"
                  size={18}
                  color="#46ec13"
                  style={{ marginRight: 8, marginTop: 2 }}
                />
                <Text className="flex-1 text-text-secondary text-sm">
                  Check your score regularly to track improvements
                </Text>
              </View>
              <View className="flex-row items-start mt-2">
                <MaterialIcons
                  name="star"
                  size={18}
                  color="#46ec13"
                  style={{ marginRight: 8, marginTop: 2 }}
                />
                <Text className="flex-1 text-text-secondary text-sm">
                  Checking your own score doesn't impact it
                </Text>
              </View>
              <View className="flex-row items-start mt-2">
                <MaterialIcons
                  name="star"
                  size={18}
                  color="#46ec13"
                  style={{ marginRight: 8, marginTop: 2 }}
                />
                <Text className="flex-1 text-text-secondary text-sm">
                  Pay bills on time to improve your score
                </Text>
              </View>
            </View>
          </Card>

          <Button
            title="Got It!"
            onPress={() => navigation.goBack()}
            fullWidth
            icon="check"
            style={{ marginBottom: 20 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

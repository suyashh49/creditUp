import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Header from '../components/Header';
import { useTheme } from '../context/ThemeContext';

type WelcomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const { colors, isDark } = useTheme();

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

      {/* Main content - fixed layout (no scrolling) */}
      <View className="flex-1">
        {/* Main Container */}
        <View className="flex-1 w-full flex-col max-w-md mx-auto justify-between">
          {/* Main Content */}
          <View className="flex flex-col items-center w-full px-4 pt-2">
            {/* Image Card Container */}
            <View className="w-full mb-6">

              <Animated.View
                className="relative w-full rounded-[32px]"
                style={{
                  aspectRatio: 4 / 4,
                  maxHeight: 420,
                  padding: 4,
                  backgroundColor: colors.surface,
                }}
              >
                {/* Card image wrapper so the image fully covers this area only */}
                <View className="flex-1 rounded-[28px] overflow-hidden">
                  {/* Image Background - fills the card */}
                  <ImageBackground
                    source={{
                      uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzGRkMpd3H8c8_864vg7r0lZ6lBk0RgmyYECjEpe3l1exPVx8XLPv6lCxL8xvlf-nDHxMj8Ls9AqweOt2911IWIB03E_1NWmK3vH0BpzcsJelklRQF30gZGp6fb2im6AWTgUc1sW9zo4zZ2vsYpw2T1ZPd8fubT5oluRCJcm7AJp3R7L_9Sw8-Lcka1JEOq9tZ6AYbHZ5pMExSrBcMirA_tSi0TAYsyVqWmc0FogwEBL79vb2f1rVwQ8Mw9qa5gXSeZi4BJRJax40',
                    }}
                    style={{
                      flex: 1,
                      width: '100%',
                      height: '100%',
                    }}
                    imageStyle={{
                      resizeMode: 'cover',
                    }}
                    resizeMode="cover"
                  >

                    {/* Gradient Overlay to blend into background */}
                    <LinearGradient
                      colors={isDark ? [
                        'rgba(19,24,17,0.0)',
                        'rgba(19,24,17,0.4)',
                        '#131811',
                      ] : [
                        'rgba(255,255,255,0.0)',
                        'rgba(255,255,255,0.4)',
                        '#ffffff',
                      ]}
                      locations={[0, 0.45, 1]}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        width: '100%',
                        height: '100%',
                      }}
                    />
                  </ImageBackground>
                </View>

                {/* Security Badge */}
                <View
                  className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl flex flex-row items-center gap-3"
                  style={{
                    backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'
                  }}
                >
                  <View className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                    <MaterialIcons name="verified-user" size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text style={{ color: colors.textPrimary, opacity: 0.8 }} className="text-xs font-bold uppercase mb-1">
                      BANK LEVEL SECURITY
                    </Text>
                    <Text style={{ color: colors.textPrimary }} className="text-sm font-medium">
                      AES-256 Bit Encryption
                    </Text>
                  </View>
                </View>
              </Animated.View>
            </View>

            {/* Text Content */}
            <View className="w-full px-6 items-center">
              <Text style={{ color: colors.textPrimary }} className="text-[32px] font-extrabold text-center mb-4">
                Your First Salary,{'\n'}
                <Text className="text-primary">Maximized.</Text>
              </Text>
              <Text
                style={{ color: colors.textSecondary, lineHeight: 24, maxWidth: 320 }}
                className="text-base font-medium text-center"
              >
                CreditUp analyzes your spending to find the perfect credit card
                match. Build credit smart, right from day one.
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={{ backgroundColor: colors.background }} className="w-full px-4 pt-6 pb-6">
            <View className="flex flex-col gap-4 items-center">
              <TouchableOpacity
                className="w-full h-14 items-center justify-center rounded-full bg-primary px-8 active:opacity-90"
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Login')}
              >
                <View className="flex flex-row items-center justify-center gap-2">
                  <Text style={{ color: colors.primaryDark }} className="font-bold text-lg">
                    Get Started
                  </Text>
                  <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
                </View>
              </TouchableOpacity>

              <View className="flex flex-row items-center gap-2 opacity-60">
                <MaterialIcons name="check-circle" size={14} color={colors.textSecondary} />
                <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">
                  No impact on credit score to check
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}



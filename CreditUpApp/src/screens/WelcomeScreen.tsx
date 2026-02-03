import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Header from '../components/Header';
import { useTheme } from '../context/ThemeContext';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withSequence,
  withRepeat,
  interpolate,
  Easing,
} from 'react-native-reanimated';

type WelcomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const { colors, isDark } = useTheme();

  // Animation values
  const cardScale = useSharedValue(0.9);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(30);
  const cardFloat = useSharedValue(0);

  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);

  const subtitleOpacity = useSharedValue(0);
  const subtitleTranslateY = useSharedValue(20);

  const buttonScale = useSharedValue(0.9);
  const buttonOpacity = useSharedValue(0);
  const buttonPulse = useSharedValue(1);

  const badgeOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.8);

  const footerOpacity = useSharedValue(0);

  useEffect(() => {
    // Card entrance (first)
    cardOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    cardScale.value = withDelay(200, withSpring(1, { damping: 15, stiffness: 100 }));
    cardTranslateY.value = withDelay(200, withSpring(0, { damping: 20, stiffness: 100 }));

    // Floating effect (continuous)
    cardFloat.value = withDelay(
      800,
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // Badge entrance
    badgeOpacity.value = withDelay(500, withTiming(1, { duration: 400 }));
    badgeScale.value = withDelay(500, withSpring(1, { damping: 12, stiffness: 150 }));

    // Title entrance
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    titleTranslateY.value = withDelay(400, withSpring(0, { damping: 20, stiffness: 150 }));

    // Subtitle entrance
    subtitleOpacity.value = withDelay(600, withTiming(1, { duration: 500 }));
    subtitleTranslateY.value = withDelay(600, withSpring(0, { damping: 20, stiffness: 150 }));

    // Button entrance
    buttonOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
    buttonScale.value = withDelay(800, withSpring(1, { damping: 12, stiffness: 150 }));

    // Subtle button pulse
    buttonPulse.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // Footer entrance
    footerOpacity.value = withDelay(900, withTiming(1, { duration: 500 }));
  }, []);

  // Animated styles
  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { scale: cardScale.value },
      { translateY: cardTranslateY.value + cardFloat.value },
    ],
  }));

  const badgeAnimatedStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
    transform: [{ scale: badgeScale.value }],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [{ scale: buttonScale.value * buttonPulse.value }],
  }));

  const footerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  // Button press handlers
  const buttonPressScale = useSharedValue(1);

  const handlePressIn = () => {
    buttonPressScale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    buttonPressScale.value = withSequence(
      withSpring(1.02, { damping: 15, stiffness: 400 }),
      withSpring(1, { damping: 15, stiffness: 400 })
    );
  };

  const buttonPressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonPressScale.value }],
  }));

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
            {/* Image Card Container - Animated */}
            <View className="w-full mb-6">
              <Animated.View
                className="relative w-full rounded-[32px]"
                style={[
                  {
                    aspectRatio: 4 / 4,
                    maxHeight: 420,
                    padding: 4,
                    backgroundColor: colors.surface,
                  },
                  cardAnimatedStyle,
                ]}
              >
                {/* Card image wrapper */}
                <View className="flex-1 rounded-[28px] overflow-hidden">
                  <ImageBackground
                    source={{
                      uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzGRkMpd3H8c8_864vg7r0lZ6lBk0RgmyYECjEpe3l1exPVx8XLPv6lCxL8xvlf-nDHxMj8Ls9AqweOt2911IWIB03E_1NWmK3vH0BpzcsJelklRQF30gZGp6fb2im6AWTgUc1sW9zo4zZ2vsYpw2T1ZPd8fubT5oluRCJcm7AJp3R7L_9Sw8-Lcka1JEOq9tZ6AYbHZ5pMExSrBcMirA_tSi0TAYsyVqWmc0FogwEBL79vb2f1rVwQ8Mw9qa5gXSeZi4BJRJax40',
                    }}
                    style={{ flex: 1, width: '100%', height: '100%' }}
                    imageStyle={{ resizeMode: 'cover' }}
                    resizeMode="cover"
                  >
                    {/* Gradient Overlay */}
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
                        top: 0, left: 0, right: 0, bottom: 0,
                        width: '100%', height: '100%',
                      }}
                    />
                  </ImageBackground>
                </View>

                {/* Security Badge - Animated */}
                <Animated.View
                  className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl flex flex-row items-center gap-3"
                  style={[
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                      borderWidth: 1,
                      borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'
                    },
                    badgeAnimatedStyle,
                  ]}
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
                </Animated.View>
              </Animated.View>
            </View>

            {/* Text Content - Animated */}
            <View className="w-full px-6 items-center">
              <Animated.Text
                style={[{ color: colors.textPrimary }, titleAnimatedStyle]}
                className="text-[32px] font-extrabold text-center mb-4"
              >
                Your First Salary,{'\n'}
                <Text className="text-primary">Maximized.</Text>
              </Animated.Text>
              <Animated.Text
                style={[
                  { color: colors.textSecondary, lineHeight: 24, maxWidth: 320 },
                  subtitleAnimatedStyle,
                ]}
                className="text-base font-medium text-center"
              >
                CreditUp analyzes your spending to find the perfect credit card
                match. Build credit smart, right from day one.
              </Animated.Text>
            </View>
          </View>

          {/* Footer - Animated */}
          <View style={{ backgroundColor: colors.background }} className="w-full px-4 pt-6 pb-6">
            <View className="flex flex-col gap-4 items-center">
              <Animated.View style={[buttonAnimatedStyle, buttonPressStyle, { width: '100%' }]}>
                <TouchableOpacity
                  className="w-full h-14 items-center justify-center rounded-full bg-primary px-8"
                  activeOpacity={1}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  onPress={() => navigation.navigate('Login')}
                >
                  <View className="flex flex-row items-center justify-center gap-2">
                    <Text style={{ color: colors.primaryDark }} className="font-bold text-lg">
                      Get Started
                    </Text>
                    <MaterialIcons name="arrow-forward" size={20} color={colors.primaryDark} />
                  </View>
                </TouchableOpacity>
              </Animated.View>

              <Animated.View style={[footerAnimatedStyle, { flexDirection: 'row', alignItems: 'center', gap: 8, opacity: 0.6 }]}>
                <MaterialIcons name="check-circle" size={14} color={colors.textSecondary} />
                <Text style={{ color: colors.textSecondary }} className="text-xs font-medium">
                  No impact on credit score to check
                </Text>
              </Animated.View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

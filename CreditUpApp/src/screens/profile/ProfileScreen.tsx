import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, BackHandler, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { logout } from '../../store/slices/authSlice';
import { resetUserState } from '../../store/slices/userSlice';
import Header from '../../components/Header';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAppSelector((state) => state.auth);
  const { profile } = useAppSelector((state) => state.user);
  const { alertConfig, showAlert, hideAlert } = useCustomAlert();
  const { colors, isDark, themeMode, setThemeMode } = useTheme();

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(20);
  const cardOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.95);
  const menuOpacity = useSharedValue(0);

  useEffect(() => {
    // Staggered entrance animations
    headerOpacity.value = withDelay(100, withTiming(1, { duration: 400 }));
    headerTranslateY.value = withDelay(100, withSpring(0, { damping: 20, stiffness: 150 }));
    cardOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
    cardScale.value = withDelay(200, withSpring(1, { damping: 15, stiffness: 150 }));
    menuOpacity.value = withDelay(350, withTiming(1, { duration: 400 }));
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const menuStyle = useAnimatedStyle(() => ({
    opacity: menuOpacity.value,
  }));

  const handleLogout = () => {
    showAlert({
      title: 'Logout',
      message: 'Are you sure you want to logout?',
      icon: 'logout',
      iconColor: '#ef4444',
      buttons: [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Yes, Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(resetUserState());
            dispatch(logout());
          },
        },
      ]
    });
  };

  const parentNavigation = navigation.getParent();

  React.useEffect(() => {
    const backAction = () => {
      const parent = navigation.getParent();
      const parentState = parent?.getState();

      if (parentState && parentState.routes.length > 1) {
        parent?.goBack();
        return true;
      }

      showAlert({
        title: 'Exit App',
        message: 'Are you sure you want to exit?',
        icon: 'exit-to-app',
        iconColor: '#ef4444',
        buttons: [
          {
            text: 'Cancel',
            onPress: () => null,
            style: 'cancel',
          },
          {
            text: 'YES',
            onPress: () => BackHandler.exitApp(),
            style: 'destructive'
          },
        ]
      });
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  const getCreditScoreLabel = (score: number) => {
    if (score >= 750) return { label: 'Excellent', color: '#46ec13' };
    if (score >= 700) return { label: 'Good', color: '#46ec13' };
    if (score >= 650) return { label: 'Fair', color: '#fbbf24' };
    return { label: 'Poor', color: '#ef4444' };
  };

  const creditScoreInfo = getCreditScoreLabel(profile?.credit_score || 720);

  const themeOptions: { mode: ThemeMode; label: string; icon: keyof typeof MaterialIcons.glyphMap }[] = [
    { mode: 'light', label: 'Light', icon: 'light-mode' },
    { mode: 'dark', label: 'Dark', icon: 'dark-mode' },
    { mode: 'system', label: 'System', icon: 'settings-brightness' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      {/* Background Effects */}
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

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 8 }}
      >
        {/* Profile Header - Animated */}
        <Animated.View style={headerStyle} className="items-center pt-6 pb-8">
          {/* Avatar */}
          <View className="relative mb-5">
            <View
              className="w-28 h-28 rounded-full items-center justify-center border-4 shadow-xl"
              style={{ backgroundColor: colors.surface, borderColor: colors.surfaceHighlight }}
            >
              <Text className="text-5xl font-bold text-primary">
                {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={{ backgroundColor: colors.primary, borderColor: colors.background }} className="absolute bottom-0 right-0 rounded-full p-2 border-4">
              <MaterialIcons name="edit" size={16} color={colors.primaryDark} />
            </View>
          </View>

          {/* Name & Member Since */}
          <Text style={{ color: colors.textPrimary }} className="text-2xl font-bold mb-2">
            {user?.full_name || 'User'}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm">
            Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </Text>
        </Animated.View>

        {/* Credit Score Card - Animated */}
        <Animated.View style={cardStyle} className="px-6 mb-8">
          <View
            className="rounded-3xl p-6 relative overflow-hidden"
            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
          >
            {/* Credit Score Label - Top Right Corner */}
            <View
              className="absolute top-6 right-4 px-3 py-1 rounded-full border"
              style={{
                backgroundColor: `${creditScoreInfo.color}15`,
                borderColor: `${creditScoreInfo.color}30`
              }}
            >
              <Text className="text-xs font-bold" style={{ color: creditScoreInfo.color }}>
                {creditScoreInfo.label}
              </Text>
            </View>

            <View className="mb-6">
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5 mb-2">
                  <Text style={{ color: colors.textSecondary }} className="text-xs uppercase tracking-wider font-semibold">
                    Credit Score
                  </Text>
                  {profile?.is_eligible && (
                    <MaterialIcons name="verified" size={14} color={colors.primary} />
                  )}
                </View>
                <View className="flex-row items-baseline gap-2 mb-1">
                  <Text style={{ color: colors.textPrimary }} className="text-5xl font-extrabold">
                    {profile?.credit_score || 720}
                  </Text>
                  <Text style={{ color: colors.textSecondary }} className="text-lg">/ 900</Text>
                </View>
                <Text style={{ color: colors.textSecondary }} className="text-xs">
                  Updated recently
                </Text>
              </View>
            </View>

            <TouchableOpacity
              className="rounded-xl py-3 flex-row items-center justify-center gap-2"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                borderWidth: 1,
                borderColor: colors.border
              }}
            >
              <MaterialIcons name="assessment" size={18} color={colors.primary} />
              <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">View Detailed Report</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
        <View className="px-6 mb-8">
          <Text style={{ color: colors.textPrimary }} className="text-xl font-bold mb-4">Personal Information</Text>

          <View
            className="rounded-3xl p-5 gap-4"
            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
          >
            {/* Email */}
            <View>
              <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold mb-2 uppercase tracking-wider">
                Email Address
              </Text>
              <View className="flex-row items-center justify-between">
                <Text style={{ color: colors.textPrimary }} className="text-base">{user?.email || 'Not provided'}</Text>
                <MaterialIcons name="verified" size={18} color={colors.primary} />
              </View>
            </View>

            {/* Mobile */}
            {user?.mobile_number && (
              <View className="pt-4" style={{ borderTopWidth: 1, borderTopColor: colors.borderLight }}>
                <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold mb-2 uppercase tracking-wider">
                  Mobile Number
                </Text>
                <Text style={{ color: colors.textPrimary }} className="text-base">{user.mobile_number}</Text>
              </View>
            )}

            {/* Monthly Income */}
            {profile?.monthly_salary && (
              <View className="pt-4" style={{ borderTopWidth: 1, borderTopColor: colors.borderLight }}>
                <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold mb-2 uppercase tracking-wider">
                  Monthly Income
                </Text>
                <Text style={{ color: colors.textPrimary }} className="text-base">₹{profile.monthly_salary.toLocaleString('en-IN')}</Text>
              </View>
            )}

            {/* Employment Type */}
            {profile?.employment_type && (
              <View className="pt-4" style={{ borderTopWidth: 1, borderTopColor: colors.borderLight }}>
                <Text style={{ color: colors.textSecondary }} className="text-xs font-semibold mb-2 uppercase tracking-wider">
                  Employment Status
                </Text>
                <Text style={{ color: colors.textPrimary }} className="text-base capitalize">{profile.employment_type.replace('_', ' ')}</Text>
              </View>
            )}
          </View>
        </View>

        {/* App Features Section */}
        <View className="px-6 mb-8">
          <Text style={{ color: colors.textPrimary }} className="text-xl font-bold mb-4">App Features</Text>

          <View
            className="rounded-3xl overflow-hidden"
            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
          >
            {/* Theme Selector */}
            <View className="p-5" style={{ borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
              <View className="flex-row items-center gap-4 mb-4">
                <View className="w-12 h-12 rounded-2xl bg-amber-500/10 items-center justify-center border border-amber-500/20">
                  <MaterialIcons name="palette" size={24} color="#f59e0b" />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-0.5">Appearance</Text>
                  <Text style={{ color: colors.textSecondary }} className="text-xs">Choose your preferred theme</Text>
                </View>
              </View>

              {/* Theme Toggle Options */}
              <View className="flex-row gap-2">
                {themeOptions.map((option) => (
                  <TouchableOpacity
                    key={option.mode}
                    onPress={() => setThemeMode(option.mode)}
                    className="flex-1 py-3 px-2 rounded-xl flex-row items-center justify-center gap-2"
                    style={{
                      backgroundColor: themeMode === option.mode
                        ? (isDark ? 'rgba(70, 236, 19, 0.15)' : 'rgba(70, 236, 19, 0.1)')
                        : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'),
                      borderWidth: 1,
                      borderColor: themeMode === option.mode
                        ? 'rgba(70, 236, 19, 0.3)'
                        : colors.borderLight,
                    }}
                  >
                    <MaterialIcons
                      name={option.icon}
                      size={18}
                      color={themeMode === option.mode ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      className="text-sm font-semibold"
                      style={{
                        color: themeMode === option.mode ? colors.primary : colors.textSecondary
                      }}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Eligibility Check */}
            <TouchableOpacity
              className="flex-row items-center justify-between p-5"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.borderLight }}
              onPress={() => parentNavigation?.navigate('EligibilityCheck')}
            >
              <View className="flex-row items-center gap-4 flex-1">
                <View className="w-12 h-12 rounded-2xl bg-primary/10 items-center justify-center border border-primary/20">
                  <MaterialIcons name="verified-user" size={24} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-0.5">Income and Credit Score</Text>
                  <Text style={{ color: colors.textSecondary }} className="text-xs">Manage your income and credit score</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* Spending Profile */}
            <TouchableOpacity
              className="flex-row items-center justify-between p-5"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.borderLight }}
              onPress={() => parentNavigation?.navigate('SpendingProfiler')}
            >
              <View className="flex-row items-center gap-4 flex-1">
                <View className="w-12 h-12 rounded-2xl bg-blue-500/10 items-center justify-center border border-blue-500/20">
                  <MaterialIcons name="account-balance-wallet" size={24} color="#3b82f6" />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-0.5">Spending Profile</Text>
                  <Text style={{ color: colors.textSecondary }} className="text-xs">Manage your spending</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* Card Manager */}
            <TouchableOpacity
              className="flex-row items-center justify-between p-5"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.borderLight }}
              onPress={() => parentNavigation?.navigate('CardManager')}
            >
              <View className="flex-row items-center gap-4 flex-1">
                <View className="w-12 h-12 rounded-2xl bg-purple-500/10 items-center justify-center border border-purple-500/20">
                  <MaterialIcons name="credit-card" size={24} color="#a855f7" />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-0.5">Card Manager</Text>
                  <Text style={{ color: colors.textSecondary }} className="text-xs">Manage your cards</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* Credit Score Booster */}
            <TouchableOpacity
              className="flex-row items-center justify-between p-5"
              onPress={() => parentNavigation?.navigate('CreditScoreBooster')}
            >
              <View className="flex-row items-center gap-4 flex-1">
                <View className="w-12 h-12 rounded-2xl bg-orange-500/10 items-center justify-center border border-orange-500/20">
                  <MaterialIcons name="trending-up" size={24} color="#fb923c" />
                </View>
                <View className="flex-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-0.5">Credit Score Booster</Text>
                  <Text style={{ color: colors.textSecondary }} className="text-xs">Improve your score</Text>
                </View>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <View className="px-6">
          <TouchableOpacity
            className="py-4 rounded-2xl border border-red-500/30 bg-red-500/10 flex-row items-center justify-center gap-2"
            onPress={handleLogout}
          >
            <MaterialIcons name="logout" size={20} color="#ef4444" />
            <Text className="text-red-500 text-base font-bold">Logout</Text>
          </TouchableOpacity>

          <Text style={{ color: colors.textSecondary }} className="text-xs text-center mt-6">
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>

      {/* Custom Alert */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        icon={alertConfig.icon as any}
        iconColor={alertConfig.iconColor}
        onClose={hideAlert}
      />
    </SafeAreaView>
  );
}


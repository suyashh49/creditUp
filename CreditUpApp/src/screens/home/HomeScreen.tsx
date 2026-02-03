import React, { useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';
import CustomAlert from '../../components/CustomAlert';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { useTheme } from '../../context/ThemeContext';
import AnimatedCounter from '../../components/animations/AnimatedCounter';
import AnimatedProgressBar from '../../components/animations/AnimatedProgressBar';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withDelay,
    withTiming,
} from 'react-native-reanimated';

export default function HomeScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { alertConfig, showAlert, hideAlert } = useCustomAlert();
    const { colors, isDark } = useTheme();

    // Animation values
    const balanceOpacity = useSharedValue(0);
    const balanceTranslateY = useSharedValue(20);
    const cardsOpacity = useSharedValue(0);
    const cardsTranslateX = useSharedValue(30);
    const actionsOpacity = useSharedValue(0);
    const actionsScale = useSharedValue(0.95);

    useEffect(() => {
        // Staggered entrance animations
        balanceOpacity.value = withDelay(100, withTiming(1, { duration: 400 }));
        balanceTranslateY.value = withDelay(100, withSpring(0, { damping: 20 }));
        cardsOpacity.value = withDelay(250, withTiming(1, { duration: 400 }));
        cardsTranslateX.value = withDelay(250, withSpring(0, { damping: 18 }));
        actionsOpacity.value = withDelay(400, withTiming(1, { duration: 400 }));
        actionsScale.value = withDelay(400, withSpring(1, { damping: 15 }));
    }, []);

    const balanceStyle = useAnimatedStyle(() => ({
        opacity: balanceOpacity.value,
        transform: [{ translateY: balanceTranslateY.value }],
    }));

    const cardsStyle = useAnimatedStyle(() => ({
        opacity: cardsOpacity.value,
        transform: [{ translateX: cardsTranslateX.value }],
    }));

    const actionsStyle = useAnimatedStyle(() => ({
        opacity: actionsOpacity.value,
        transform: [{ scale: actionsScale.value }],
    }));

    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    // Handle back button press - only show exit dialog when on main tab screen
    React.useEffect(() => {
        const backAction = () => {
            const parent = navigation.getParent();
            const parentState = parent?.getState();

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

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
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

            <ScrollView
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Total Balance Summary - Animated */}
                <Animated.View style={balanceStyle} className="px-6 pt-6 pb-8">
                    <Text style={{ color: colors.textSecondary }} className="text-sm font-medium mb-3">
                        Total Outstanding Balance
                    </Text>
                    <View className="flex-row items-baseline gap-3 mb-2">
                        <AnimatedCounter
                            value={2450}
                            delay={200}
                            textStyle={{ color: colors.textPrimary, fontSize: 48, fontWeight: '800' }}
                        />
                        <View className="bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20">
                            <Text className="text-red-500 text-xs font-bold">+2.4%</Text>
                        </View>
                    </View>
                    <Text style={{ color: colors.textSecondary }} className="text-sm">
                        Next payment due in 5 days
                    </Text>
                </Animated.View>

                {/* Cards Carousel - Animated */}
                <Animated.View style={cardsStyle} className="mb-8">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 20 }}
                        snapToInterval={320}
                        decelerationRate="fast"
                    >
                        {/* Card 1 - Platinum */}
                        <View style={{ width: 300, marginRight: 16 }}>
                            <View className="relative overflow-hidden rounded-2xl" style={{ height: 180 }}>
                                <LinearGradient
                                    colors={isDark ? ['#2a3528', '#1a2318'] : ['#374151', '#1f2937']}
                                    style={{ flex: 1, padding: 20 }}
                                >
                                    {/* Card Header */}
                                    <View className="flex-row justify-between items-start mb-3">
                                        <View className="flex-row items-center" style={{ gap: 8 }}>
                                            <MaterialIcons name="diamond" size={24} color="#fff" />
                                            <Text className="text-white font-bold text-lg">Platinum</Text>
                                        </View>
                                        <MaterialIcons name="contactless" size={22} color="rgba(255,255,255,0.5)" />
                                    </View>

                                    {/* Balance Row */}
                                    <View className="flex-row justify-between items-center mb-2">
                                        <Text className="text-white/60 text-xs uppercase">Balance</Text>
                                        <View className="bg-primary/20 px-2 py-1 rounded">
                                            <Text className="text-primary text-xs font-bold">Due in 5 days</Text>
                                        </View>
                                    </View>
                                    <Text className="text-white text-3xl font-bold mb-3">
                                        {formatCurrency(1250)}
                                    </Text>

                                    {/* Card Details */}
                                    <View className="flex-row justify-between mb-3">
                                        <Text className="text-white/50 text-xs">**** **** **** 4291</Text>
                                        <Text className="text-white/50 text-xs">Exp 12/26</Text>
                                    </View>

                                    {/* Progress Bar - Animated */}
                                    <AnimatedProgressBar
                                        progress={25}
                                        color="#46ec13"
                                        backgroundColor="rgba(255,255,255,0.1)"
                                        height={6}
                                        delay={400}
                                        duration={1200}
                                    />
                                    <View className="flex-row justify-between mt-1">
                                        <Text className="text-white/50 text-[10px]">Limit ₹5,000</Text>
                                        <Text className="text-white/50 text-[10px]">25% Used</Text>
                                    </View>
                                </LinearGradient>
                            </View>
                        </View>

                        {/* Card 2 - Gold Travel */}
                        <View style={{ width: 300, marginRight: 16 }}>
                            <View className="relative overflow-hidden rounded-2xl" style={{ height: 180 }}>
                                <LinearGradient
                                    colors={['#3d3420', '#2c2310']}
                                    style={{ flex: 1, padding: 20 }}
                                >
                                    {/* Card Header */}
                                    <View className="flex-row justify-between items-start mb-3">
                                        <View className="flex-row items-center" style={{ gap: 8 }}>
                                            <MaterialIcons name="flight" size={24} color="#fbbf24" />
                                            <Text className="text-white font-bold text-lg">Gold Travel</Text>
                                        </View>
                                        <MaterialIcons name="contactless" size={22} color="rgba(255,255,255,0.5)" />
                                    </View>

                                    {/* Balance Row */}
                                    <View className="flex-row justify-between items-center mb-2">
                                        <Text className="text-amber-200/60 text-xs uppercase">Balance</Text>
                                        <View className="bg-amber-400/20 px-2 py-1 rounded">
                                            <Text className="text-amber-400 text-xs font-bold">Due in 12 days</Text>
                                        </View>
                                    </View>
                                    <Text className="text-white text-3xl font-bold mb-3">
                                        {formatCurrency(450)}
                                    </Text>

                                    {/* Card Details */}
                                    <View className="flex-row justify-between mb-3">
                                        <Text className="text-white/50 text-xs">**** **** **** 8821</Text>
                                        <Text className="text-white/50 text-xs">Exp 09/27</Text>
                                    </View>

                                    {/* Progress Bar - Animated */}
                                    <AnimatedProgressBar
                                        progress={15}
                                        color="#fbbf24"
                                        backgroundColor="rgba(255,255,255,0.1)"
                                        height={6}
                                        delay={600}
                                        duration={1200}
                                    />
                                    <View className="flex-row justify-between mt-1">
                                        <Text className="text-amber-200/60 text-[10px]">Limit ₹3,000</Text>
                                        <Text className="text-amber-200/60 text-[10px]">15% Used</Text>
                                    </View>
                                </LinearGradient>
                            </View>
                        </View>
                    </ScrollView>

                    {/* Pagination Dots */}
                    <View className="flex-row justify-center items-center mt-4" style={{ gap: 6 }}>
                        <View className="w-6 h-1.5 rounded-full bg-primary" />
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)' }} />
                    </View>
                </Animated.View>

                {/* Quick Actions - Animated */}
                <Animated.View style={actionsStyle} className="px-6 mb-10">
                    <Text style={{ color: colors.textPrimary }} className="text-xl font-bold mb-5">Quick Actions</Text>
                    <View className="flex-row justify-between gap-3">
                        <TouchableOpacity className="items-center flex-1">
                            <View
                                className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                                style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                            >
                                <MaterialIcons name="payment" size={26} color={colors.primary} />
                            </View>
                            <Text style={{ color: colors.textPrimary }} className="text-sm font-medium text-center">
                                Pay Bill
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center flex-1">
                            <View
                                className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                                style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                            >
                                <MaterialIcons name="receipt-long" size={26} color={colors.primary} />
                            </View>
                            <Text style={{ color: colors.textPrimary }} className="text-sm font-medium text-center">
                                Statement
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center flex-1">
                            <View
                                className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                                style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                            >
                                <MaterialIcons name="ac-unit" size={26} color={colors.primary} />
                            </View>
                            <Text style={{ color: colors.textPrimary }} className="text-sm font-medium text-center">
                                Freeze
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center flex-1">
                            <View
                                className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                                style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                            >
                                <MaterialIcons name="more-horiz" size={26} color={colors.primary} />
                            </View>
                            <Text style={{ color: colors.textPrimary }} className="text-sm font-medium text-center">
                                More
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Spending Analysis Preview */}
                <View className="px-6 mb-10">
                    <View className="flex-row justify-between items-center mb-5">
                        <Text style={{ color: colors.textPrimary }} className="text-xl font-bold">Spending Analysis</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Analysis')}>
                            <Text className="text-primary text-sm font-bold">See All</Text>
                        </TouchableOpacity>
                    </View>

                    <View
                        className="rounded-3xl p-6"
                        style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                    >
                        <View className="flex-row items-center justify-between mb-5">
                            <View className="flex-row items-center gap-4 flex-1">
                                <View className="w-12 h-12 rounded-2xl bg-orange-500/15 items-center justify-center border border-orange-500/20">
                                    <MaterialIcons name="restaurant" size={22} color="#fb923c" />
                                </View>
                                <View className="flex-1">
                                    <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-1">Food & Dining</Text>
                                    <Text style={{ color: colors.textSecondary }} className="text-xs">Most frequent category</Text>
                                </View>
                            </View>
                            <Text style={{ color: colors.textPrimary }} className="text-xl font-bold">{formatCurrency(840)}</Text>
                        </View>

                        {/* Progress Bar - Animated */}
                        <AnimatedProgressBar
                            progress={70}
                            color="#fb923c"
                            backgroundColor={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
                            height={10}
                            delay={500}
                            duration={1500}
                        />

                        <View className="flex-row justify-between mt-3">
                            <Text style={{ color: colors.textSecondary }} className="text-sm">{formatCurrency(840)} spent</Text>
                            <Text style={{ color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }} className="text-sm font-medium">Budget {formatCurrency(1200)}</Text>
                        </View>
                    </View>
                </View>

                {/* Recent Transactions */}
                <View className="px-6 pb-4">
                    <Text style={{ color: colors.textPrimary }} className="text-xl font-bold mb-5">Recent Transactions</Text>

                    <View className="gap-3">
                        {/* Transaction 1 */}
                        <View
                            className="rounded-2xl p-4"
                            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                        >
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center gap-4 flex-1">
                                    <View className="w-11 h-11 rounded-xl bg-red-500/15 items-center justify-center border border-red-500/20">
                                        <MaterialIcons name="restaurant" size={22} color="#ef4444" />
                                    </View>
                                    <View className="flex-1">
                                        <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-1">Uber Eats</Text>
                                        <Text style={{ color: colors.textSecondary }} className="text-xs">Today, 12:42 PM</Text>
                                    </View>
                                </View>
                                <Text style={{ color: colors.textPrimary }} className="text-base font-bold">-₹24.50</Text>
                            </View>
                        </View>

                        {/* Transaction 2 */}
                        <View
                            className="rounded-2xl p-4"
                            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                        >
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center gap-4 flex-1">
                                    <View className="w-11 h-11 rounded-xl bg-purple-500/15 items-center justify-center border border-purple-500/20">
                                        <MaterialIcons name="movie" size={22} color="#a855f7" />
                                    </View>
                                    <View className="flex-1">
                                        <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-1">Netflix Subscription</Text>
                                        <Text style={{ color: colors.textSecondary }} className="text-xs">Yesterday</Text>
                                    </View>
                                </View>
                                <Text style={{ color: colors.textPrimary }} className="text-base font-bold">-₹15.99</Text>
                            </View>
                        </View>

                        {/* Transaction 3 */}
                        <View
                            className="rounded-2xl p-4"
                            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                        >
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center gap-4 flex-1">
                                    <View className="w-11 h-11 rounded-xl bg-blue-500/15 items-center justify-center border border-blue-500/20">
                                        <MaterialIcons name="store" size={22} color="#3b82f6" />
                                    </View>
                                    <View className="flex-1">
                                        <Text style={{ color: colors.textPrimary }} className="text-base font-bold mb-1">Apple Store</Text>
                                        <Text style={{ color: colors.textSecondary }} className="text-xs">Oct 24</Text>
                                    </View>
                                </View>
                                <Text style={{ color: colors.textPrimary }} className="text-base font-bold">-₹899.00</Text>
                            </View>
                        </View>
                    </View>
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


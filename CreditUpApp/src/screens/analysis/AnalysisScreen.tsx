import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    BackHandler,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import Header from '../../components/Header';
import { useTheme } from '../../context/ThemeContext';
import AnimatedBar from '../../components/animations/AnimatedBar';
import AnimatedCounter from '../../components/animations/AnimatedCounter';
import AnimatedProgressBar from '../../components/animations/AnimatedProgressBar';

export default function AnalysisScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { colors, isDark } = useTheme();

    const categories = [
        { name: 'Food & Dining', amount: 840, budget: 1200, color: '#fb923c', icon: 'restaurant' },
        { name: 'Shopping', amount: 620, budget: 800, color: '#8b5cf6', icon: 'shopping-bag' },
        { name: 'Transportation', amount: 340, budget: 500, color: '#3b82f6', icon: 'directions-car' },
        { name: 'Entertainment', amount: 250, budget: 400, color: '#ec4899', icon: 'movie' },
        { name: 'Bills & Utilities', amount: 400, budget: 600, color: '#14b8a6', icon: 'receipt' },
    ];

    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const getProgressPercentage = (spent: number, budget: number) => {
        return Math.min((spent / budget) * 100, 100);
    };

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
                {/* Header */}
                <View className="px-5 pt-4 pb-6">
                    <Text style={{ color: colors.textPrimary }} className="text-3xl font-bold mb-2">
                        Spending Analysis
                    </Text>
                    <Text style={{ color: colors.textSecondary }} className="text-base">
                        Track your expenses and stay within budget
                    </Text>
                </View>

                {/* Summary Cards */}
                <View className="px-5 mb-8">
                    <View className="flex-row gap-3">
                        <View
                            className="flex-1 p-4 rounded-2xl"
                            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                        >
                            <Text style={{ color: colors.textSecondary }} className="text-xs mb-1">This Month</Text>
                            <AnimatedCounter
                                value={2450}
                                delay={200}
                                textStyle={{ color: colors.textPrimary, fontSize: 24, fontWeight: 'bold' }}
                            />
                        </View>
                        <View
                            className="flex-1 p-4 rounded-2xl"
                            style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                        >
                            <Text style={{ color: colors.textSecondary }} className="text-xs mb-1">Budget</Text>
                            <AnimatedCounter
                                value={3500}
                                delay={200}
                                textStyle={{ color: colors.textPrimary, fontSize: 24, fontWeight: 'bold' }}
                            />
                        </View>
                    </View>
                </View>

                {/* Monthly Trend */}
                <View className="px-5 mb-8">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">Monthly Trend</Text>
                        <TouchableOpacity>
                            <Text className="text-primary text-sm font-semibold">View Chart</Text>
                        </TouchableOpacity>
                    </View>

                    <View
                        className="rounded-2xl p-4"
                        style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                    >
                        <View className="flex-row justify-between mb-3">
                            <Text style={{ color: colors.textSecondary }} className="text-sm">Compared to last month</Text>
                            <View className="flex-row items-center gap-1">
                                <MaterialIcons name="trending-down" size={16} color={colors.primary} />
                                <Text className="text-primary text-sm font-bold">-12%</Text>
                            </View>
                        </View>

                        <View className="flex-row items-end justify-between h-32 gap-2">
                            {[60, 75, 55, 80, 70, 90, 65].map((height, index) => (
                                <AnimatedBar
                                    key={index}
                                    height={height}
                                    index={index}
                                    color="rgba(70, 236, 19, 0.2)"
                                    borderColor={colors.primary}
                                    delay={120}
                                />
                            ))}
                        </View>

                        <View className="flex-row justify-between mt-3">
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Mon</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Tue</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Wed</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Thu</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Fri</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Sat</Text>
                            <Text style={{ color: colors.textSecondary }} className="text-xs">Sun</Text>
                        </View>
                    </View>
                </View>

                {/* Category Breakdown */}
                <View className="px-5 mb-8">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">Category Breakdown</Text>
                    </View>

                    <View className="gap-4">
                        {categories.map((category, index) => {
                            const percentage = getProgressPercentage(category.amount, category.budget);
                            const isOverBudget = category.amount > category.budget;

                            return (
                                <TouchableOpacity
                                    key={index}
                                    className="rounded-2xl p-4"
                                    style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderLight }}
                                >
                                    <View className="flex-row items-center justify-between mb-3">
                                        <View className="flex-row items-center gap-3 flex-1">
                                            <View
                                                className="w-10 h-10 rounded-full items-center justify-center"
                                                style={{ backgroundColor: `${category.color}33` }}
                                            >
                                                <MaterialIcons
                                                    name={category.icon as any}
                                                    size={20}
                                                    color={category.color}
                                                />
                                            </View>
                                            <View className="flex-1">
                                                <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">
                                                    {category.name}
                                                </Text>
                                                <Text style={{ color: colors.textSecondary }} className="text-xs">
                                                    {formatCurrency(category.amount)} of {formatCurrency(category.budget)}
                                                </Text>
                                            </View>
                                        </View>
                                        <View className="items-end">
                                            <Text style={{ color: colors.textPrimary }} className="text-base font-bold">
                                                {formatCurrency(category.amount)}
                                            </Text>
                                            <Text
                                                className={`text-xs font-semibold ${isOverBudget ? 'text-red-500' : 'text-primary'
                                                    }`}
                                            >
                                                {percentage.toFixed(0)}%
                                            </Text>
                                        </View>
                                    </View>

                                    <AnimatedProgressBar
                                        progress={percentage}
                                        color={isOverBudget ? '#ef4444' : colors.primary}
                                        backgroundColor={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
                                        height={8}
                                        delay={300 + index * 150}
                                        duration={1500}
                                    />

                                    {isOverBudget && (
                                        <View className="mt-2 flex-row items-center gap-1">
                                            <MaterialIcons name="warning" size={14} color="#ef4444" />
                                            <Text className="text-red-500 text-xs">
                                                Over budget by {formatCurrency(category.amount - category.budget)}
                                            </Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Insights */}
                <View className="px-5 mb-8">
                    <Text style={{ color: colors.textPrimary }} className="text-lg font-bold mb-4">Insights & Tips</Text>

                    <View className="gap-3">
                        <View className="bg-primary/10 border border-primary/20 rounded-2xl p-4">
                            <View className="flex-row items-start gap-3">
                                <MaterialIcons name="lightbulb" size={20} color={colors.primary} />
                                <View className="flex-1">
                                    <Text style={{ color: colors.textPrimary }} className="text-sm font-bold mb-1">
                                        Great Progress!
                                    </Text>
                                    <Text style={{ color: colors.textSecondary }} className="text-xs">
                                        You've spent 12% less than last month. Keep it up!
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <View className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
                            <View className="flex-row items-start gap-3">
                                <MaterialIcons name="trending-up" size={20} color="#fb923c" />
                                <View className="flex-1">
                                    <Text style={{ color: colors.textPrimary }} className="text-sm font-bold mb-1">
                                        Food Spending Alert
                                    </Text>
                                    <Text style={{ color: colors.textSecondary }} className="text-xs">
                                        You're at 70% of your food budget. Consider cooking at home more often.
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}


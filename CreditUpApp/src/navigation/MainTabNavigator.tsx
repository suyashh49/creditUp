import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { View, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Animated, {
    useAnimatedStyle,
    withSpring,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

// Import screens
import HomeScreen from '../screens/home/HomeScreen';
import AnalysisScreen from '../screens/analysis/AnalysisScreen';
import RecommendationsScreen from '../screens/recommendations/RecommendationsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

// Animated Tab Icon Component
function AnimatedTabIcon({ name, color, size, focused }: {
    name: keyof typeof MaterialIcons.glyphMap;
    color: string;
    size: number;
    focused: boolean;
}) {
    const scale = useSharedValue(1);
    const translateY = useSharedValue(0);

    useEffect(() => {
        if (focused) {
            // Pop up and scale when focused
            scale.value = withSpring(1.15, { damping: 12, stiffness: 200 });
            translateY.value = withSpring(-2, { damping: 12, stiffness: 200 });
        } else {
            scale.value = withSpring(1, { damping: 15, stiffness: 200 });
            translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
        }
    }, [focused]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: scale.value },
            { translateY: translateY.value },
        ],
    }));

    return (
        <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, animatedStyle]}>
            <MaterialIcons name={name} size={size} color={color} />
        </Animated.View>
    );
}

export default function MainTabNavigator() {
    const { colors } = useTheme();

    return (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
            <Tab.Navigator
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: colors.tabBarBackground,
                        borderTopColor: colors.tabBarBorder,
                        borderTopWidth: 1,
                        height: Platform.OS === 'ios' ? 88 : 68,
                        paddingBottom: Platform.OS === 'ios' ? 24 : 8,
                        paddingTop: 8,
                    },
                    tabBarActiveTintColor: colors.primary,
                    tabBarInactiveTintColor: colors.tabBarInactive,
                    tabBarLabelStyle: {
                        fontSize: 10,
                        fontWeight: '500',
                    },
                    // Disabled screen animation to prevent flash in dark mode
                    // Tab icons still animate with spring scale effect
                    animation: 'fade',
                }}
            >
                <Tab.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{
                        tabBarIcon: ({ color, size, focused }) => (
                            <AnimatedTabIcon
                                name="home"
                                size={size}
                                color={color}
                                focused={focused}
                            />
                        ),
                        tabBarLabel: 'Home',
                    }}
                />
                <Tab.Screen
                    name="Analysis"
                    component={AnalysisScreen}
                    options={{
                        tabBarIcon: ({ color, size, focused }) => (
                            <AnimatedTabIcon
                                name="pie-chart"
                                size={size}
                                color={color}
                                focused={focused}
                            />
                        ),
                        tabBarLabel: 'Analysis',
                    }}
                />
                <Tab.Screen
                    name="Cards"
                    component={RecommendationsScreen}
                    options={{
                        tabBarIcon: ({ color, size, focused }) => (
                            <AnimatedTabIcon
                                name="credit-card"
                                size={size}
                                color={color}
                                focused={focused}
                            />
                        ),
                        tabBarLabel: 'Cards',
                    }}
                />
                <Tab.Screen
                    name="Profile"
                    component={ProfileScreen}
                    options={{
                        tabBarIcon: ({ color, size, focused }) => (
                            <AnimatedTabIcon
                                name="person"
                                size={size}
                                color={color}
                                focused={focused}
                            />
                        ),
                        tabBarLabel: 'Profile',
                    }}
                />
            </Tab.Navigator>
        </View>
    );
}


import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withDelay,
} from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');
const LOGO_SIZE = width * 0.4;
const ICON_SIZE = LOGO_SIZE * 0.6;

interface SplashScreenProps {
    onFinish?: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
    const { colors, isDark } = useTheme();

    // Animation Values
    const circleScale = useSharedValue(0);
    const iconScale = useSharedValue(0);
    const iconOpacity = useSharedValue(0);
    const iconTranslateY = useSharedValue(20);

    const textOpacity = useSharedValue(0);
    const textTranslateY = useSharedValue(20);

    useEffect(() => {
        // Sequence of animations

        // 1. Circle Pops in
        circleScale.value = withSpring(1, { damping: 40, stiffness: 140 });

        // 2. Icon animates in (slightly delayed)
        // "Arrow animates in its shape" - simulated with scale and slide up
        iconScale.value = withDelay(200, withSpring(1, { damping: 40, stiffness: 150 }));
        iconOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
        iconTranslateY.value = withDelay(200, withSpring(0, { damping: 35 }));

        // 3. Text Fades in and slides up
        textOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
        textTranslateY.value = withDelay(600, withSpring(0, { damping: 35 }));

        // 4. Exit animation after delay
        const totalDuration = 2800;

        const timer = setTimeout(() => {
            if (onFinish) onFinish();
        }, totalDuration);

        return () => clearTimeout(timer);
    }, []);

    const circleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: circleScale.value }],
    }));

    const iconStyle = useAnimatedStyle(() => ({
        opacity: iconOpacity.value,
        transform: [
            { scale: iconScale.value },
            { translateY: iconTranslateY.value }
        ],
    }));

    const textStyle = useAnimatedStyle(() => ({
        opacity: textOpacity.value,
        transform: [{ translateY: textTranslateY.value }],
    }));

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <View style={styles.content}>

                {/* Animated Logo Container */}
                <Animated.View style={[
                    styles.logoContainer,
                    { backgroundColor: colors.primary },
                    circleStyle
                ]}>
                    <Animated.View style={iconStyle}>
                        <MaterialIcons name="trending-up" size={ICON_SIZE} color={colors.primaryDark} />
                    </Animated.View>
                </Animated.View>

                <Animated.View style={[styles.textContainer, textStyle]}>
                    <Text style={[styles.appName, { color: colors.textPrimary }]}>CreditUp</Text>
                    <Text style={[styles.tagline, { color: colors.textSecondary }]}>Elevate your credit journey</Text>
                </Animated.View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoContainer: {
        width: LOGO_SIZE,
        height: LOGO_SIZE,
        borderRadius: LOGO_SIZE / 2,
        marginBottom: 30,
        alignItems: 'center',
        justifyContent: 'center',
        // Add shadow/glow
        shadowColor: "#46ec13",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 15,
    },
    textContainer: {
        alignItems: 'center',
    },
    appName: {
        fontSize: 42,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 8,
    },
    tagline: {
        fontSize: 16,
        letterSpacing: 0.5,
    },
});

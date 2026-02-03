import React, { useEffect } from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withDelay,
    interpolate,
    Extrapolate,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

type AnimatedCardProps = {
    children: React.ReactNode;
    delay?: number;
    style?: ViewStyle;
    onPress?: () => void;
};

/**
 * Animated card with CRED-style entrance animation
 * - Fade in from below
 * - Scale up with spring
 * - Staggered entrance with delay prop
 */
export default function AnimatedCard({
    children,
    delay = 0,
    style,
}: AnimatedCardProps) {
    const { colors, isDark } = useTheme();

    const translateY = useSharedValue(30);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.95);

    useEffect(() => {
        translateY.value = withDelay(
            delay,
            withSpring(0, { damping: 20, stiffness: 200 })
        );
        opacity.value = withDelay(
            delay,
            withTiming(1, { duration: 400 })
        );
        scale.value = withDelay(
            delay,
            withSpring(1, { damping: 15, stiffness: 200 })
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateY: translateY.value },
                { scale: scale.value },
            ],
            opacity: opacity.value,
        };
    });

    return (
        <Animated.View
            style={[
                {
                    backgroundColor: isDark ? '#1e271c' : '#ffffff',
                    borderRadius: 16,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isDark ? 0.3 : 0.1,
                    shadowRadius: 12,
                    elevation: 4,
                },
                animatedStyle,
                style,
            ]}
        >
            {children}
        </Animated.View>
    );
}

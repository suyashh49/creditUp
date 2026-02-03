import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withSequence,
    withDelay,
    withTiming,
    interpolate,
    Extrapolate,
} from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

type SuccessCheckmarkProps = {
    size?: number;
    color?: string;
    delay?: number;
    style?: ViewStyle;
    onAnimationComplete?: () => void;
};

const AnimatedIcon = Animated.createAnimatedComponent(View);

/**
 * Animated success checkmark with CRED-style pop effect
 * - Scale from 0 with overshoot
 * - Circular background fills in
 * - Checkmark appears with delay
 */
export default function SuccessCheckmark({
    size = 80,
    color,
    delay = 0,
    style,
    onAnimationComplete,
}: SuccessCheckmarkProps) {
    const { colors } = useTheme();
    const checkColor = color || colors.primary;

    const circleScale = useSharedValue(0);
    const checkScale = useSharedValue(0);
    const checkRotation = useSharedValue(-45);

    useEffect(() => {
        // Circle expands first
        circleScale.value = withDelay(
            delay,
            withSpring(1, { damping: 12, stiffness: 200 })
        );

        // Checkmark appears with bounce
        checkScale.value = withDelay(
            delay + 200,
            withSequence(
                withSpring(1.2, { damping: 8, stiffness: 300 }),
                withSpring(1, { damping: 15, stiffness: 200 })
            )
        );

        // Subtle rotation correction
        checkRotation.value = withDelay(
            delay + 200,
            withSpring(0, { damping: 15, stiffness: 150 })
        );

        // Callback after animation
        if (onAnimationComplete) {
            setTimeout(onAnimationComplete, delay + 800);
        }
    }, []);

    const circleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: circleScale.value }],
        opacity: interpolate(circleScale.value, [0, 0.5, 1], [0, 0.5, 0.15]),
    }));

    const checkStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: checkScale.value },
            { rotate: `${checkRotation.value}deg` },
        ],
        opacity: interpolate(checkScale.value, [0, 0.5, 1], [0, 1, 1]),
    }));

    return (
        <View
            style={[
                {
                    width: size,
                    height: size,
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                style,
            ]}
        >
            {/* Background circle */}
            <Animated.View
                style={[
                    {
                        position: 'absolute',
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: checkColor,
                    },
                    circleStyle,
                ]}
            />

            {/* Checkmark icon */}
            <Animated.View style={checkStyle}>
                <MaterialIcons name="check" size={size * 0.5} color={checkColor} />
            </Animated.View>
        </View>
    );
}

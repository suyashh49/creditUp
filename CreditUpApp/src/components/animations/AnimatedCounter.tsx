import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    Easing,
    runOnJS,
} from 'react-native-reanimated';

type AnimatedCounterProps = {
    value: number;
    prefix?: string;
    suffix?: string;
    duration?: number;
    delay?: number;
    textStyle?: TextStyle;
    formatValue?: (val: number) => string;
};

/**
 * Animated counter with scrolling digit effect
 * Counts from 0 to target value with smooth transition
 */
export default function AnimatedCounter({
    value,
    prefix = '₹',
    suffix = '',
    duration = 2500,
    delay = 0,
    textStyle,
    formatValue,
}: AnimatedCounterProps) {
    const animatedValue = useSharedValue(0);
    const [displayValue, setDisplayValue] = useState(0);

    const updateDisplay = (val: number) => {
        setDisplayValue(Math.round(val));
    };

    useEffect(() => {
        animatedValue.value = withDelay(
            delay,
            withTiming(value, {
                duration,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            })
        );

        // Update display value during animation
        const interval = setInterval(() => {
            // Read current animated value and update display
        }, 16);

        // Simulate counter animation with setState
        const startTime = Date.now() + delay;
        const updateCounter = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < 0) {
                requestAnimationFrame(updateCounter);
                return;
            }
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(easedProgress * value);
            setDisplayValue(currentValue);

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };

        requestAnimationFrame(updateCounter);

        return () => clearInterval(interval);
    }, [value, delay, duration]);

    const formattedValue = formatValue
        ? formatValue(displayValue)
        : displayValue.toLocaleString('en-IN');

    return (
        <Text style={textStyle}>
            {prefix}{formattedValue}{suffix}
        </Text>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
});

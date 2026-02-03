import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSpring,
    Easing,
} from 'react-native-reanimated';

type AnimatedProgressBarProps = {
    progress: number; // 0-100
    color?: string;
    backgroundColor?: string;
    height?: number;
    delay?: number;
    duration?: number;
    style?: ViewStyle;
};

/**
 * Animated progress bar that slides to its value
 */
export default function AnimatedProgressBar({
    progress,
    color = '#46ec13',
    backgroundColor = 'rgba(255,255,255,0.05)',
    height = 8,
    delay = 0,
    duration = 1500,
    style,
}: AnimatedProgressBarProps) {
    const animatedWidth = useSharedValue(0);

    useEffect(() => {
        animatedWidth.value = withDelay(
            delay,
            withTiming(Math.min(progress, 100), {
                duration,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            })
        );
    }, [progress, delay]);

    const progressStyle = useAnimatedStyle(() => ({
        width: `${animatedWidth.value}%`,
    }));

    return (
        <View style={[styles.container, { backgroundColor, height }, style]}>
            <Animated.View
                style={[
                    styles.progress,
                    { backgroundColor: color, height },
                    progressStyle,
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderRadius: 999,
        overflow: 'hidden',
    },
    progress: {
        borderRadius: 999,
    },
});

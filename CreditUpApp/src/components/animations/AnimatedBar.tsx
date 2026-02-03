import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    Easing,
} from 'react-native-reanimated';

type AnimatedBarProps = {
    height: number; // 0-100 percentage
    index: number;
    color?: string;
    borderColor?: string;
    delay?: number;
};

/**
 * Animated bar for chart - grows from bottom with staggered delay
 */
export default function AnimatedBar({
    height,
    index,
    color = 'rgba(70, 236, 19, 0.2)',
    borderColor = '#46ec13',
    delay = 100,
}: AnimatedBarProps) {
    const animatedHeight = useSharedValue(0);

    useEffect(() => {
        animatedHeight.value = withDelay(
            index * delay + 200,
            withTiming(height, {
                duration: 1200,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            })
        );
    }, [height, index]);

    const animatedStyle = useAnimatedStyle(() => ({
        height: `${animatedHeight.value}%`,
    }));

    return (
        <View style={styles.barContainer}>
            <Animated.View
                style={[
                    styles.bar,
                    { backgroundColor: color, borderTopColor: borderColor },
                    animatedStyle,
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    barContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    bar: {
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
        borderTopWidth: 2,
        minHeight: 4,
    },
});

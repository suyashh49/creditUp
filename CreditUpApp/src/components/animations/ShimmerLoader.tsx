import React, { useEffect } from 'react';
import { View, ViewStyle, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    interpolate,
    Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

type ShimmerLoaderProps = {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
};

/**
 * Shimmer loading effect for skeleton screens
 * Creates a premium loading experience like CRED
 */
export default function ShimmerLoader({
    width = '100%',
    height = 20,
    borderRadius = 8,
    style,
}: ShimmerLoaderProps) {
    const { isDark } = useTheme();
    const shimmerPosition = useSharedValue(-1);

    useEffect(() => {
        shimmerPosition.value = withRepeat(
            withTiming(1, {
                duration: 1500,
                easing: Easing.linear,
            }),
            -1,
            false
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        const translateX = interpolate(
            shimmerPosition.value,
            [-1, 1],
            [-screenWidth, screenWidth]
        );

        return {
            transform: [{ translateX }],
        };
    });

    const baseColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
    const shimmerColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

    return (
        <View
            style={[
                {
                    width: width as any,
                    height,
                    borderRadius,
                    backgroundColor: baseColor,
                    overflow: 'hidden',
                },
                style,
            ]}
        >
            <Animated.View style={[styles.shimmer, animatedStyle]}>
                <LinearGradient
                    colors={['transparent', shimmerColor, 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradient}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    shimmer: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: screenWidth,
    },
    gradient: {
        flex: 1,
    },
});

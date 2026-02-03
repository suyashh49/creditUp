import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    interpolate,
    Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

type PulseIndicatorProps = {
    size?: number;
    color?: string;
    pulseScale?: number;
    style?: ViewStyle;
};

/**
 * Pulsing indicator for attention-grabbing UI elements
 * Used for notifications, badges, and "new" indicators
 */
export default function PulseIndicator({
    size = 12,
    color,
    pulseScale = 2,
    style,
}: PulseIndicatorProps) {
    const { colors } = useTheme();
    const indicatorColor = color || colors.primary;

    const pulseOpacity = useSharedValue(0.6);
    const pulseScaleValue = useSharedValue(1);

    useEffect(() => {
        pulseOpacity.value = withRepeat(
            withSequence(
                withTiming(0, { duration: 1000, easing: Easing.out(Easing.ease) }),
                withTiming(0.6, { duration: 0 })
            ),
            -1,
            false
        );

        pulseScaleValue.value = withRepeat(
            withSequence(
                withTiming(pulseScale, { duration: 1000, easing: Easing.out(Easing.ease) }),
                withTiming(1, { duration: 0 })
            ),
            -1,
            false
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: pulseOpacity.value,
        transform: [{ scale: pulseScaleValue.value }],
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
            {/* Pulse ring */}
            <Animated.View
                style={[
                    {
                        position: 'absolute',
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: indicatorColor,
                    },
                    pulseStyle,
                ]}
            />

            {/* Solid dot */}
            <View
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: indicatorColor,
                }}
            />
        </View>
    );
}

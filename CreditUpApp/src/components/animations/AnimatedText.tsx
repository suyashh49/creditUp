import React, { useEffect } from 'react';
import { Text, TextStyle, TextProps } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withDelay,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

type AnimationType = 'fadeIn' | 'slideUp' | 'slideDown' | 'scaleIn' | 'typewriter';

type AnimatedTextProps = TextProps & {
    children: string;
    animation?: AnimationType;
    delay?: number;
    duration?: number;
    style?: TextStyle;
};

const AnimatedTextComponent = Animated.createAnimatedComponent(Text);

/**
 * Animated text component with various entrance animations
 * Perfect for hero text, headings, and staggered content
 */
export default function AnimatedText({
    children,
    animation = 'fadeIn',
    delay = 0,
    duration = 500,
    style,
    ...props
}: AnimatedTextProps) {
    const { colors } = useTheme();

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(animation === 'slideUp' ? 20 : animation === 'slideDown' ? -20 : 0);
    const scale = useSharedValue(animation === 'scaleIn' ? 0.8 : 1);

    useEffect(() => {
        opacity.value = withDelay(
            delay,
            withTiming(1, { duration, easing: Easing.out(Easing.ease) })
        );

        if (animation === 'slideUp' || animation === 'slideDown') {
            translateY.value = withDelay(
                delay,
                withSpring(0, { damping: 20, stiffness: 200 })
            );
        }

        if (animation === 'scaleIn') {
            scale.value = withDelay(
                delay,
                withSpring(1, { damping: 15, stiffness: 200 })
            );
        }
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    return (
        <AnimatedTextComponent
            style={[{ color: colors.textPrimary }, animatedStyle, style]}
            {...props}
        >
            {children}
        </AnimatedTextComponent>
    );
}

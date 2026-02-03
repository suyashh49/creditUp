import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
    withDelay,
    withSpring,
    Easing,
    interpolate,
    useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type AnimatedScoreRingProps = {
    score: number;
    maxScore?: number;
    size?: number;
    strokeWidth?: number;
    delay?: number;
    label?: string;
    showLabel?: boolean;
};

/**
 * Animated credit score ring with CRED-style fill animation
 * - Circular progress that animates from 0 to current score
 * - Gradient stroke color
 * - Score number counting animation
 */
export default function AnimatedScoreRing({
    score,
    maxScore = 900,
    size = 180,
    strokeWidth = 12,
    delay = 0,
    label = 'Credit Score',
    showLabel = true,
}: AnimatedScoreRingProps) {
    const { colors, isDark } = useTheme();

    const progress = useSharedValue(0);
    const displayScore = useSharedValue(0);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.9);

    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Calculate the actual percentage
    const percentage = Math.min(score / maxScore, 1);

    useEffect(() => {
        // Fade in and scale
        opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
        scale.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 100 }));

        // Animate the progress ring
        progress.value = withDelay(
            delay + 200,
            withTiming(percentage, {
                duration: 1500,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1)
            })
        );

        // Animate the score number
        displayScore.value = withDelay(
            delay + 200,
            withTiming(score, {
                duration: 1500,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1)
            })
        );
    }, [score]);

    const animatedCircleProps = useAnimatedProps(() => {
        const strokeDashoffset = circumference * (1 - progress.value);
        return {
            strokeDashoffset,
        };
    });

    const containerStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    const scoreTextStyle = useAnimatedStyle(() => ({
        opacity: interpolate(progress.value, [0, 0.3, 1], [0, 1, 1]),
    }));

    // Get score color based on value
    const getScoreColor = () => {
        if (score >= 750) return '#22c55e'; // Green - Excellent
        if (score >= 650) return colors.primary; // Primary - Good
        if (score >= 550) return '#f59e0b'; // Amber - Fair
        return '#ef4444'; // Red - Poor
    };

    const scoreColor = getScoreColor();

    // Get score label
    const getScoreLabel = () => {
        if (score >= 750) return 'Excellent';
        if (score >= 650) return 'Good';
        if (score >= 550) return 'Fair';
        return 'Needs Work';
    };

    return (
        <Animated.View style={[styles.container, containerStyle]}>
            <Svg width={size} height={size}>
                <Defs>
                    <SvgGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor={scoreColor} />
                        <Stop offset="100%" stopColor={colors.primary} />
                    </SvgGradient>
                </Defs>

                {/* Background circle */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                />

                {/* Animated progress circle */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke="url(#scoreGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    fill="transparent"
                    strokeDasharray={circumference}
                    animatedProps={animatedCircleProps}
                    rotation="-90"
                    origin={`${center}, ${center}`}
                />
            </Svg>

            {/* Center content */}
            <View style={styles.centerContent}>
                <Animated.Text
                    style={[
                        styles.scoreText,
                        { color: scoreColor },
                        scoreTextStyle,
                    ]}
                >
                    {Math.round(score)}
                </Animated.Text>

                {showLabel && (
                    <Text style={[styles.labelText, { color: colors.textSecondary }]}>
                        {getScoreLabel()}
                    </Text>
                )}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerContent: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scoreText: {
        fontSize: 42,
        fontWeight: '800',
    },
    labelText: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
});

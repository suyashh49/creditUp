import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withDelay,
    Easing,
    interpolate,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

type CreditCardLoaderProps = {
    message?: string;
    primaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
};

/**
 * Credit card themed loader with stacked cards animation
 * Cards shuffle and pulse while loading
 */
export default function CreditCardLoader({
    message = 'Analyzing your profile...',
    primaryColor = '#46ec13',
    backgroundColor = '#0a0f0a',
    textColor = '#ffffff',
}: CreditCardLoaderProps) {
    // Animation values for 3 stacked cards
    const card1Rotate = useSharedValue(0);
    const card2Rotate = useSharedValue(0);
    const card3Rotate = useSharedValue(0);
    const cardScale = useSharedValue(1);
    const shimmer = useSharedValue(0);

    useEffect(() => {
        // Card rotation animations - staggered
        card1Rotate.value = withRepeat(
            withSequence(
                withTiming(-8, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                withTiming(8, { duration: 1200, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                withTiming(0, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
            ),
            -1,
            false
        );

        card2Rotate.value = withDelay(
            200,
            withRepeat(
                withSequence(
                    withTiming(6, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                    withTiming(-6, { duration: 1200, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                    withTiming(0, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
                ),
                -1,
                false
            )
        );

        card3Rotate.value = withDelay(
            400,
            withRepeat(
                withSequence(
                    withTiming(-4, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                    withTiming(4, { duration: 1200, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                    withTiming(0, { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
                ),
                -1,
                false
            )
        );

        // Pulse scale
        cardScale.value = withRepeat(
            withSequence(
                withTiming(1.05, { duration: 1000, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
                withTiming(1, { duration: 1000, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
            ),
            -1,
            true
        );

        // Shimmer effect
        shimmer.value = withRepeat(
            withTiming(1, { duration: 2000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const card1Style = useAnimatedStyle(() => ({
        transform: [
            { rotate: `${card1Rotate.value}deg` },
            { scale: cardScale.value },
            { translateY: -10 },
            { translateX: -15 },
        ],
    }));

    const card2Style = useAnimatedStyle(() => ({
        transform: [
            { rotate: `${card2Rotate.value}deg` },
            { scale: cardScale.value },
        ],
    }));

    const card3Style = useAnimatedStyle(() => ({
        transform: [
            { rotate: `${card3Rotate.value}deg` },
            { scale: cardScale.value },
            { translateY: 10 },
            { translateX: 15 },
        ],
    }));

    const shimmerStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: interpolate(shimmer.value, [0, 1], [-150, 150]) }],
    }));

    const CreditCard = ({ style, gradient, zIndex }: { style: any; gradient: readonly [string, string]; zIndex: number }) => (
        <Animated.View style={[styles.card, style, { zIndex }]}>
            <LinearGradient colors={gradient} style={styles.cardGradient}>
                {/* Shimmer overlay */}
                <Animated.View style={[styles.shimmer, shimmerStyle]}>
                    <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.15)', 'transparent']}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={{ flex: 1 }}
                    />
                </Animated.View>

                {/* Card chip */}
                <View style={styles.chip}>
                    <View style={[styles.chipLine, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                    <View style={[styles.chipLine, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
                </View>

                {/* Card icon */}
                <View style={styles.cardIcon}>
                    <MaterialIcons name="credit-card" size={24} color={primaryColor} />
                </View>

                {/* Card number dots */}
                <View style={styles.cardNumber}>
                    <Text style={styles.cardDots}>•••• •••• •••• ••••</Text>
                </View>
            </LinearGradient>
        </Animated.View>
    );

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <View style={styles.cardsContainer}>
                <CreditCard
                    style={card1Style}
                    gradient={['#1a1a2e', '#16213e']}
                    zIndex={1}
                />
                <CreditCard
                    style={card2Style}
                    gradient={['#374151', '#1f2937']}
                    zIndex={2}
                />
                <CreditCard
                    style={card3Style}
                    gradient={['#253022', '#1a2318']}
                    zIndex={3}
                />
            </View>

            {/* Loading dots */}
            <View style={styles.dotsContainer}>
                {[0, 1, 2].map((i) => (
                    <LoadingDot key={i} delay={i * 200} color={primaryColor} />
                ))}
            </View>

            <Text style={[styles.message, { color: textColor }]}>{message}</Text>
        </View>
    );
}

// Animated loading dot
function LoadingDot({ delay, color }: { delay: number; color: string }) {
    const opacity = useSharedValue(0.3);
    const scale = useSharedValue(1);

    useEffect(() => {
        opacity.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(1, { duration: 500 }),
                    withTiming(0.3, { duration: 500 })
                ),
                -1,
                true
            )
        );
        scale.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(1.3, { duration: 500 }),
                    withTiming(1, { duration: 500 })
                ),
                -1,
                true
            )
        );
    }, []);

    const dotStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle]} />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardsContainer: {
        width: 180,
        height: 120,
        position: 'relative',
        marginBottom: 40,
    },
    card: {
        position: 'absolute',
        width: 160,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 10,
        left: 10,
        top: 10,
    },
    cardGradient: {
        flex: 1,
        padding: 12,
    },
    shimmer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 100,
    },
    chip: {
        width: 30,
        height: 22,
        backgroundColor: 'rgba(255,215,0,0.3)',
        borderRadius: 4,
        justifyContent: 'center',
        paddingHorizontal: 3,
        gap: 2,
    },
    chipLine: {
        height: 3,
        borderRadius: 1,
    },
    cardIcon: {
        position: 'absolute',
        top: 12,
        right: 12,
    },
    cardNumber: {
        position: 'absolute',
        bottom: 12,
        left: 12,
    },
    cardDots: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 10,
        letterSpacing: 2,
    },
    dotsContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    message: {
        fontSize: 16,
        fontWeight: '500',
    },
});

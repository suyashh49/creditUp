import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import LottieView from 'lottie-react-native';

type LottieAnimationProps = {
    source: any; // Lottie JSON source
    autoPlay?: boolean;
    loop?: boolean;
    speed?: number;
    style?: ViewStyle;
    onAnimationFinish?: () => void;
};

/**
 * Reusable Lottie animation wrapper component
 * Provides consistent API for all Lottie animations in the app
 */
export default function LottieAnimation({
    source,
    autoPlay = true,
    loop = true,
    speed = 1,
    style,
    onAnimationFinish,
}: LottieAnimationProps) {
    const animationRef = useRef<LottieView>(null);

    useEffect(() => {
        if (autoPlay) {
            animationRef.current?.play();
        }
    }, [autoPlay]);

    return (
        <LottieView
            ref={animationRef}
            source={source}
            autoPlay={autoPlay}
            loop={loop}
            speed={speed}
            style={[styles.animation, style]}
            onAnimationFinish={onAnimationFinish}
        />
    );
}

const styles = StyleSheet.create({
    animation: {
        width: '100%',
        height: '100%',
    },
});

import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Animated, {

    useSharedValue,

    useAnimatedStyle,

    withTiming,

    withRepeat,

    withSequence,

    Easing,

} from 'react-native-reanimated';

interface HeaderProps {
    isRefreshing?: boolean;
}



export default function Header({ isRefreshing = false }: HeaderProps) {
    const { colors } = useTheme();

    // Animation shared values

    const textOpacity = useSharedValue(1);

    const textWidth = useSharedValue(1); // scale factor for width

    const textMargin = useSharedValue(12); // gap between logo and text
    const iconRotation = useSharedValue(0);

    const iconScale = useSharedValue(1);

    useEffect(() => {

        if (isRefreshing) {

            // Fade out text and collapse its space

            textOpacity.value = withTiming(0, { duration: 300 });

            textWidth.value = withTiming(0, { duration: 400, easing: Easing.bezierFn(0.4, 0, 0.2, 1) });

            textMargin.value = withTiming(0, { duration: 400 });

            // Icon wiggle: rotate ±15° continuously

            iconRotation.value = withRepeat(

                withSequence(
                    withTiming(15, { duration: 300, easing: Easing.bezierFn(0.4, 0, 0.6, 1) }),

                    withTiming(-15, { duration: 300, easing: Easing.bezierFn(0.4, 0, 0.6, 1) }),

                    withTiming(0, { duration: 300, easing: Easing.bezierFn(0.4, 0, 0.6, 1) }),

                ),

                -1, // infinite

                false,

            );


            // Icon pulse: 1 → 1.2 → 1 continuously
            iconScale.value = withRepeat(

                withSequence(

                    withTiming(1.2, { duration: 450, easing: Easing.bezierFn(0.4, 0, 0.6, 1) }),

                    withTiming(1, { duration: 450, easing: Easing.bezierFn(0.4, 0, 0.6, 1) }),

                ),

                -1,

                true,

            );

        } else {

            // Restore everything

            textOpacity.value = withTiming(1, { duration: 300 });

            textWidth.value = withTiming(1, { duration: 400, easing: Easing.bezierFn(0.4, 0, 0.2, 1) });

            textMargin.value = withTiming(12, { duration: 400 });

            // Stop icon animations
            iconRotation.value = withTiming(0, { duration: 300 });

            iconScale.value = withTiming(1, { duration: 300 });

        }

    }, [isRefreshing]);


    const textAnimatedStyle = useAnimatedStyle(() => ({

        opacity: textOpacity.value,
        maxWidth: textWidth.value * 200, // max text width

        overflow: 'hidden' as const,

        marginLeft: textMargin.value,

    }));


    const iconAnimatedStyle = useAnimatedStyle(() => ({

        transform: [

            { rotate: `${iconRotation.value}deg` },

            { scale: iconScale.value },

        ],

    }));

    return (
        <View className="flex flex-row items-center px-7 pt-6 pb-4 justify-center z-10">
            <View className="flex flex-row items-center">
                <Animated.View
                    className="w-8 h-8 rounded-full bg-primary flex items-center justify-center"
                    style={iconAnimatedStyle}
                >
                    <MaterialIcons name="trending-up" size={20} color={colors.primaryDark} />
                </Animated.View>
                <Animated.View style={textAnimatedStyle}>
                    <Text style={{ color: colors.textPrimary }} className="font-bold text-2xl" numberOfLines={1}>CreditUp</Text>
                </Animated.View>
            </View>
        </View>
    );
}


import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withSequence,
    interpolate,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

type AnimatedButtonProps = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'small' | 'medium' | 'large';
    icon?: keyof typeof MaterialIcons.glyphMap;
    iconPosition?: 'left' | 'right';
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
};

/**
 * Animated button with CRED-style micro-interactions
 * - Scale down on press (0.95)
 * - Spring bounce on release
 * - Loading state with spinner
 */
export default function AnimatedButton({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    icon,
    iconPosition = 'right',
    loading = false,
    disabled = false,
    fullWidth = false,
    style,
    textStyle,
}: AnimatedButtonProps) {
    const { colors, isDark } = useTheme();
    const scale = useSharedValue(1);
    const pressed = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
            opacity: interpolate(pressed.value, [0, 1], [1, 0.9]),
        };
    });

    const handlePressIn = () => {
        scale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
        pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSequence(
            withSpring(1.02, { damping: 15, stiffness: 400 }),
            withSpring(1, { damping: 15, stiffness: 400 })
        );
        pressed.value = withSpring(0, { damping: 15, stiffness: 400 });
    };

    // Size configurations
    const sizeConfig = {
        small: { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14, iconSize: 16 },
        medium: { paddingVertical: 14, paddingHorizontal: 24, fontSize: 16, iconSize: 20 },
        large: { paddingVertical: 18, paddingHorizontal: 32, fontSize: 18, iconSize: 24 },
    };

    // Variant styles
    const getVariantStyles = () => {
        switch (variant) {
            case 'primary':
                return {
                    backgroundColor: colors.primary,
                    borderWidth: 0,
                    textColor: colors.primaryDark,
                };
            case 'secondary':
                return {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    borderWidth: 0,
                    textColor: colors.textPrimary,
                };
            case 'outline':
                return {
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderColor: colors.primary,
                    textColor: colors.primary,
                };
            case 'ghost':
                return {
                    backgroundColor: 'transparent',
                    borderWidth: 0,
                    textColor: colors.primary,
                };
            default:
                return {
                    backgroundColor: colors.primary,
                    borderWidth: 0,
                    textColor: colors.primaryDark,
                };
        }
    };

    const variantStyles = getVariantStyles();
    const config = sizeConfig[size];

    return (
        <AnimatedTouchable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled || loading}
            activeOpacity={1}
            style={[
                animatedStyle,
                {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: config.paddingVertical,
                    paddingHorizontal: config.paddingHorizontal,
                    borderRadius: 12,
                    backgroundColor: variantStyles.backgroundColor,
                    borderWidth: variantStyles.borderWidth,
                    borderColor: variantStyles.borderColor,
                    opacity: disabled ? 0.5 : 1,
                    width: fullWidth ? '100%' : undefined,
                    gap: 8,
                },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator size="small" color={variantStyles.textColor} />
            ) : (
                <>
                    {icon && iconPosition === 'left' && (
                        <MaterialIcons name={icon} size={config.iconSize} color={variantStyles.textColor} />
                    )}
                    <Text
                        style={[
                            {
                                color: variantStyles.textColor,
                                fontSize: config.fontSize,
                                fontWeight: '700',
                            },
                            textStyle,
                        ]}
                    >
                        {title}
                    </Text>
                    {icon && iconPosition === 'right' && (
                        <MaterialIcons name={icon} size={config.iconSize} color={variantStyles.textColor} />
                    )}
                </>
            )}
        </AnimatedTouchable>
    );
}

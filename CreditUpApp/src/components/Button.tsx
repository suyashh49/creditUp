import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const getButtonStyles = (): string => {
    let baseStyles = 'rounded-full flex-row items-center justify-center';

    // Size
    if (size === 'sm') baseStyles += ' h-10 px-4';
    else if (size === 'md') baseStyles += ' h-12 px-6';
    else baseStyles += ' h-14 px-8';

    // Variant
    if (variant === 'primary') {
      baseStyles += ' bg-primary';
    } else if (variant === 'secondary') {
      baseStyles += ' bg-surface-dark border border-primary/30';
    } else {
      baseStyles += ' border-2 border-primary bg-transparent';
    }

    if (fullWidth) baseStyles += ' w-full';
    if (disabled || loading) baseStyles += ' opacity-50';

    return baseStyles;
  };

  const getTextStyles = (): string => {
    let baseStyles = 'font-bold';

    // Size
    if (size === 'sm') baseStyles += ' text-sm';
    else if (size === 'md') baseStyles += ' text-base';
    else baseStyles += ' text-lg';

    // Variant
    if (variant === 'primary') {
      baseStyles += ' text-[#131811]';
    } else {
      baseStyles += ' text-primary';
    }

    return baseStyles;
  };

  return (
    <TouchableOpacity
      className={getButtonStyles()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.9}
      style={style}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#131811' : '#46ec13'}
          size="small"
        />
      ) : (
        <View className="flex-row items-center gap-2">
          <Text className={getTextStyles()} style={textStyle}>
            {title}
          </Text>
          {icon && (
            <MaterialIcons
              name={icon}
              size={size === 'sm' ? 16 : size === 'md' ? 18 : 20}
              color={variant === 'primary' ? '#131811' : '#46ec13'}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}


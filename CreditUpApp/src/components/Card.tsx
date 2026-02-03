import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  onPress?: () => void;
  style?: ViewStyle;
}

export default function Card({
  children,
  title,
  subtitle,
  icon,
  onPress,
  style,
}: CardProps) {
  const CardWrapper = onPress ? TouchableOpacity : View;
  const { colors } = useTheme();

  return (
    <CardWrapper
      className="rounded-2xl p-5"
      style={[
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.borderLight
        },
        style
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {(title || subtitle || icon) && (
        <View className="flex-row items-center mb-4">
          {icon && (
            <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
              <MaterialIcons name={icon} size={20} color={colors.primary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            {title && (
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
                {title}
              </Text>
            )}
            {subtitle && (
              <Text style={{ color: colors.textSecondary }} className="text-sm mt-1">
                {subtitle}
              </Text>
            )}
          </View>
        </View>
      )}
      {children}
    </CardWrapper>
  );
}



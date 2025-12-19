import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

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

  return (
    <CardWrapper
      className="bg-surface-dark border border-white/10 rounded-2xl p-5"
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={style}
    >
      {(title || subtitle || icon) && (
        <View className="flex-row items-center mb-4">
          {icon && (
            <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
              <MaterialIcons name={icon} size={20} color="#46ec13" />
            </View>
          )}
          <View style={{ flex: 1 }}>
            {title && (
              <Text className="text-white text-lg font-bold">
                {title}
              </Text>
            )}
            {subtitle && (
              <Text className="text-text-secondary text-sm mt-1">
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


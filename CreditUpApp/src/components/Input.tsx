
import React from 'react';
import {
  View,
  TextInput,
  Text,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  containerStyle?: ViewStyle;
}

export default function Input({
  label,
  error,
  icon,
  containerStyle,
  ...props
}: InputProps) {
  const { colors } = useTheme();

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={{ color: colors.textPrimary }}
          className="text-sm font-semibold mb-2"
        >
          {label}
        </Text>
      )}
      <View
        className="flex-row items-center rounded-xl px-4"
        style={{
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: error ? colors.error : colors.border,
        }}
      >
        {icon && (
          <MaterialIcons
            name={icon}
            size={20}
            color={colors.textSecondary}
            style={{ marginRight: 12 }}
          />
        )}
        <TextInput
          className="text-base py-4"
          style={{ flex: 1, color: colors.textPrimary }}
          placeholderTextColor={colors.textSecondary}
          {...props}
        />
      </View>
      {error && (
        <Text style={{ color: colors.error }} className="text-xs mt-1 ml-1">
          {error}
        </Text>
      )}
    </View>
  );
}



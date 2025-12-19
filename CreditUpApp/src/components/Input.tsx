
import React from 'react';
import {
  View,
  TextInput,
  Text,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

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
  return (
    <View style={containerStyle}>
      {label && (
        <Text className="text-white text-sm font-semibold mb-2">
          {label}
        </Text>
      )}
      <View
        className={`flex-row items-center bg-surface-dark border rounded-xl px-4 ${
          error ? 'border-red-500' : 'border-white/10'
        }`}
      >
        {icon && (
          <MaterialIcons
            name={icon}
            size={20}
            color="#a3b99d"
            style={{ marginRight: 12 }}
          />
        )}
        <TextInput
          className="text-white text-base py-4"
          style={{ flex: 1 }}
          placeholderTextColor="#a3b99d"
          {...props}
        />
      </View>
      {error && (
        <Text className="text-red-500 text-xs mt-1 ml-1">
          {error}
        </Text>
      )}
    </View>
  );
}


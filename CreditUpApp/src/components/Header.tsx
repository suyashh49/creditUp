import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function Header() {
    const { colors } = useTheme();

    return (
        <View className="flex flex-row items-center px-7 pt-6 pb-4 justify-center z-10">
            <View className="flex flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <MaterialIcons name="trending-up" size={20} color={colors.primaryDark} />
                </View>
                <Text style={{ color: colors.textPrimary }} className="font-bold text-2xl">CreditUp</Text>
            </View>
        </View>
    );
}


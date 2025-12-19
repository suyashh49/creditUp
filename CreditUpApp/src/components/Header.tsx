import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function Header() {
    return (
        <View className="flex flex-row items-center px-7 pt-6 pb-4 justify-between z-10">
            <View className="flex flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <MaterialIcons name="trending-up" size={20} color="#131811" />
                </View>
                <Text className="text-white font-bold text-lg">CreditUp</Text>
            </View>
        </View>
    );
}

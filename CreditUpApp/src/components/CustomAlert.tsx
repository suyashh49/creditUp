import React from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

interface AlertButton {
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
}

interface CustomAlertProps {
    visible: boolean;
    title: string;
    message: string;
    buttons?: AlertButton[];
    onClose?: () => void;
    icon?: keyof typeof MaterialIcons.glyphMap;
    iconColor?: string;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
    visible,
    title,
    message,
    buttons = [{ text: 'OK', style: 'default' }],
    onClose,
    icon,
    iconColor = '#46ec13',
}) => {
    const { colors, isDark } = useTheme();

    const handleButtonPress = (button: AlertButton) => {
        if (button.onPress) {
            button.onPress();
        }
        if (onClose) {
            onClose();
        }
    };

    const styles = StyleSheet.create({
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.alertOverlay,
        },
        blurBackground: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)',
        },
        alertContainer: {
            width: width * 0.85,
            maxWidth: 340,
        },
        gradientWrapper: {
            borderRadius: 24,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
        },
        gradient: {
            padding: 24,
        },
        iconContainer: {
            alignItems: 'center',
            marginBottom: 16,
        },
        iconCircle: {
            width: 64,
            height: 64,
            borderRadius: 32,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: 'rgba(70, 236, 19, 0.3)',
        },
        title: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.textPrimary,
            textAlign: 'center',
            marginBottom: 12,
        },
        message: {
            fontSize: 15,
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 22,
            marginBottom: 24,
        },
        buttonContainer: {
            flexDirection: 'row',
            gap: 12,
        },
        button: {
            flex: 1,
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
        },
        buttonDefault: {
            backgroundColor: colors.primary,
        },
        buttonCancel: {
            backgroundColor: isDark ? '#2c3928' : '#f3f4f6',
            borderWidth: 1,
            borderColor: colors.border,
        },
        buttonDestructive: {
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            borderWidth: 1,
            borderColor: 'rgba(239, 68, 68, 0.3)',
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.textPrimary,
        },
        buttonTextDefault: {
            color: colors.primaryDark,
        },
        buttonTextDestructive: {
            color: colors.error,
        },
    });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                {/* Background blur effect */}
                <View style={styles.blurBackground} />

                <View style={styles.alertContainer}>
                    {/* Gradient Background */}
                    <View style={styles.gradientWrapper}>
                        <LinearGradient
                            colors={colors.alertBackground as unknown as [string, string]}
                            style={styles.gradient}
                        >
                            {/* Icon */}
                            {icon && (
                                <View style={styles.iconContainer}>
                                    <View style={[styles.iconCircle, { backgroundColor: `${iconColor}20` }]}>
                                        <MaterialIcons name={icon} size={32} color={iconColor} />
                                    </View>
                                </View>
                            )}

                            {/* Title */}
                            <Text style={styles.title}>{title}</Text>

                            {/* Message */}
                            <Text style={styles.message}>{message}</Text>

                            {/* Buttons */}
                            <View style={styles.buttonContainer}>
                                {buttons.map((button, index) => {
                                    const isDefault = button.style === 'default' || !button.style;
                                    const isDestructive = button.style === 'destructive';

                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            style={[
                                                styles.button,
                                                isDefault && styles.buttonDefault,
                                                isDestructive && styles.buttonDestructive,
                                                button.style === 'cancel' && styles.buttonCancel,
                                            ]}
                                            onPress={() => handleButtonPress(button)}
                                            activeOpacity={0.8}
                                        >
                                            <Text
                                                style={[
                                                    styles.buttonText,
                                                    isDefault && styles.buttonTextDefault,
                                                    isDestructive && styles.buttonTextDestructive,
                                                ]}
                                            >
                                                {button.text}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </LinearGradient>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default CustomAlert;


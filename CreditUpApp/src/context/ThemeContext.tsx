import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Theme color type definition
export interface ThemeColors {
    // Backgrounds
    background: string;
    surface: string;
    surfaceHighlight: string;

    // Text
    textPrimary: string;
    textSecondary: string;

    // Borders
    border: string;
    borderLight: string;

    // Primary (consistent across themes)
    primary: string;
    primaryDark: string;

    // Status colors
    success: string;
    warning: string;
    error: string;

    // Gradient backgrounds (for LinearGradient)
    gradientBackground: readonly [string, string];
    gradientSurface: readonly [string, string];
    gradientCard: readonly [string, string];

    // Tab bar
    tabBarBackground: string;
    tabBarBorder: string;
    tabBarInactive: string;

    // Alert/Modal
    alertBackground: readonly [string, string];
    alertOverlay: string;
}

// Theme color definitions
export const lightTheme: ThemeColors = {
    // Backgrounds
    background: '#f6f8f6',
    surface: '#ffffff',
    surfaceHighlight: '#f3f4f6',

    // Text
    textPrimary: '#171717',
    textSecondary: '#737373',

    // Borders
    border: '#e5e5e5',
    borderLight: 'rgba(0,0,0,0.1)',

    // Primary (consistent across themes)
    primary: '#72d853ff',
    primaryDark: '#131811',

    // Status colors
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444',

    // Gradient backgrounds (for LinearGradient)
    gradientBackground: ['#f6f8f6', '#f0f2f0'],
    gradientSurface: ['#ffffff', '#fafafa'],
    gradientCard: ['#ffffff', '#f9fafb'],

    // Tab bar
    tabBarBackground: '#ffffff',
    tabBarBorder: '#e5e5e5',
    tabBarInactive: '#737373',

    // Alert/Modal
    alertBackground: ['#ffffff', '#f9fafb'],
    alertOverlay: 'rgba(0, 0, 0, 0.5)',
};

export const darkTheme: ThemeColors = {
    // Backgrounds
    background: '#131811',
    surface: '#1c2419',
    surfaceHighlight: '#2a3528',

    // Text
    textPrimary: '#ffffff',
    textSecondary: '#a3b99d',

    // Borders
    border: 'rgba(255,255,255,0.1)',
    borderLight: 'rgba(255,255,255,0.05)',

    // Primary (consistent across themes)
    primary: '#46ec13',
    primaryDark: '#131811',

    // Status colors
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444',

    // Gradient backgrounds (for LinearGradient)
    gradientBackground: ['#131811', '#0f1210'],
    gradientSurface: ['#1c2419', '#181f15'],
    gradientCard: ['#2a3528', '#1a2318'],

    // Tab bar
    tabBarBackground: '#131811',
    tabBarBorder: 'rgba(255,255,255,0.1)',
    tabBarInactive: '#a3b99d',

    // Alert/Modal
    alertBackground: ['#161a15', '#151f13'],
    alertOverlay: 'rgba(0, 0, 0, 0.7)',
};

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
    isDark: boolean;
    colors: ThemeColors;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@app_theme_mode';

interface ThemeProviderProps {
    children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
    const [systemColorScheme, setSystemColorScheme] = useState<ColorSchemeName>(
        Appearance.getColorScheme()
    );

    // Determine if dark mode based on theme mode and system preference
    const isDark = themeMode === 'system'
        ? systemColorScheme === 'dark'
        : themeMode === 'dark';

    const colors = isDark ? darkTheme : lightTheme;

    // Load saved theme preference on mount
    useEffect(() => {
        const loadThemePreference = async () => {
            try {
                const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
                if (savedMode && (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system')) {
                    setThemeModeState(savedMode as ThemeMode);
                }
            } catch (error) {
                console.error('Error loading theme preference:', error);
            }
        };
        loadThemePreference();
    }, []);

    // Listen for system theme changes
    useEffect(() => {
        const subscription = Appearance.addChangeListener(({ colorScheme }) => {
            setSystemColorScheme(colorScheme);
        });

        return () => subscription.remove();
    }, []);

    // Save theme preference when it changes
    const setThemeMode = async (mode: ThemeMode) => {
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
            setThemeModeState(mode);
        } catch (error) {
            console.error('Error saving theme preference:', error);
        }
    };

    // Toggle between light and dark (not system)
    const toggleTheme = () => {
        const newMode = isDark ? 'light' : 'dark';
        setThemeMode(newMode);
    };

    return (
        <ThemeContext.Provider
            value={{
                isDark,
                colors,
                themeMode,
                setThemeMode,
                toggleTheme
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextType {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}

export default ThemeContext;

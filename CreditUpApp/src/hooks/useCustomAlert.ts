import { useState, useCallback } from 'react';

interface AlertButton {
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
}

interface ShowAlertOptions {
    title: string;
    message: string;
    buttons?: AlertButton[];
    icon?: string;
    iconColor?: string;
}

export const useCustomAlert = () => {
    const [alertConfig, setAlertConfig] = useState<ShowAlertOptions & { visible: boolean }>({
        visible: false,
        title: '',
        message: '',
        buttons: [],
    });

    const showAlert = useCallback((options: ShowAlertOptions) => {
        setAlertConfig({
            ...options,
            visible: true,
        });
    }, []);

    const hideAlert = useCallback(() => {
        setAlertConfig((prev) => ({ ...prev, visible: false }));
    }, []);

    return {
        alertConfig,
        showAlert,
        hideAlert,
    };
};

// Device Utilities - Physical device detection and camera availability
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * Check if running on a physical device vs simulator/emulator
 */
export const isPhysicalDevice = (): boolean => {
    return Device.isDevice;
};

/**
 * Check if camera is available and return status with message
 */
export interface CameraAvailability {
    available: boolean;
    message?: string;
}

export const getCameraAvailability = (): CameraAvailability => {
    if (!Device.isDevice) {
        const deviceType = Platform.OS === 'ios' ? 'iOS Simulator' : 'Android Emulator';
        return {
            available: false,
            message: `Camera requires a physical device. You're running on ${deviceType}.`,
        };
    }

    return {
        available: true,
    };
};

/**
 * Get a user-friendly device info string
 */
export const getDeviceInfo = (): string => {
    if (Device.isDevice) {
        return `${Device.brand || ''} ${Device.modelName || 'Device'}`.trim();
    }
    return Platform.OS === 'ios' ? 'iOS Simulator' : 'Android Emulator';
};

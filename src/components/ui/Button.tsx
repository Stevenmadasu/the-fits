// Button Component - Refactored for "Ralph Lauren" Aesthetic
import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    // New prop to enforce radius rule explicitly
    radius?: 'primary' | 'structural';
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    fullWidth = false,
    style,
    textStyle,
    radius = 'primary', // Default to 8px (Actionable)
}) => {
    const isDisabled = disabled || loading;

    const buttonStyles = [
        styles.base,
        styles[variant],
        styles[`size_${size}`],
        // Enforce radius rule: 8px for Primary Actions, 4px for Structural
        radius === 'primary' ? styles.radius_primary : styles.radius_structural,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
    ];

    const textStyles = [
        styles.text,
        styles[`text_${variant}`],
        styles[`textSize_${size}`],
        isDisabled && styles.textDisabled,
        textStyle,
    ];

    return (
        <TouchableOpacity
            style={buttonStyles}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8} // Firmer tap interaction
        >
            {loading ? (
                <ActivityIndicator
                    color={variant === 'primary' ? colors.text.inverse : colors.primary[500]}
                    size="small"
                />
            ) : (
                <Text style={textStyles}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 0,
        ...shadows.none, // No shadows allowed
    },

    // Radius Rules
    radius_primary: {
        borderRadius: borderRadius.lg, // 8px
    },
    radius_structural: {
        borderRadius: borderRadius.md, // 4px
    },

    // Variants
    primary: {
        backgroundColor: colors.primary[500], // Forest Green
    },
    secondary: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.neutral[400], // Subtle border
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    danger: {
        backgroundColor: colors.error.main,
    },

    // Sizes
    size_sm: {
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        minHeight: 32,
    },
    size_md: {
        paddingVertical: spacing.sm + 2, // 10px
        paddingHorizontal: spacing.md,
        minHeight: 44, // Touch target standard
    },
    size_lg: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        minHeight: 52,
    },

    fullWidth: {
        width: '100%',
    },

    disabled: {
        opacity: 0.6,
        backgroundColor: colors.neutral[300],
    },

    // Text styles
    text: {
        fontWeight: typography.fontWeight.medium, // Restrained weight
        letterSpacing: 0.3, // Slight tracking for elegance
    },
    text_primary: {
        color: colors.text.inverse, // Cream on Green
    },
    text_secondary: {
        color: colors.text.primary, // Dark on transparent
    },
    text_ghost: {
        color: colors.primary[500], // Green text
    },
    text_danger: {
        color: colors.text.inverse,
    },

    textSize_sm: {
        fontSize: typography.fontSize.xs,
    },
    textSize_md: {
        fontSize: typography.fontSize.sm,
    },
    textSize_lg: {
        fontSize: typography.fontSize.base,
    },

    textDisabled: {
        color: colors.text.secondary,
    },
});

export default Button;

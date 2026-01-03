// Card/Zone Component - "Architectural Sections"
import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    onPress?: () => void;
    variant?: 'default' | 'flat' | 'outlined';
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

/**
 * Card/Zone
 * Updated Design System:
 * - "Default" is now Flat with Linen background (Zone/Shelf).
 * - NO shadows allowed.
 * - Radius is 0 or 4px (Architectural).
 */
export const Card: React.FC<CardProps> = ({
    children,
    style,
    onPress,
    variant = 'default',
    padding = 'md',
}) => {
    const cardStyles = [
        styles.base,
        styles[variant],
        styles[`padding_${padding}`],
        style,
    ];

    if (onPress) {
        return (
            <TouchableOpacity style={cardStyles} onPress={onPress} activeOpacity={0.8}>
                {children}
            </TouchableOpacity>
        );
    }

    return <View style={cardStyles}>{children}</View>;
};

const styles = StyleSheet.create({
    base: {
        // Updated: zones are typically linen or white, no radius by default unless specified
        backgroundColor: colors.background.tertiary,
        borderRadius: borderRadius.md, // 4px
        overflow: 'hidden',
    },

    // Variants
    default: {
        backgroundColor: colors.background.primary, // White/Cream
        borderWidth: 0,
        ...shadows.none,
    },
    flat: {
        backgroundColor: colors.background.secondary, // Linen
        ...shadows.none,
    },
    outlined: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.neutral[200],
        ...shadows.none,
    },

    // Padding
    padding_none: {
        padding: 0,
    },
    padding_sm: {
        padding: spacing.sm,
    },
    padding_md: {
        padding: spacing.md,
    },
    padding_lg: {
        padding: spacing.lg,
    },
});

export default Card;

// Input Component - Architectural Style
import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInputProps,
} from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../theme';

interface InputProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    error?: string;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    isPassword?: boolean;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    isPassword = false,
    ...props
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const containerStyles = [
        styles.inputContainer,
        isFocused && styles.inputFocused,
        error && styles.inputError,
    ];

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={containerStyles}>
                {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
                <TextInput
                    style={[styles.input, leftIcon && styles.inputWithLeftIcon]}
                    placeholderTextColor={colors.text.tertiary} // Warm Grey
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    secureTextEntry={isPassword && !showPassword}
                    selectionColor={colors.primary[500]} // Forest Green cursor
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity
                        style={styles.rightIcon}
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Text style={styles.toggleText}>
                            {showPassword ? 'Hide' : 'Show'}
                        </Text>
                    </TouchableOpacity>
                )}
                {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
            </View>
            {error && <Text style={styles.error}>{error}</Text>}
            {hint && !error && <Text style={styles.hint}>{hint}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg,
    },
    label: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.medium,
        color: colors.text.secondary,
        marginBottom: spacing.xs,
        textTransform: 'uppercase', // Architectural label
        letterSpacing: 0.5,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary, // Linen
        borderRadius: borderRadius.md, // 4px (Architectural)
        borderWidth: 1,
        borderColor: 'transparent', // No border by default (clean look)
    },
    inputFocused: {
        borderColor: colors.primary[500], // Forest Green focus
        backgroundColor: colors.background.secondary,
    },
    inputError: {
        borderColor: colors.error.main,
    },
    input: {
        flex: 1,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
        fontSize: typography.fontSize.base,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.regular,
    },
    inputWithLeftIcon: {
        paddingLeft: spacing.xs,
    },
    leftIcon: {
        paddingLeft: spacing.md,
    },
    rightIcon: {
        paddingRight: spacing.md,
    },
    toggleText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.secondary,
        fontWeight: typography.fontWeight.medium,
    },
    error: {
        fontSize: typography.fontSize.xs,
        color: colors.error.main,
        marginTop: spacing.xs,
    },
    hint: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        marginTop: spacing.xs,
    },
});

export default Input;

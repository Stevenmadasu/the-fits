// Register Screen — Luxury
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input, Icon } from '../../components/ui';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { useAuthStore } from '../../state';
import { AuthStackParamList } from '../../navigation/types';
import { ChevronLeft } from 'lucide-react-native';

type RegisterNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC = () => {
    const navigation = useNavigation<RegisterNavigationProp>();
    const { register, isLoading, error, clearError } = useAuthStore();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [localError, setLocalError] = useState('');

    const handleRegister = async () => {
        // Validation
        if (!username || !email || !password || !confirmPassword) {
            setLocalError('Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            setLocalError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setLocalError('Password must be at least 6 characters');
            return;
        }

        setLocalError('');
        try {
            await register(email, password, username);
        } catch (err: any) {
            // Error is already set in store
        }
    };

    const handleInputChange = (setter: (value: string) => void) => (text: string) => {
        setter(text);
        clearError();
        setLocalError('');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header with Back */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Icon icon={ChevronLeft} size={24} color={colors.text.secondary} />
                        </TouchableOpacity>

                        <Image
                            source={require('../../../assets/logo.png')}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <Input
                            label="Username"
                            placeholder="Choose a username"
                            value={username}
                            onChangeText={handleInputChange(setUsername)}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <Input
                            label="Email"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={handleInputChange(setEmail)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <Input
                            label="Password"
                            placeholder="Create a password"
                            value={password}
                            onChangeText={handleInputChange(setPassword)}
                            isPassword
                            hint="At least 6 characters"
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChangeText={handleInputChange(setConfirmPassword)}
                            isPassword
                        />

                        {(error || localError) && (
                            <View style={styles.errorContainer}>
                                <Text style={styles.errorText}>{error || localError}</Text>
                            </View>
                        )}

                        <Button
                            title="Create Account"
                            onPress={handleRegister}
                            loading={isLoading}
                            fullWidth
                            size="lg"
                        />
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account?</Text>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Text style={styles.footerLink}> Sign In</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Terms */}
                    <Text style={styles.terms}>
                        By creating an account, you agree to our{' '}
                        <Text style={styles.termLink}>Terms of Service</Text> and{' '}
                        <Text style={styles.termLink}>Privacy Policy</Text>
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: spacing.lg,
    },
    header: {
        marginBottom: spacing.xl,
    },
    backButton: {
        marginBottom: spacing.lg,
        width: 40,
    },
    logo: {
        width: 140,
        height: 60,
        alignSelf: 'center',
    },
    form: {
        marginBottom: spacing.xl,
    },
    errorContainer: {
        backgroundColor: colors.error.light,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    errorText: {
        color: colors.error.dark,
        fontSize: typography.fontSize.sm,
        textAlign: 'center',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    footerText: {
        color: colors.text.secondary,
        fontSize: typography.fontSize.sm,
    },
    footerLink: {
        color: colors.primary[500],
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
    },
    terms: {
        textAlign: 'center',
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        lineHeight: 18,
    },
    termLink: {
        color: colors.primary[500],
    },
});

export default RegisterScreen;

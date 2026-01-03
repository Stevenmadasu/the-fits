// Profile Screen - "Member Club"
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../theme';
import { useAuthStore, useClosetStore, useOutfitStore, useLooksStore } from '../state';
import { Icon } from '../components/ui';
import { Bell, Shield, CircleHelp, Info, ChevronRight, Settings, User } from 'lucide-react-native';

const MENU_ITEMS = [
    { id: 'preferences', icon: Settings, title: 'Preferences', subtitle: 'Size & style settings' },
    { id: 'notifications', icon: Bell, title: 'Notifications', subtitle: 'Updates & alerts' },
    { id: 'privacy', icon: Shield, title: 'Privacy & Security', subtitle: 'Data controls' },
    { id: 'help', icon: CircleHelp, title: 'Support', subtitle: 'Get help' },
    { id: 'about', icon: Info, title: 'About', subtitle: 'v1.0.0' },
];

export const ProfileScreen: React.FC = () => {
    const { user, preferences, logout, isLoading } = useAuthStore();
    const { items } = useClosetStore();
    const { outfits } = useOutfitStore();
    const { looks } = useLooksStore();

    const handleLogout = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (error) {
                            console.error('Logout error:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleMenuPress = (itemId: string) => {
        Alert.alert('Coming Soon', 'This feature will be available soon!');
    };

    const getInitials = (name: string | null) => {
        if (!name) return 'M';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Header - Architectural Minimal */}
                <View style={styles.header}>
                    <View style={styles.avatarPlaceholder}>
                        <Icon icon={User} size={32} color={colors.primary[500]} strokeWidth={1.5} />
                    </View>
                    <Text style={styles.userName}>
                        {user?.displayName || 'MEMBER'}
                    </Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>

                    {/* Stats - Text Only Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{items.length}</Text>
                            <Text style={styles.statLabel}>ITEMS</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{outfits.length}</Text>
                            <Text style={styles.statLabel}>OUTFITS</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{looks.length}</Text>
                            <Text style={styles.statLabel}>LOOKS</Text>
                        </View>
                    </View>
                </View>

                {/* Style Tags - Subtle Chips */}
                {preferences && preferences.style_keywords && preferences.style_keywords.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>MY STYLE</Text>
                        <View style={styles.tagContainer}>
                            {preferences.style_keywords.map((keyword: string, index: number) => (
                                <View key={index} style={styles.tag}>
                                    <Text style={styles.tagText}>{keyword.toUpperCase()}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Menu Items - Clean List */}
                <View style={styles.menuContainer}>
                    {MENU_ITEMS.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[
                                styles.menuItem,
                                index < MENU_ITEMS.length - 1 && styles.menuItemBorder,
                            ]}
                            onPress={() => handleMenuPress(item.id)}
                        >
                            <View style={styles.iconContainer}>
                                <Icon icon={item.icon} size={20} color={colors.primary[500]} />
                            </View>
                            <View style={styles.menuContent}>
                                <Text style={styles.menuTitle}>{item.title}</Text>
                            </View>
                            <Icon icon={ChevronRight} size={20} color={colors.neutral[300]} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    disabled={isLoading}
                >
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>The Fit v1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary, // Warm Cream
    },
    scrollContent: {
        paddingTop: spacing.xl,
        paddingBottom: spacing['4xl'],
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing['3xl'],
        paddingHorizontal: spacing.xl,
    },
    avatarPlaceholder: {
        width: 64,
        height: 64,
        borderRadius: borderRadius.full,
        borderWidth: 1.5,
        borderColor: colors.primary[500],
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
        backgroundColor: colors.background.secondary,
    },
    userName: {
        fontSize: typography.fontSize['2xl'],
        fontFamily: typography.fontFamily.medium, // Serif feel
        color: colors.text.primary,
        letterSpacing: 0.5,
        marginBottom: spacing.xs,
    },
    userEmail: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        marginBottom: spacing.xl,
    },

    // Stats
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xl,
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
    },
    statLabel: {
        fontSize: 10,
        color: colors.text.tertiary,
        letterSpacing: 1.5,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 24,
        backgroundColor: colors.neutral[200],
    },

    // Style Section
    section: {
        paddingHorizontal: spacing.xl,
        marginBottom: spacing['2xl'],
    },
    sectionTitle: {
        fontSize: 11,
        color: colors.text.tertiary,
        letterSpacing: 2,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: spacing.sm,
    },
    tag: {
        borderWidth: 1,
        borderColor: colors.neutral[200],
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: 2, // Architectural square
    },
    tagText: {
        fontSize: 10,
        color: colors.text.secondary,
        letterSpacing: 1,
    },

    // Menu
    menuContainer: {
        borderTopWidth: 1,
        borderTopColor: colors.neutral[200],
        marginBottom: spacing.xl,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        backgroundColor: colors.background.primary,
    },
    menuItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    iconContainer: {
        marginRight: spacing.lg,
        opacity: 0.8,
    },
    menuContent: {
        flex: 1,
    },
    menuTitle: {
        fontSize: typography.fontSize.base,
        color: colors.text.primary,
        letterSpacing: 0.5,
    },

    // Footer
    logoutButton: {
        alignItems: 'center',
        paddingVertical: spacing.md,
        marginBottom: spacing.lg,
    },
    logoutText: {
        color: colors.text.tertiary,
        fontSize: typography.fontSize.sm,
        letterSpacing: 1,
        textDecorationLine: 'underline',
    },
    versionText: {
        textAlign: 'center',
        color: colors.neutral[300],
        fontSize: 10,
    },
});

export default ProfileScreen;

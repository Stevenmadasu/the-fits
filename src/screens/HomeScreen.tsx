// Home Screen - "The Foyer" (Architectural & Quiet)
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../theme';
import { useAuthStore, useClosetStore, useOutfitStore } from '../state';
import { getDailyOutfit, DailyOutfitResult } from '../services/apiClient';
import { Card, Button, LoadingSpinner, Icon } from '../components/ui';
import { Camera, Sparkles, ShoppingBag, Sun, Cloud, CloudRain, CloudSnow } from 'lucide-react-native';
import * as Location from 'expo-location';

export const HomeScreen: React.FC = () => {
    const navigation = useNavigation();
    const { user } = useAuthStore();
    const { items, loadItems } = useClosetStore();
    const { outfits, loadOutfits } = useOutfitStore();

    const [dailyOutfit, setDailyOutfit] = useState<DailyOutfitResult | null>(null);
    const [isDailyLoading, setIsDailyLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good morning.');
        else if (hour < 17) setGreeting('Good afternoon.');
        else setGreeting('Good evening.');
    }, []);

    useEffect(() => {
        if (user) {
            loadItems(user.uid);
            loadOutfits(user.uid);
            loadDailyOutfit();
        }
    }, [user]);

    const loadDailyOutfit = async () => {
        if (!user || items.length === 0) return;

        setIsDailyLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            let location = undefined;

            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                location = { lat: loc.coords.latitude, lon: loc.coords.longitude };
            }

            const result = await getDailyOutfit(user.uid, { location });
            setDailyOutfit(result);
        } catch (error) {
            console.error('Daily outfit error:', error);
        } finally {
            setIsDailyLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        if (user) {
            await Promise.all([
                loadItems(user.uid),
                loadOutfits(user.uid),
            ]);
            await loadDailyOutfit();
        }
        setRefreshing(false);
    };

    const getWeatherIcon = (description: string) => {
        const lower = description.toLowerCase();
        if (lower.includes('sunny') || lower.includes('clear')) return Sun;
        if (lower.includes('rain')) return CloudRain;
        if (lower.includes('snow')) return CloudSnow;
        return Cloud;
    };

    const getItemById = (itemId: string) => items.find(i => i.id === itemId);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Editorial Header */}
                <View style={styles.header}>
                    <Text style={styles.greeting}>{greeting}</Text>
                    {dailyOutfit?.weather && (
                        <View style={styles.weatherContainer}>
                            <Icon
                                icon={getWeatherIcon(dailyOutfit.weather.description)}
                                size={16}
                                color={colors.text.secondary}
                            />
                            <Text style={styles.weatherText}>
                                {dailyOutfit.weather.temp_f}° {dailyOutfit.weather.description}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Today's Outfit "Mannequin" Zone */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionLabel}>TODAY'S SELECTION</Text>
                    </View>

                    {isDailyLoading ? (
                        <View style={styles.loadingZone}>
                            <LoadingSpinner message="Consulting your wardrobe..." size="small" />
                        </View>
                    ) : dailyOutfit?.options && dailyOutfit.options.length > 0 ? (
                        <View style={styles.mannequinZone}>
                            {dailyOutfit.options.slice(0, 1).map((option, idx) => (
                                <View key={idx}>
                                    <View style={styles.outfitRow}>
                                        {option.item_ids.map(itemId => {
                                            const item = getItemById(itemId);
                                            return item ? (
                                                <Image
                                                    key={itemId}
                                                    source={{ uri: item.image_url }}
                                                    style={styles.mannequinItem}
                                                />
                                            ) : null;
                                        })}
                                    </View>
                                    <Text style={styles.outfitReasoning}>{option.reasoning}</Text>
                                </View>
                            ))}
                        </View>
                    ) : items.length === 0 ? (
                        <View style={styles.emptyZone}>
                            <Text style={styles.emptyText}>Your wardrobe is empty.</Text>
                            <Button
                                title="Add First Item"
                                onPress={() => navigation.navigate('AddItem' as never)}
                                variant="secondary"
                                radius="structural"
                                size="sm"
                            />
                        </View>
                    ) : (
                        <View style={styles.emptyZone}>
                            <Text style={styles.emptyText}>Refresh for today's selection.</Text>
                        </View>
                    )}
                </View>

                {/* Shortcuts - Minimal Text Links */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('AddItem' as never)}>
                        <Icon icon={Camera} size={20} color={colors.primary[500]} />
                        <Text style={styles.actionText}>Add Item</Text>
                    </TouchableOpacity>
                    <View style={styles.actionDivider} />
                    <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Generate' as never)}>
                        <Icon icon={Sparkles} size={20} color={colors.primary[500]} />
                        <Text style={styles.actionText}>Generate</Text>
                    </TouchableOpacity>
                    <View style={styles.actionDivider} />
                    <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('InStoreAssistant' as never)}>
                        <Icon icon={ShoppingBag} size={20} color={colors.primary[500]} />
                        <Text style={styles.actionText}>Shop</Text>
                    </TouchableOpacity>
                </View>

                {/* Collection / Closet Zone */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionLabel}>COLLECTION</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Closet' as never)}>
                            <Text style={styles.viewAllLink}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.closetScroll}
                    >
                        {items.slice(0, 6).map(item => (
                            <TouchableOpacity
                                key={item.id}
                                onPress={() => navigation.navigate('ItemDetail' as never, { itemId: item.id } as never)}
                                activeOpacity={0.9}
                            >
                                <Image
                                    source={{ uri: item.image_url }}
                                    style={styles.closetThumbnail}
                                />
                            </TouchableOpacity>
                        ))}
                        {items.length === 0 && (
                            <Text style={styles.emptyText}>No items yet.</Text>
                        )}
                    </ScrollView>
                </View>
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
        paddingTop: spacing.lg,
        paddingBottom: spacing.xl,
    },
    // Header
    header: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    greeting: {
        fontSize: 32, // Large Editorial
        fontFamily: typography.fontFamily.regular,
        color: colors.text.primary,
        letterSpacing: -0.5,
        marginBottom: spacing.xs,
    },
    weatherContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        opacity: 0.8,
    },
    weatherText: {
        marginLeft: spacing.xs,
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        textTransform: 'capitalize',
    },

    // Sections
    section: {
        marginBottom: spacing['2xl'],
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    sectionLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        fontWeight: typography.fontWeight.medium,
    },
    viewAllLink: {
        fontSize: typography.fontSize.xs,
        color: colors.primary[500],
        textTransform: 'uppercase',
        letterSpacing: 1,
    },

    // Mannequin Zone (Today's Outfit)
    mannequinZone: {
        backgroundColor: colors.background.secondary, // Linen
        marginHorizontal: spacing.lg,
        padding: spacing.lg,
        borderRadius: borderRadius.none, // Flat architectural look
    },
    outfitRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    mannequinItem: {
        width: 100,
        height: 130,
        backgroundColor: colors.neutral[100],
        resizeMode: 'cover',
    },
    outfitReasoning: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        textAlign: 'center',
        fontStyle: 'italic',
        maxWidth: '90%',
        alignSelf: 'center',
        lineHeight: 20,
    },
    loadingZone: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
    },
    emptyZone: {
        padding: spacing.xl,
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
    },
    emptyText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.tertiary,
        marginBottom: spacing.md,
    },

    // Actions
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing['2xl'],
        paddingHorizontal: spacing.lg,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
    },
    actionText: {
        marginLeft: spacing.xs,
        fontSize: typography.fontSize.sm,
        color: colors.primary[500],
        fontWeight: typography.fontWeight.medium,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    actionDivider: {
        width: 1,
        height: 16,
        backgroundColor: colors.neutral[300],
        marginHorizontal: spacing.md,
    },

    // Closet Scroll
    closetScroll: {
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
    },
    closetThumbnail: {
        width: 80,
        height: 80, // Square thumbnails for collection view
        backgroundColor: colors.neutral[100],
    },
});

export default HomeScreen;

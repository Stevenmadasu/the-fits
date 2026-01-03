// Item Detail Screen - Full item view with generate outfits button
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius, shadows } from '../theme';
import { Button, Card, LoadingSpinner } from '../components/ui';
import { OutfitCard } from '../components/outfit';
import { useAuthStore, useClosetStore } from '../state';
import { generateOutfits, GenerateOutfitsResult } from '../services/apiClient';
import { ClosetItem } from '../firebase/firestore';

type ItemDetailRouteParams = {
    ItemDetail: {
        itemId: string;
    };
};

export const ItemDetailScreen: React.FC = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<ItemDetailRouteParams, 'ItemDetail'>>();
    const { user } = useAuthStore();
    const { items, removeItem } = useClosetStore();

    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedOutfits, setGeneratedOutfits] = useState<GenerateOutfitsResult | null>(null);

    const itemId = route.params?.itemId;
    const item = items.find(i => i.id === itemId);

    if (!item) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.notFound}>
                    <Text style={styles.notFoundText}>Item not found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const handleGenerateOutfits = async () => {
        if (!user) return;

        setIsGenerating(true);
        try {
            const result = await generateOutfits(user.uid, {
                anchorItemId: itemId,
            });
            setGeneratedOutfits(result);
        } catch (error: any) {
            Alert.alert('Error', 'Failed to generate outfits. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Item',
            'Are you sure you want to remove this item from your closet?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await removeItem(itemId!, item.image_url);
                        navigation.goBack();
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Item Details</Text>
                <TouchableOpacity onPress={handleDelete}>
                    <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Full Image */}
                <Image source={{ uri: item.image_url }} style={styles.image} />

                {/* Category & Basic Info */}
                <View style={styles.infoSection}>
                    <Text style={styles.category}>{item.category}</Text>
                    <View style={styles.colorRow}>
                        {item.colors.map((color, idx) => (
                            <View
                                key={idx}
                                style={[styles.colorChip, { backgroundColor: color.toLowerCase() === 'white' ? '#f5f5f5' : color.toLowerCase() }]}
                            >
                                <Text style={styles.colorText}>{color}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Tags Grid */}
                <View style={styles.tagsSection}>
                    {item.fit && (
                        <View style={styles.tagGroup}>
                            <Text style={styles.tagLabel}>Fit</Text>
                            <Text style={styles.tagValue}>{item.fit}</Text>
                        </View>
                    )}
                    {item.pattern && (
                        <View style={styles.tagGroup}>
                            <Text style={styles.tagLabel}>Pattern</Text>
                            <Text style={styles.tagValue}>{item.pattern}</Text>
                        </View>
                    )}
                    {item.material && (
                        <View style={styles.tagGroup}>
                            <Text style={styles.tagLabel}>Material</Text>
                            <Text style={styles.tagValue}>{item.material}</Text>
                        </View>
                    )}
                </View>

                {/* Style Tags */}
                {item.style_tags && item.style_tags.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Style</Text>
                        <View style={styles.pillRow}>
                            {item.style_tags.map((tag, idx) => (
                                <View key={idx} style={styles.pill}>
                                    <Text style={styles.pillText}>{tag}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Season */}
                {item.season && item.season.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Season</Text>
                        <View style={styles.pillRow}>
                            {item.season.map((s, idx) => (
                                <View key={idx} style={styles.pill}>
                                    <Text style={styles.pillText}>{s}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Occasion */}
                {item.occasion_tags && item.occasion_tags.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Occasion</Text>
                        <View style={styles.pillRow}>
                            {item.occasion_tags.map((tag, idx) => (
                                <View key={idx} style={styles.pill}>
                                    <Text style={styles.pillText}>{tag}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Generate Outfits Button */}
                <View style={styles.generateSection}>
                    <Button
                        title="✨ Generate Outfits with This Item"
                        onPress={handleGenerateOutfits}
                        loading={isGenerating}
                        fullWidth
                        size="lg"
                    />
                </View>

                {/* Generated Outfits */}
                {generatedOutfits && generatedOutfits.outfits.length > 0 && (
                    <View style={styles.outfitsSection}>
                        <Text style={styles.outfitsTitle}>Outfit Ideas</Text>
                        {generatedOutfits.outfits.map((outfit, idx) => (
                            <Card key={idx} style={styles.outfitCard}>
                                <Text style={styles.outfitTitle}>{outfit.title}</Text>
                                <Text style={styles.outfitDesc}>{outfit.description}</Text>
                                <Text style={styles.outfitReasoning}>{outfit.reasoning}</Text>
                            </Card>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
    },
    backText: {
        fontSize: typography.fontSize.base,
        color: colors.primary[500],
    },
    title: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
    },
    deleteText: {
        fontSize: typography.fontSize.base,
        color: colors.error.main,
    },
    scrollView: {
        flex: 1,
    },
    notFound: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    notFoundText: {
        fontSize: typography.fontSize.lg,
        color: colors.text.secondary,
    },
    image: {
        width: '100%',
        height: 400,
        resizeMode: 'cover',
    },
    infoSection: {
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    category: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        textTransform: 'capitalize',
        marginBottom: spacing.sm,
    },
    colorRow: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    colorChip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
        borderWidth: 1,
        borderColor: colors.neutral[200],
    },
    colorText: {
        fontSize: typography.fontSize.sm,
        textTransform: 'capitalize',
    },
    tagsSection: {
        flexDirection: 'row',
        padding: spacing.lg,
        gap: spacing.xl,
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    tagGroup: {},
    tagLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        marginBottom: spacing.xs,
    },
    tagValue: {
        fontSize: typography.fontSize.base,
        color: colors.text.primary,
        textTransform: 'capitalize',
    },
    section: {
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    sectionLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        marginBottom: spacing.sm,
    },
    pillRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xs,
    },
    pill: {
        backgroundColor: colors.neutral[100],
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    pillText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        textTransform: 'capitalize',
    },
    generateSection: {
        padding: spacing.lg,
    },
    outfitsSection: {
        padding: spacing.lg,
        paddingTop: 0,
    },
    outfitsTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        marginBottom: spacing.md,
    },
    outfitCard: {
        marginBottom: spacing.md,
    },
    outfitTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        marginBottom: spacing.xs,
    },
    outfitDesc: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        marginBottom: spacing.xs,
    },
    outfitReasoning: {
        fontSize: typography.fontSize.sm,
        color: colors.text.tertiary,
        fontStyle: 'italic',
    },
});

export default ItemDetailScreen;

// Outfit Card Component
import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme';
import { Outfit } from '../../firebase/firestore';
import { ClosetItem } from '../../firebase/firestore';

interface OutfitCardProps {
    outfit: Outfit;
    items: ClosetItem[];
    onPress?: () => void;
    onSave?: () => void;
    onDelete?: () => void;
    showActions?: boolean;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({
    outfit,
    items,
    onPress,
    onSave,
    onDelete,
    showActions = false,
}) => {
    const outfitItems = items.filter(item => outfit.items.includes(item.id || ''));

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={onPress ? 0.8 : 1}
        >
            <View style={styles.header}>
                <Text style={styles.title}>{outfit.title}</Text>
                {outfit.weather_context && (
                    <View style={styles.contextBadge}>
                        <Text style={styles.contextText}>{outfit.weather_context}</Text>
                    </View>
                )}
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.itemsScroll}
                contentContainerStyle={styles.itemsContainer}
            >
                {outfitItems.length > 0 ? (
                    outfitItems.map((item, index) => (
                        <Image
                            key={item.id || index}
                            source={{ uri: item.image_url }}
                            style={styles.itemImage}
                            resizeMode="cover"
                        />
                    ))
                ) : (
                    <View style={styles.placeholderContainer}>
                        <Text style={styles.placeholderText}>No items preview</Text>
                    </View>
                )}
            </ScrollView>

            <Text style={styles.reasoning} numberOfLines={2}>
                {outfit.reasoning_text}
            </Text>

            {showActions && (
                <View style={styles.actions}>
                    {onSave && (
                        <TouchableOpacity style={styles.actionButton} onPress={onSave}>
                            <Text style={styles.actionText}>💾 Save</Text>
                        </TouchableOpacity>
                    )}
                    {onDelete && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.deleteButton]}
                            onPress={onDelete}
                        >
                            <Text style={[styles.actionText, styles.deleteText]}>🗑️</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.background.primary,
        borderRadius: borderRadius.xl,
        padding: spacing.md,
        ...shadows.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    title: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        flex: 1,
    },
    contextBadge: {
        backgroundColor: colors.primary[100],
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    contextText: {
        fontSize: typography.fontSize.xs,
        color: colors.primary[700],
        fontWeight: typography.fontWeight.medium,
    },
    itemsScroll: {
        marginVertical: spacing.sm,
    },
    itemsContainer: {
        gap: spacing.sm,
    },
    itemImage: {
        width: 80,
        height: 100,
        borderRadius: borderRadius.md,
        backgroundColor: colors.neutral[100],
    },
    placeholderContainer: {
        width: 200,
        height: 100,
        backgroundColor: colors.neutral[100],
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.tertiary,
    },
    reasoning: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        lineHeight: 20,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: spacing.md,
        gap: spacing.sm,
    },
    actionButton: {
        backgroundColor: colors.primary[50],
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
    },
    actionText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: colors.primary[600],
    },
    deleteButton: {
        backgroundColor: colors.error.light,
    },
    deleteText: {
        color: colors.error.dark,
    },
});

export default OutfitCard;

// Item Card Component
import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme';
import { ClosetItem } from '../../firebase/firestore';

interface ItemCardProps {
    item: ClosetItem;
    onPress?: () => void;
    onLongPress?: () => void;
    selected?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export const ItemCard: React.FC<ItemCardProps> = ({
    item,
    onPress,
    onLongPress,
    selected = false,
    size = 'md',
}) => {
    const dimensions = {
        sm: { width: 100, height: 100 },
        md: { width: 150, height: 180 },
        lg: { width: 180, height: 220 },
    };

    const { width, height } = dimensions[size];

    return (
        <TouchableOpacity
            style={[
                styles.container,
                { width, height },
                selected && styles.selected,
            ]}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.image_url }}
                style={[styles.image, { width, height: height - 40 }]}
                resizeMode="cover"
            />
            <View style={styles.info}>
                <Text style={styles.category} numberOfLines={1}>
                    {item.category}
                </Text>
                <View style={styles.tags}>
                    {item.color.slice(0, 2).map((c, i) => (
                        <View
                            key={i}
                            style={[styles.colorDot, { backgroundColor: c.toLowerCase() }]}
                        />
                    ))}
                </View>
            </View>
            {selected && (
                <View style={styles.selectedOverlay}>
                    <Text style={styles.checkmark}>✓</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.background.primary,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        ...shadows.md,
    },
    selected: {
        borderWidth: 2,
        borderColor: colors.primary[500],
    },
    image: {
        backgroundColor: colors.neutral[100],
    },
    info: {
        flex: 1,
        padding: spacing.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    category: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.medium,
        color: colors.text.secondary,
        textTransform: 'capitalize',
        flex: 1,
    },
    tags: {
        flexDirection: 'row',
        gap: 4,
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.neutral[200],
    },
    selectedOverlay: {
        position: 'absolute',
        top: spacing.xs,
        right: spacing.xs,
        backgroundColor: colors.primary[500],
        borderRadius: borderRadius.full,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkmark: {
        color: colors.text.inverse,
        fontSize: 14,
        fontWeight: typography.fontWeight.bold,
    },
});

export default ItemCard;

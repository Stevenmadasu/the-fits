// Visual Closet Screen - "The Hub"
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ImageBackground,
    FlatList,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius, shadows } from '../theme';
import { useAuthStore, useClosetStore } from '../state';
import { ItemCard } from '../components/closet';
import { LoadingSpinner, Icon } from '../components/ui';
import { ClosetItem } from '../firebase/firestore';
import { Plus, ChevronLeft, Shirt, Tangent, Watch, Hexagon, Archive } from 'lucide-react-native';

// Categories mapping to Visual Zones (Walk-in Closet)
const ZONES = [
    { id: 'hanging', label: 'Hanging', icon: Shirt, description: 'Shirts, Blouses, Dresses' },
    { id: 'outerwear', label: 'Outerwear', icon: Shirt, description: 'Jackets, Coats, Blazers' },
    { id: 'bottoms', label: 'Bottoms', icon: Tangent, description: 'Pants, Shorts, Skirts' },
    { id: 'shoes', label: 'Shoes', icon: Hexagon, description: 'Sneakers, Boots, Loafers' },
    { id: 'accessories', label: 'Accessories', icon: Archive, description: 'Watches, Hats, Jewelry' },
];

export const ClosetScreen: React.FC = () => {
    const navigation = useNavigation();
    const { user } = useAuthStore();
    const { items, isLoading, loadItems, removeItem } = useClosetStore();

    // State: null = "Room View", string = "Category View"
    const [activeZone, setActiveZone] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (user) {
            loadItems(user.uid);
        }
    }, [user]);

    const handleAddItem = () => {
        navigation.navigate('AddItem' as never);
    };

    const handleZonePress = (zoneId: string) => {
        setActiveZone(zoneId);
    };

    const handleBackToRoom = () => {
        setActiveZone(null);
    };

    // Filter items based on active zone
    // Note: This requires mapping the 'zone' to actual item categories
    // For MVP, we'll do simple string matching
    const getZoneItems = (zoneId: string) => {
        return items.filter(item => {
            const cat = item.category.toLowerCase();
            if (zoneId === 'hanging') return ['top', 'tops', 'shirt', 'blouse', 'dress'].some(c => cat.includes(c));
            if (zoneId === 'outerwear') return ['outerwear', 'jacket', 'coat', 'blazer'].some(c => cat.includes(c));
            if (zoneId === 'bottoms') return ['bottom', 'bottoms', 'pants', 'shorts', 'jeans', 'skirt'].some(c => cat.includes(c));
            if (zoneId === 'shoes') return ['shoe', 'shoes', 'sneakers', 'boots', 'loafers'].some(c => cat.includes(c));
            if (zoneId === 'accessories') return ['accessory', 'accessories', 'hat', 'watch', 'jewelry', 'bag'].some(c => cat.includes(c));
            return false;
        });
    };

    const renderRoomView = () => (
        <View style={styles.roomContainer}>
            <Text style={styles.welcomeText}>Welcome to your wardrobe.</Text>

            <View style={styles.cabinetGrid}>
                {/* Left Cabinet: Tops & Bottoms */}
                <View style={styles.cabinetColumn}>
                    <TouchableOpacity
                        style={[styles.zoneBox, styles.zoneHanging]}
                        onPress={() => handleZonePress('tops')}
                    >
                        <View style={styles.zoneLabelContainer}>
                            <Text style={styles.zoneLabel}>TOPS</Text>
                            <Text style={styles.zoneSubLabel}>Hanging & Folded</Text>
                        </View>
                        <Icon icon={Shirt} size={24} color={colors.text.secondary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.zoneBox, styles.zoneShelves]}
                        onPress={() => handleZonePress('bottoms')}
                    >
                        <View style={styles.zoneLabelContainer}>
                            <Text style={styles.zoneLabel}>BOTTOMS</Text>
                            <Text style={styles.zoneSubLabel}>Denim & Trousers</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Right Cabinet: Shoes & Accessories */}
                <View style={styles.cabinetColumn}>
                    <TouchableOpacity
                        style={[styles.zoneBox, styles.zoneAccessories]}
                        onPress={() => handleZonePress('accessories')}
                    >
                        <View style={styles.zoneLabelContainer}>
                            <Text style={styles.zoneLabel}>ACCESSORIES</Text>
                            <Text style={styles.zoneSubLabel}>Drawers</Text>
                        </View>
                        <Icon icon={Watch} size={24} color={colors.text.secondary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.zoneBox, styles.zoneShoes]}
                        onPress={() => handleZonePress('shoes')}
                    >
                        <View style={styles.zoneLabelContainer}>
                            <Text style={styles.zoneLabel}>SHOES</Text>
                            <Text style={styles.zoneSubLabel}>Racks</Text>
                        </View>
                        <Icon icon={Hexagon} size={24} color={colors.text.secondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Empty State Prompt if closet is totally empty */}
            {items.length === 0 && !isLoading && (
                <View style={styles.emptyPrompt}>
                    <Text style={styles.emptyText}>This shelf is ready.</Text>
                    <TouchableOpacity onPress={handleAddItem}>
                        <Text style={styles.emptyAction}>Your wardrobe begins here →</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    const renderCategoryView = () => {
        const zoneItems = activeZone ? getZoneItems(activeZone) : [];
        const zoneLabel = ZONES.find(z => z.id === activeZone)?.label || 'Items';

        return (
            <View style={styles.categoryContainer}>
                <View style={styles.categoryHeader}>
                    <TouchableOpacity onPress={handleBackToRoom} style={styles.backButton}>
                        <Icon icon={ChevronLeft} size={24} color={colors.text.primary} />
                        <Text style={styles.backText}>Closet</Text>
                    </TouchableOpacity>
                    <Text style={styles.categoryTitle}>{zoneLabel.toUpperCase()}</Text>
                    <View style={{ width: 60 }} /> {/* Spacer for balance */}
                </View>

                <FlatList
                    data={zoneItems}
                    keyExtractor={(item) => item.id || Math.random().toString()}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.listRow}
                    renderItem={({ item }) => (
                        <View style={styles.itemWrapper}>
                            <ItemCard
                                item={item}
                                onPress={() => navigation.navigate('ItemDetail' as never, { itemId: item.id } as never)}
                            />
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={styles.categoryEmpty}>
                            <Text style={styles.categoryEmptyText}>No items in this section.</Text>
                            <TouchableOpacity onPress={handleAddItem} style={styles.smallAddButton}>
                                <Text style={styles.smallAddText}>+ Add Item</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Context Header */}
            <View style={styles.header}>
                <Text style={styles.appTitle}>MY WARDROBE</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
                    <Icon icon={Plus} color={colors.text.inverse} size={24} />
                </TouchableOpacity>
            </View>

            {activeZone ? renderCategoryView() : renderRoomView()}

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary, // Warm Cream
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[200],
    },
    appTitle: {
        fontSize: typography.fontSize.lg,
        fontFamily: typography.fontFamily.medium,
        letterSpacing: 2,
        color: colors.text.primary,
    },
    addButton: {
        backgroundColor: colors.primary[500],
        width: 36,
        height: 36,
        borderRadius: borderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Room View
    roomContainer: {
        flex: 1,
        padding: spacing.lg,
    },
    welcomeText: {
        fontSize: typography.fontSize.xl, // Elegant headline
        color: colors.text.primary,
        marginBottom: spacing.xl,
        fontFamily: typography.fontFamily.regular,
    },
    cabinetGrid: {
        flex: 1,
        flexDirection: 'row',
        gap: spacing.md,
    },
    cabinetColumn: {
        flex: 1,
        gap: spacing.md,
    },
    zoneBox: {
        backgroundColor: colors.background.secondary, // Linen
        borderWidth: 1,
        borderColor: colors.neutral[300],
        padding: spacing.md,
        justifyContent: 'space-between',
    },
    zoneHanging: {
        flex: 2, // Taller
    },
    zoneShelves: {
        flex: 1,
    },
    zoneAccessories: {
        flex: 1,
    },
    zoneShoes: {
        flex: 2, // Taller
    },
    zoneLabelContainer: {
    },
    zoneLabel: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        letterSpacing: 1,
        color: colors.text.primary,
    },
    zoneSubLabel: {
        fontSize: 10,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    emptyPrompt: {
        marginTop: spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        color: colors.text.secondary,
        marginBottom: spacing.xs,
    },
    emptyAction: {
        color: colors.primary[500],
        fontWeight: typography.fontWeight.semibold,
    },

    // Category View
    categoryContainer: {
        flex: 1,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 60,
    },
    backText: {
        fontSize: typography.fontSize.sm,
        marginTop: -2,
    },
    categoryTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.semibold,
        letterSpacing: 1,
    },
    listContent: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing['4xl'],
    },
    listRow: {
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    itemWrapper: {
        flex: 1,
        maxWidth: '48%',
    },
    categoryEmpty: {
        marginTop: spacing['3xl'],
        alignItems: 'center',
    },
    categoryEmptyText: {
        color: colors.text.tertiary,
        marginBottom: spacing.md,
    },
    smallAddButton: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        backgroundColor: colors.primary[100],
        borderRadius: borderRadius.sm,
    },
    smallAddText: {
        color: colors.primary[700],
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default ClosetScreen;

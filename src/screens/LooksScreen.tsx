// Looks Screen
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius, shadows } from '../theme';
import { useAuthStore, useLooksStore } from '../state';
import { LoadingSpinner, Card } from '../components/ui';
import { Look } from '../firebase/firestore';

export const LooksScreen: React.FC = () => {
    const { user } = useAuthStore();
    const { looks, isLoading, loadLooks } = useLooksStore();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (user) {
            loadLooks(user.uid);
        }
    }, [user]);

    const onRefresh = async () => {
        setRefreshing(true);
        if (user) {
            await loadLooks(user.uid);
        }
        setRefreshing(false);
    };

    const renderLook = ({ item }: { item: Look }) => (
        <Card style={styles.lookCard}>
            <Image
                source={{ uri: item.image_url }}
                style={styles.lookImage}
                resizeMode="cover"
            />
            <View style={styles.lookInfo}>
                <Text style={styles.lookCaption} numberOfLines={2}>
                    {item.caption || 'My Look'}
                </Text>
                <Text style={styles.lookItems}>
                    {item.items.length} items tagged
                </Text>
            </View>
        </Card>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📸</Text>
            <Text style={styles.emptyTitle}>No looks yet</Text>
            <Text style={styles.emptyDescription}>
                Capture your outfits to build your style diary
            </Text>
            <TouchableOpacity style={styles.addLookButton}>
                <Text style={styles.addLookButtonText}>+ Add Your First Look</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>My Looks</Text>
                <TouchableOpacity style={styles.addButton}>
                    <Text style={styles.addButtonText}>📷</Text>
                </TouchableOpacity>
            </View>

            {/* Looks Grid */}
            {isLoading && looks.length === 0 ? (
                <LoadingSpinner fullScreen message="Loading your looks..." />
            ) : (
                <FlatList
                    data={looks}
                    keyExtractor={(item) => item.id || Math.random().toString()}
                    numColumns={2}
                    contentContainerStyle={styles.gridContent}
                    columnWrapperStyle={styles.gridRow}
                    renderItem={renderLook}
                    ListEmptyComponent={renderEmptyState}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.secondary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
    },
    title: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
    },
    addButton: {
        backgroundColor: colors.primary[500],
        width: 40,
        height: 40,
        borderRadius: borderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.md,
    },
    addButtonText: {
        fontSize: 20,
    },
    gridContent: {
        padding: spacing.md,
    },
    gridRow: {
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    lookCard: {
        flex: 1,
        maxWidth: '50%',
        padding: 0,
        overflow: 'hidden',
    },
    lookImage: {
        width: '100%',
        height: 200,
        backgroundColor: colors.neutral[100],
    },
    lookInfo: {
        padding: spacing.sm,
    },
    lookCaption: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: colors.text.primary,
        marginBottom: spacing.xs,
    },
    lookItems: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing['3xl'],
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: spacing.md,
    },
    emptyTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        marginBottom: spacing.xs,
    },
    emptyDescription: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.xl,
    },
    addLookButton: {
        backgroundColor: colors.primary[500],
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
    },
    addLookButtonText: {
        color: colors.text.inverse,
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
    },
});

export default LooksScreen;

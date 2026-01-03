// Social Feed Screen - "The Club"
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../theme';
import { Icon } from '../components/ui';
import { Heart, MessageCircle, Share2, Search, Bell, MoreHorizontal } from 'lucide-react-native';

// Mock Data for Feed
const MOCK_POSTS = [
    {
        id: '1',
        user: { name: 'Alex Rivera', handle: '@arivera', avatar: 'AR' },
        time: '2h',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', // Fashion generic
        caption: 'Fall essentials. Keeps it simple.',
        likes: 124,
        comments: 18,
    },
    {
        id: '2',
        user: { name: 'Sarah Chen', handle: '@schen_style', avatar: 'SC' },
        time: '4h',
        image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80', // Fashion generic
        caption: 'Monochrome mood for the gallery opening.',
        likes: 89,
        comments: 12,
    },
    {
        id: '3',
        user: { name: 'Marcus J', handle: '@marcus_fits', avatar: 'MJ' },
        time: '6h',
        image: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=800&q=80',
        caption: 'Testing the new layering engine.',
        likes: 256,
        comments: 45,
    },
];

const SocialPost = ({ item }: { item: typeof MOCK_POSTS[0] }) => (
    <View style={styles.postContainer}>
        {/* Post Header */}
        <View style={styles.postHeader}>
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.user.avatar}</Text>
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.user.name}</Text>
                <Text style={styles.userHandle}>{item.user.handle} • {item.time}</Text>
            </View>
            <TouchableOpacity>
                <Icon icon={MoreHorizontal} size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
        </View>

        {/* Post Image */}
        <View style={styles.imageContainer}>
            {/* Using a colored block if image fails, but intent is a real image */}
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.neutral[200] }]} />
            <Image
                source={{ uri: item.image }}
                style={styles.postImage}
                resizeMode="cover"
            />
        </View>

        {/* Actions - Architectural Icons */}
        <View style={styles.actionRow}>
            <View style={styles.leftActions}>
                <TouchableOpacity style={styles.actionButton}>
                    <Icon icon={Heart} size={24} color={colors.text.primary} strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                    <Icon icon={MessageCircle} size={24} color={colors.text.primary} strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                    <Icon icon={Share2} size={24} color={colors.text.primary} strokeWidth={1.5} />
                </TouchableOpacity>
            </View>
        </View>

        {/* Caption & Stats */}
        <View style={styles.contentContainer}>
            <Text style={styles.likes}>{item.likes} likes</Text>
            <Text style={styles.caption}>
                <Text style={styles.captionUser}>{item.user.handle}</Text> {item.caption}
            </Text>
            <Text style={styles.viewComments}>View all {item.comments} comments</Text>
        </View>
    </View>
);

export const SocialHomeScreen: React.FC = () => {
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>The Club</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity>
                        <Icon icon={Bell} size={24} color={colors.text.primary} strokeWidth={1.5} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Icon icon={Search} size={16} color={colors.text.tertiary} strokeWidth={1.5} />
                    <TextInput
                        placeholder="Find friends & inspiration..."
                        placeholderTextColor={colors.text.tertiary}
                        style={styles.searchInput}
                    />
                </View>
            </View>

            {/* Feed */}
            <FlatList
                data={MOCK_POSTS}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <SocialPost item={item} />}
                contentContainerStyle={styles.feedContent}
                showsVerticalScrollIndicator={false}
            />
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
    headerTitle: {
        fontSize: typography.fontSize['2xl'], // Editorial
        fontFamily: typography.fontFamily.medium,
        color: colors.text.primary,
    },
    headerActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    searchContainer: {
        paddingHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: typography.fontSize.sm,
        color: colors.text.primary,
    },
    feedContent: {
        paddingBottom: 80, // Space for tab bar
    },

    // Post Styles
    postContainer: {
        marginBottom: spacing.xl,
    },
    postHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.sm,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.primary[100],
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    avatarText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: colors.primary[700],
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
    },
    userHandle: {
        fontSize: 10,
        color: colors.text.secondary,
    },
    moreOptions: {
        color: colors.text.tertiary,
    },
    imageContainer: {
        width: '100%',
        height: 400, // Insta-like aspect
        position: 'relative',
    },
    imagePlaceholder: {
        ...StyleSheet.absoluteFillObject,
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    actionRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    leftActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    actionButton: {
        // Hit slop
        padding: 4,
        marginRight: 8,
    },
    contentContainer: {
        paddingHorizontal: spacing.md,
    },
    likes: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        marginBottom: 4,
    },
    caption: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        lineHeight: 20,
    },
    captionUser: {
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
    },
    viewComments: {
        fontSize: 11,
        color: colors.text.tertiary,
        marginTop: 4,
    },
});

export default SocialHomeScreen;

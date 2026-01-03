// In-Store Assistant Screen - Evaluate new items with buy/skip recommendation
import React, { useState, useEffect } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, typography, borderRadius, shadows } from '../theme';
import { Button, Card, LoadingSpinner } from '../components/ui';
import { useAuthStore, useClosetStore } from '../state';
import { inStoreAssistant, InStoreAssistantResult } from '../services/apiClient';
import { uploadImage } from '../firebase/storage';
import { addClosetItem } from '../firebase/firestore';
import { getCameraAvailability, CameraAvailability } from '../utils/deviceUtils';

export const InStoreAssistantScreen: React.FC = () => {
    const navigation = useNavigation();
    const { user } = useAuthStore();
    const { items } = useClosetStore();

    const [step, setStep] = useState<'capture' | 'analyzing' | 'result'>('capture');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [result, setResult] = useState<InStoreAssistantResult | null>(null);
    const [isAddingToCloset, setIsAddingToCloset] = useState(false);
    const [cameraAvailability, setCameraAvailability] = useState<CameraAvailability>({ available: true });

    // Check camera availability on mount
    useEffect(() => {
        setCameraAvailability(getCameraAvailability());
    }, []);

    const handlePickImage = async (useCamera: boolean) => {
        try {
            // Check camera availability for camera option
            if (useCamera && !cameraAvailability.available) {
                Alert.alert(
                    'Camera Not Available',
                    cameraAvailability.message || 'Camera is not available on this device.',
                    [
                        { text: 'Use Gallery Instead', onPress: () => handlePickImage(false) },
                        { text: 'Cancel', style: 'cancel' },
                    ]
                );
                return;
            }

            const permission = useCamera
                ? await ImagePicker.requestCameraPermissionsAsync()
                : await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert('Permission Denied', 'Please grant camera/gallery access.');
                return;
            }

            const pickerResult = useCamera
                ? await ImagePicker.launchCameraAsync({
                    mediaTypes: ['images'],
                    quality: 0.8,
                })
                : await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ['images'],
                    quality: 0.8,
                });

            if (!pickerResult.canceled && pickerResult.assets[0]) {
                setImageUri(pickerResult.assets[0].uri);
                await analyzeItem(pickerResult.assets[0].uri);
            }
        } catch (error) {
            console.error('Image picker error:', error);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    const analyzeItem = async (uri: string) => {
        if (!user) return;

        setStep('analyzing');
        try {
            // Upload image
            const url = await uploadImage(uri, user.uid, 'temp');
            setImageUrl(url);

            // Call In-Store Assistant Cloud Function
            const analysisResult = await inStoreAssistant(user.uid, url);
            setResult(analysisResult);
            setStep('result');
        } catch (error: any) {
            console.error('Analysis error:', error);
            Alert.alert('Error', 'Failed to analyze item. Please try again.');
            setStep('capture');
        }
    };

    const handleAddToCloset = async () => {
        if (!user || !result || !imageUrl) return;

        setIsAddingToCloset(true);
        try {
            await addClosetItem({
                user_id: user.uid,
                image_url: imageUrl,
                category: result.new_item.category,
                colors: result.new_item.colors,
                pattern: result.new_item.pattern,
                style_tags: result.new_item.style_tags,
                season: result.new_item.season,
                fit: result.new_item.fit,
                occasion_tags: result.new_item.occasion_tags,
                material: result.new_item.material,
            });

            Alert.alert('Added!', 'Item added to your closet.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to add item to closet.');
        } finally {
            setIsAddingToCloset(false);
        }
    };

    const getMatchingItem = (itemId: string) => {
        return items.find(item => item.id === itemId);
    };

    if (step === 'capture') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>In-Store Assistant</Text>
                    <View style={{ width: 50 }} />
                </View>

                <View style={styles.captureContainer}>
                    <Text style={styles.captureEmoji}>🛍️</Text>
                    <Text style={styles.captureTitle}>Should you buy it?</Text>
                    <Text style={styles.captureDesc}>
                        Take a photo of the item you're considering. We'll show you how it pairs with your closet and give you a buy/skip recommendation.
                    </Text>

                    <View style={styles.buttonRow}>
                        <Button
                            title="📷 Camera"
                            onPress={() => handlePickImage(true)}
                            style={styles.captureButton}
                            disabled={!cameraAvailability.available}
                        />
                        <Button
                            title="🖼️ Gallery"
                            onPress={() => handlePickImage(false)}
                            variant="secondary"
                            style={styles.captureButton}
                        />
                    </View>

                    {!cameraAvailability.available && (
                        <Text style={styles.cameraWarning}>
                            {cameraAvailability.message}
                        </Text>
                    )}

                    <Text style={styles.closetInfo}>
                        You have {items.length} items in your closet
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (step === 'analyzing') {
        return (
            <SafeAreaView style={styles.container}>
                <LoadingSpinner fullScreen message="Analyzing how this fits your wardrobe..." />
            </SafeAreaView>
        );
    }

    // Result step
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep('capture')}>
                    <Text style={styles.backText}>← Try Another</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Analysis</Text>
                <View style={{ width: 80 }} />
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Image Preview */}
                {imageUri && (
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                )}

                {/* Buy/Skip Verdict */}
                {result && (
                    <>
                        <View style={[
                            styles.verdictCard,
                            result.buy_decision === 'buy' ? styles.verdictBuy : styles.verdictSkip
                        ]}>
                            <Text style={styles.verdictEmoji}>
                                {result.buy_decision === 'buy' ? '✅' : '⏭️'}
                            </Text>
                            <Text style={styles.verdictTitle}>
                                {result.buy_decision === 'buy' ? 'Worth Buying!' : 'Consider Skipping'}
                            </Text>
                            <Text style={styles.verdictReasoning}>
                                {result.buy_reasoning}
                            </Text>
                        </View>

                        {/* Item Details */}
                        <Card style={styles.detailsCard}>
                            <Text style={styles.cardTitle}>Item Details</Text>
                            <View style={styles.tagRow}>
                                <Text style={styles.tagLabel}>Category:</Text>
                                <Text style={styles.tagValue}>{result.new_item.category}</Text>
                            </View>
                            <View style={styles.tagRow}>
                                <Text style={styles.tagLabel}>Colors:</Text>
                                <Text style={styles.tagValue}>{result.new_item.colors.join(', ')}</Text>
                            </View>
                            <View style={styles.tagRow}>
                                <Text style={styles.tagLabel}>Style:</Text>
                                <Text style={styles.tagValue}>{result.new_item.style_tags.join(', ')}</Text>
                            </View>
                        </Card>

                        {/* Outfit Suggestions */}
                        {result.outfits.length > 0 && (
                            <View style={styles.outfitsSection}>
                                <Text style={styles.sectionTitle}>How It Pairs With Your Closet</Text>
                                {result.outfits.map((outfit, index) => (
                                    <Card key={index} style={styles.outfitCard}>
                                        <Text style={styles.outfitTitle}>{outfit.title}</Text>
                                        <Text style={styles.outfitDesc}>{outfit.description}</Text>
                                        <Text style={styles.outfitReasoning}>{outfit.reasoning}</Text>
                                        <View style={styles.pairItems}>
                                            <Text style={styles.pairLabel}>Pairs with:</Text>
                                            {outfit.closet_item_ids.slice(0, 3).map(id => {
                                                const item = getMatchingItem(id);
                                                return item ? (
                                                    <View key={id} style={styles.pairItem}>
                                                        <Text>{item.colors.join('/')} {item.category}</Text>
                                                    </View>
                                                ) : null;
                                            })}
                                        </View>
                                    </Card>
                                ))}
                            </View>
                        )}

                        {/* Add to Closet Button */}
                        {result.buy_decision === 'buy' && (
                            <View style={styles.addButtonContainer}>
                                <Button
                                    title="Add to My Closet"
                                    onPress={handleAddToCloset}
                                    loading={isAddingToCloset}
                                    fullWidth
                                    size="lg"
                                />
                            </View>
                        )}
                    </>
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
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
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
    captureContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    captureEmoji: {
        fontSize: 80,
        marginBottom: spacing.lg,
    },
    captureTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        marginBottom: spacing.sm,
    },
    captureDesc: {
        fontSize: typography.fontSize.base,
        color: colors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 24,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    captureButton: {
        minWidth: 140,
    },
    closetInfo: {
        fontSize: typography.fontSize.sm,
        color: colors.text.tertiary,
    },
    scrollView: {
        flex: 1,
    },
    previewImage: {
        width: '100%',
        height: 250,
        resizeMode: 'cover',
    },
    verdictCard: {
        margin: spacing.md,
        padding: spacing.lg,
        borderRadius: borderRadius.xl,
        alignItems: 'center',
    },
    verdictBuy: {
        backgroundColor: colors.success.light,
    },
    verdictSkip: {
        backgroundColor: colors.warning.light,
    },
    verdictEmoji: {
        fontSize: 40,
        marginBottom: spacing.sm,
    },
    verdictTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        marginBottom: spacing.sm,
    },
    verdictReasoning: {
        fontSize: typography.fontSize.base,
        color: colors.text.secondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    detailsCard: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    cardTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.primary,
        marginBottom: spacing.sm,
    },
    tagRow: {
        flexDirection: 'row',
        marginBottom: spacing.xs,
    },
    tagLabel: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        width: 80,
    },
    tagValue: {
        fontSize: typography.fontSize.sm,
        color: colors.text.primary,
        flex: 1,
    },
    outfitsSection: {
        padding: spacing.md,
    },
    sectionTitle: {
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
        marginBottom: spacing.sm,
    },
    pairItems: {
        marginTop: spacing.sm,
    },
    pairLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        marginBottom: spacing.xs,
    },
    pairItem: {
        backgroundColor: colors.neutral[100],
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        marginRight: spacing.xs,
        marginBottom: spacing.xs,
    },
    addButtonContainer: {
        padding: spacing.lg,
        paddingBottom: spacing['2xl'],
    },
    cameraWarning: {
        marginBottom: spacing.md,
        color: colors.warning.main,
        textAlign: 'center',
        fontSize: typography.fontSize.sm,
        paddingHorizontal: spacing.xl,
    },
});

export default InStoreAssistantScreen;

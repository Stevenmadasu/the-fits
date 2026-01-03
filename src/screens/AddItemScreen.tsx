// Add Item Screen - Camera/Gallery + AI Classification + Review & Save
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
import { classifyItem, ClassifyItemResult } from '../services/apiClient';
import { uploadImage } from '../firebase/storage';
import { addClosetItem } from '../firebase/firestore';
import { getCameraAvailability, CameraAvailability } from '../utils/deviceUtils';

interface TagOption {
    label: string;
    value: string;
    selected: boolean;
}

const CATEGORY_OPTIONS = [
    't-shirt', 'hoodie', 'sweater', 'jacket', 'coat', 'jeans', 'pants',
    'shorts', 'dress', 'skirt', 'shoes', 'sneakers', 'boots', 'accessory'
];

const OCCASION_OPTIONS = [
    'work', 'school', 'date', 'party', 'gym', 'casual', 'formal'
];

const STYLE_OPTIONS = [
    'streetwear', 'casual', 'formal', 'athleisure', 'business casual',
    'minimalist', 'preppy', 'vintage'
];

const SEASON_OPTIONS = ['spring', 'summer', 'fall', 'winter', 'all-season'];

const FIT_OPTIONS = ['oversized', 'slim', 'regular', 'cropped', 'relaxed'];

export const AddItemScreen: React.FC = () => {
    const navigation = useNavigation();
    const { user } = useAuthStore();
    const { addItem } = useClosetStore();

    const [step, setStep] = useState<'capture' | 'classifying' | 'review'>('capture');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [classification, setClassification] = useState<ClassifyItemResult | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [cameraAvailability, setCameraAvailability] = useState<CameraAvailability>({ available: true });

    // Check camera availability on mount
    useEffect(() => {
        setCameraAvailability(getCameraAvailability());
    }, []);

    // Editable fields
    const [category, setCategory] = useState('');
    const [colorInput, setColorInput] = useState('');
    const [colors, setColors] = useState<string[]>([]);
    const [pattern, setPattern] = useState('');
    const [styleTags, setStyleTags] = useState<string[]>([]);
    const [season, setSeason] = useState<string[]>([]);
    const [fit, setFit] = useState('');
    const [occasionTags, setOccasionTags] = useState<string[]>([]);
    const [material, setMaterial] = useState('');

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

            const result = useCamera
                ? await ImagePicker.launchCameraAsync({
                    mediaTypes: ['images'],
                    quality: 0.8,
                })
                : await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ['images'],
                    quality: 0.8,
                });

            if (!result.canceled && result.assets[0]) {
                setImageUri(result.assets[0].uri);
                await classifyImage(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Image picker error:', error);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    const classifyImage = async (uri: string) => {
        if (!user) return;

        setStep('classifying');
        try {
            // Upload image first
            const imageUrl = await uploadImage(uri, user.uid, 'closet');

            // Call Cloud Function to classify
            const result = await classifyItem(user.uid, imageUrl);
            setClassification(result);

            // Populate editable fields
            setCategory(result.category);
            setColors(result.colors);
            setPattern(result.pattern);
            setStyleTags(result.style_tags);
            setSeason(result.season);
            setFit(result.fit);
            setOccasionTags(result.occasion_tags);
            setMaterial(result.material);

            setStep('review');
        } catch (error: any) {
            console.error('Classification error:', error);
            Alert.alert('Classification Failed', 'Please try again or add details manually.');
            setStep('review');
        }
    };

    const handleSave = async () => {
        if (!user || !imageUri) return;

        setIsSaving(true);
        try {
            // Upload image if not already uploaded
            const imageUrl = await uploadImage(imageUri, user.uid, 'closet');

            // Save to Firestore
            await addClosetItem({
                user_id: user.uid,
                image_url: imageUrl,
                category,
                colors,
                pattern,
                style_tags: styleTags,
                season,
                fit,
                occasion_tags: occasionTags,
                material,
                embedding: classification?.embedding,
            });

            Alert.alert('Success!', 'Item added to your closet.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Save error:', error);
            Alert.alert('Error', 'Failed to save item. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const toggleTag = (tag: string, list: string[], setList: (v: string[]) => void) => {
        if (list.includes(tag)) {
            setList(list.filter(t => t !== tag));
        } else {
            setList([...list, tag]);
        }
    };

    const renderTagChips = (
        options: string[],
        selected: string[],
        onToggle: (tag: string) => void
    ) => (
        <View style={styles.chipContainer}>
            {options.map(option => (
                <TouchableOpacity
                    key={option}
                    style={[
                        styles.chip,
                        selected.includes(option) && styles.chipSelected
                    ]}
                    onPress={() => onToggle(option)}
                >
                    <Text style={[
                        styles.chipText,
                        selected.includes(option) && styles.chipTextSelected
                    ]}>
                        {option}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    if (step === 'capture') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Add Item</Text>
                    <View style={{ width: 50 }} />
                </View>

                <View style={styles.captureContainer}>
                    <Text style={styles.captureEmoji}>📸</Text>
                    <Text style={styles.captureTitle}>Add a photo of your item</Text>
                    <Text style={styles.captureDesc}>
                        Our AI will automatically identify the category, colors, and style
                    </Text>

                    <View style={styles.buttonRow}>
                        <Button
                            title="📷 Take Photo"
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
                </View>
            </SafeAreaView>
        );
    }

    if (step === 'classifying') {
        return (
            <SafeAreaView style={styles.container}>
                <LoadingSpinner fullScreen message="Analyzing your item..." />
            </SafeAreaView>
        );
    }

    // Review step
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep('capture')}>
                    <Text style={styles.backText}>← Retake</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Review Item</Text>
                <View style={{ width: 50 }} />
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Image Preview */}
                {imageUri && (
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                )}

                {/* Category */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {renderTagChips(CATEGORY_OPTIONS, [category], (tag) => setCategory(tag))}
                    </ScrollView>
                </View>

                {/* Colors */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Colors</Text>
                    <View style={styles.colorChips}>
                        {colors.map((color, idx) => (
                            <View key={idx} style={styles.colorChip}>
                                <Text>{color}</Text>
                                <TouchableOpacity onPress={() => setColors(colors.filter((_, i) => i !== idx))}>
                                    <Text style={styles.removeColor}>×</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Fit */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Fit</Text>
                    {renderTagChips(FIT_OPTIONS, [fit], (tag) => setFit(tag))}
                </View>

                {/* Style Tags */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Style</Text>
                    {renderTagChips(STYLE_OPTIONS, styleTags, (tag) => toggleTag(tag, styleTags, setStyleTags))}
                </View>

                {/* Season */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Season</Text>
                    {renderTagChips(SEASON_OPTIONS, season, (tag) => toggleTag(tag, season, setSeason))}
                </View>

                {/* Occasion */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Occasion</Text>
                    {renderTagChips(OCCASION_OPTIONS, occasionTags, (tag) => toggleTag(tag, occasionTags, setOccasionTags))}
                </View>

                <View style={styles.saveButtonContainer}>
                    <Button
                        title="Save to Closet"
                        onPress={handleSave}
                        loading={isSaving}
                        fullWidth
                        size="lg"
                    />
                </View>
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
    },
    buttonRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    captureButton: {
        minWidth: 140,
    },
    scrollView: {
        flex: 1,
    },
    previewImage: {
        width: '100%',
        height: 300,
        resizeMode: 'cover',
    },
    section: {
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.secondary,
        marginBottom: spacing.sm,
        textTransform: 'uppercase',
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xs,
    },
    chip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.neutral[100],
        borderRadius: borderRadius.full,
    },
    chipSelected: {
        backgroundColor: colors.primary[500],
    },
    chipText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
    },
    chipTextSelected: {
        color: colors.text.inverse,
    },
    colorChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xs,
    },
    colorChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.neutral[100],
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        gap: spacing.xs,
    },
    removeColor: {
        fontSize: 18,
        color: colors.text.tertiary,
    },
    saveButtonContainer: {
        padding: spacing.lg,
        paddingBottom: spacing['2xl'],
    },
    cameraWarning: {
        marginTop: spacing.md,
        color: colors.warning.main,
        textAlign: 'center',
        fontSize: typography.fontSize.sm,
        paddingHorizontal: spacing.xl,
    },
});

export default AddItemScreen;

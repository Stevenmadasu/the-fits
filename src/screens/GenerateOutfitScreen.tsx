// Generate Outfit Screen - "The Stylist"
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../theme';
import { useAuthStore, useClosetStore, useOutfitStore } from '../state';
import { Button, LoadingSpinner, Icon } from '../components/ui';
import { OutfitCard } from '../components/outfit';
import { fetchWeather, WeatherResult } from '../api/cloudFunctions';
import * as Location from 'expo-location';
import { Cloud, Sun, CloudRain, CloudSnow } from 'lucide-react-native';

const EVENT_OPTIONS = ['Casual', 'Work', 'Dinner', 'Party', 'Active', 'Formal'];

export const GenerateOutfitScreen: React.FC = () => {
    const { user } = useAuthStore();
    const { items } = useClosetStore();
    const {
        generatedOutfits,
        isGenerating,
        generateOutfits,
        saveGeneratedOutfit,
        clearGenerated,
    } = useOutfitStore();

    const [weather, setWeather] = useState<WeatherResult | null>(null);
    const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
    const [customNotes, setCustomNotes] = useState('');
    const [savedOutfits, setSavedOutfits] = useState<Set<string>>(new Set());

    useEffect(() => {
        loadWeather();
        return () => clearGenerated();
    }, []);

    const loadWeather = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const location = await Location.getCurrentPositionAsync({});
                const weatherData = await fetchWeather(
                    location.coords.latitude,
                    location.coords.longitude
                );
                setWeather(weatherData);
            }
        } catch (error) {
            console.error('Error loading weather:', error);
        }
    };

    const handleGenerate = async () => {
        if (!user) return;

        const weatherContext = weather
            ? `${weather.temperature}° ${weather.description}`
            : undefined;

        if (weatherContext || selectedEvent || customNotes) {
            await generateOutfits(user.uid, {
                vibe: customNotes ? `${weatherContext || ''} ${customNotes}` : weatherContext,
                event: selectedEvent || undefined,
            });
        }
    };

    const handleSaveOutfit = async (outfitIndex: number) => {
        if (!user) return;

        const outfit = generatedOutfits[outfitIndex];
        if (!outfit) return;

        await saveGeneratedOutfit(
            user.uid,
            outfit,
            weather ? `${weather.temperature}°` : undefined,
            selectedEvent || undefined
        );

        setSavedOutfits((prev) => new Set(prev).add(outfit.id));
    };

    const getWeatherIcon = (condition: string) => {
        const lower = condition.toLowerCase();
        if (lower.includes('clear')) return Sun;
        if (lower.includes('rain')) return CloudRain;
        if (lower.includes('snow')) return CloudSnow;
        return Cloud;
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>THE STYLIST</Text>
                    {weather && (
                        <View style={styles.weatherContainer}>
                            <Icon
                                icon={getWeatherIcon(weather.condition)}
                                size={14}
                                color={colors.text.secondary}
                            />
                            <Text style={styles.weatherText}>
                                {weather.temperature}° {weather.condition}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Event Selector - Text Tabs */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>OCCASION</Text>
                    <View style={styles.eventGrid}>
                        {EVENT_OPTIONS.map((event) => (
                            <TouchableOpacity
                                key={event}
                                style={styles.eventTab}
                                onPress={() => setSelectedEvent(selectedEvent === event ? null : event)}
                            >
                                <Text
                                    style={[
                                        styles.eventText,
                                        selectedEvent === event && styles.eventTextActive,
                                    ]}
                                >
                                    {event.toUpperCase()}
                                </Text>
                                {selectedEvent === event && <View style={styles.activeUnderline} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Notes Input - Architectural Box */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>NOTES (OPTIONAL)</Text>
                    <TextInput
                        style={styles.notesInput}
                        placeholder="E.g. Cozy layers, silk textures..."
                        placeholderTextColor={colors.text.tertiary}
                        value={customNotes}
                        onChangeText={setCustomNotes}
                        multiline
                    />
                </View>

                {/* Context Divider */}
                <View style={styles.divider} />

                {/* Generate Button */}
                <Button
                    title={isGenerating ? 'Consulting...' : 'Curate Selection'}
                    onPress={handleGenerate}
                    loading={isGenerating}
                    disabled={items.length === 0}
                    fullWidth
                    size="lg"
                    variant="primary"
                    radius="primary" // 8px
                    style={styles.generateButton}
                />

                {items.length === 0 && (
                    <Text style={styles.warningText}>
                        Your wardrobe is empty. Add items to begin.
                    </Text>
                )}

                {/* Generated Outfits Result Zone */}
                {generatedOutfits.length > 0 && (
                    <View style={styles.resultsSection}>
                        <Text style={styles.resultsLabel}>SUGGESTED LOOKS</Text>
                        {generatedOutfits.map((outfit, index) => (
                            <View key={outfit.id || index} style={styles.outfitWrapper}>
                                <OutfitCard
                                    outfit={{
                                        ...outfit,
                                        id: outfit.id || `temp_${index}`,
                                        user_id: user!.uid,
                                        reasoning_text: outfit.reasoning,
                                        context: {
                                            event: selectedEvent || undefined,
                                            weather: weather ? `${weather.temperature}°` : undefined,
                                        }
                                    }}
                                    items={items}
                                    showActions={!savedOutfits.has(outfit.id || `temp_${index}`)}
                                    onSave={() => handleSaveOutfit(index)}
                                    isSaved={savedOutfits.has(outfit.id || `temp_${index}`)}
                                />
                            </View>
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
        backgroundColor: colors.background.primary, // Warm Cream
    },
    scrollContent: {
        paddingTop: spacing.lg,
        paddingBottom: spacing['4xl'],
    },
    header: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
        alignItems: 'center',
    },
    title: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.normal,
        color: colors.text.primary,
        letterSpacing: 2,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.regular,
    },
    weatherContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        opacity: 0.7,
    },
    weatherText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.secondary,
        marginLeft: spacing.xs,
        letterSpacing: 0.5,
    },

    // Sections
    section: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    sectionLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        fontWeight: typography.fontWeight.medium,
        letterSpacing: 1.5,
        marginBottom: spacing.md,
        textTransform: 'uppercase',
    },

    // Event Grid
    eventGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.lg,
        justifyContent: 'center',
    },
    eventTab: {
        paddingVertical: spacing.xs,
        alignItems: 'center',
    },
    eventText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        letterSpacing: 0.5,
    },
    eventTextActive: {
        color: colors.primary[500],
        fontWeight: typography.fontWeight.bold,
    },
    activeUnderline: {
        height: 1,
        width: '100%',
        backgroundColor: colors.primary[500],
        marginTop: 2,
    },

    // Notes
    notesInput: {
        backgroundColor: colors.background.secondary, // Linen
        borderRadius: borderRadius.none,
        padding: spacing.md,
        fontSize: typography.fontSize.sm,
        color: colors.text.primary,
        minHeight: 100,
        textAlignVertical: 'top',
    },

    divider: {
        height: 1,
        backgroundColor: colors.neutral[200],
        marginHorizontal: spacing['2xl'],
        marginBottom: spacing.xl,
    },

    generateButton: {
        marginHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
    warningText: {
        textAlign: 'center',
        color: colors.text.tertiary,
        fontSize: typography.fontSize.sm,
        marginHorizontal: spacing.lg,
    },

    // Results
    resultsSection: {
        marginTop: spacing.lg,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing['2xl'],
    },
    resultsLabel: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        letterSpacing: 1.5,
        marginBottom: spacing.lg,
        textAlign: 'center',
    },
    outfitWrapper: {
        marginBottom: spacing.xl,
    },
});

export default GenerateOutfitScreen;

// Onboarding Screen - Architectural & Minimal
import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    FlatList,
    TouchableOpacity,
    ViewToken,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../theme';
import { Button } from '../components/ui';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
    id: string;
    step: string;
    title: string;
    description: string;
}

const SLIDES: OnboardingSlide[] = [
    {
        id: '1',
        step: '01',
        title: 'Digitize\nYour Closet',
        description: 'A private digital archive of your personal style. Organized by AI, curated by you.',
    },
    {
        id: '2',
        step: '02',
        title: 'Curated\nDaily',
        description: 'Receive thoughtful outfit suggestions tailored to the weather and your schedule.',
    },
    {
        id: '3',
        step: '03',
        title: 'Shop\nIntelligently',
        description: 'Visualize how new pieces fit into your existing wardrobe before you buy.',
    },
    {
        id: '4',
        step: '04',
        title: 'Ready\nTo Begin',
        description: 'Your closet is waiting. Let’s build your collection.',
    },
];

export const OnboardingScreen: React.FC = () => {
    const navigation = useNavigation();
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const insets = useSafeAreaInsets();

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        } else {
            handleGetStarted();
        }
    };

    const handleGetStarted = () => {
        navigation.navigate('Login' as never);
    };

    const renderSlide = ({ item }: { item: OnboardingSlide }) => (
        <View style={styles.slide}>
            <View style={styles.contentContainer}>
                <Text style={styles.stepIndicator}>Step {item.step}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.divider} />
                <Text style={styles.description}>{item.description}</Text>
            </View>
        </View>
    );

    const progressWidth = ((currentIndex + 1) / SLIDES.length) * 100;

    return (
        <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            {/* Header / Skip */}
            <View style={styles.header}>
                {currentIndex < SLIDES.length - 1 && (
                    <TouchableOpacity onPress={handleGetStarted} style={styles.skipButton}>
                        <Text style={styles.skipText}>Skip Intro</Text>
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
                bounces={false}
            />

            {/* Footer with Progress Line and Controls */}
            <View style={styles.footer}>
                <View style={styles.progressContainer}>
                    <View style={[styles.progressBar, { width: `${progressWidth}%` }]} />
                </View>

                <View style={styles.buttonContainer}>
                    {currentIndex < SLIDES.length - 1 ? (
                        <Button
                            title="Continue"
                            onPress={handleNext}
                            variant="primary"
                            radius="primary"
                            fullWidth
                            size="lg"
                        />
                    ) : (
                        <Button
                            title="Enter Your Closet"
                            onPress={handleGetStarted}
                            variant="primary"
                            radius="primary"
                            fullWidth
                            size="lg"
                        />
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary, // Warm Cream
    },
    header: {
        height: 60,
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingHorizontal: spacing.lg,
    },
    skipButton: {
        padding: spacing.sm,
    },
    skipText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    slide: {
        width,
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
    },
    contentContainer: {
        alignItems: 'flex-start', // Editorial alignment
        maxWidth: 320,
    },
    stepIndicator: {
        fontSize: typography.fontSize.xs,
        color: colors.primary[500], // Forest Green
        fontWeight: typography.fontWeight.medium,
        letterSpacing: 2,
        marginBottom: spacing.md,
        textTransform: 'uppercase',
    },
    title: {
        fontSize: 42, // Large architectural type
        lineHeight: 48,
        fontWeight: typography.fontWeight.normal, // Light/Regular weight
        color: colors.text.primary,
        letterSpacing: -0.5,
        marginBottom: spacing.lg,
        fontFamily: typography.fontFamily.regular,
    },
    divider: {
        width: 40,
        height: 2,
        backgroundColor: colors.secondary[500], // Bark Brown
        marginBottom: spacing.lg,
    },
    description: {
        fontSize: typography.fontSize.base,
        lineHeight: 24,
        color: colors.text.secondary,
        textAlign: 'left',
    },
    footer: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
    },
    progressContainer: {
        height: 2,
        backgroundColor: colors.neutral[200],
        marginBottom: spacing.xl,
        width: '100%',
    },
    progressBar: {
        height: '100%',
        backgroundColor: colors.primary[500],
    },
    buttonContainer: {
        marginBottom: spacing.md,
    },
});

export default OnboardingScreen;

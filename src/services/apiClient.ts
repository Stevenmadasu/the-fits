// API Client - Calls Firebase Cloud Functions
// All AI operations go through these functions (OPENAI_API_KEY stays server-side)

import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase/config';

// ============ Types ============

export interface ClassifyItemResult {
    category: string;
    colors: string[];
    pattern: string;
    style_tags: string[];
    season: string[];
    fit: string;
    occasion_tags: string[];
    material: string;
    embedding: number[];
}

export interface GeneratedOutfit {
    id?: string;
    title: string;
    description: string;
    reasoning: string;
    item_ids: string[];
    items?: any[];              // Populated items for UI
}

export interface GenerateOutfitsResult {
    outfits: GeneratedOutfit[];
}

export interface InStoreOutfit {
    title: string;
    description: string;
    reasoning: string;
    closet_item_ids: string[];
    uses_new_item: boolean;
}

export interface InStoreAssistantResult {
    new_item: {
        category: string;
        colors: string[];
        pattern: string;
        style_tags: string[];
        season: string[];
        fit: string;
        occasion_tags: string[];
        material: string;
    };
    outfits: InStoreOutfit[];
    buy_decision: 'buy' | 'skip';
    buy_reasoning: string;
}

export interface DailyOutfitOption {
    label: string;
    item_ids: string[];
    reasoning: string;
}

export interface DailyOutfitResult {
    weather?: {
        temp_f: number;
        temp_c: number;
        description: string;
    };
    options: DailyOutfitOption[];
}

// ============ API Functions ============

/**
 * Classify a clothing item using AI Vision
 * Extracts attributes and generates embedding
 */
export async function classifyItem(
    userId: string,
    imageUrl: string
): Promise<ClassifyItemResult> {
    const callable = httpsCallable<
        { userId: string; imageUrl: string },
        ClassifyItemResult
    >(functions, 'classifyItem');

    const result = await callable({ userId, imageUrl });
    return result.data;
}

/**
 * Generate embeddings for item text
 */
export async function embedItem(description: string): Promise<number[]> {
    const callable = httpsCallable<
        { description: string },
        { embedding: number[] }
    >(functions, 'embedItem');

    const result = await callable({ description });
    return result.data.embedding;
}

/**
 * Generate outfit suggestions from closet items
 */
export async function generateOutfits(
    userId: string,
    options?: {
        anchorItemId?: string | null;
        event?: string | null;
        vibe?: string | null;
    }
): Promise<GenerateOutfitsResult> {
    const callable = httpsCallable<
        {
            userId: string;
            anchorItemId?: string | null;
            event?: string | null;
            vibe?: string | null;
        },
        GenerateOutfitsResult
    >(functions, 'generateOutfits');

    const result = await callable({
        userId,
        anchorItemId: options?.anchorItemId,
        event: options?.event,
        vibe: options?.vibe,
    });
    return result.data;
}

/**
 * In-store assistant - evaluate new item for purchase
 */
export async function inStoreAssistant(
    userId: string,
    imageUrl: string
): Promise<InStoreAssistantResult> {
    const callable = httpsCallable<
        { userId: string; imageUrl: string },
        InStoreAssistantResult
    >(functions, 'inStoreAssistant');

    const result = await callable({ userId, imageUrl });
    return result.data;
}

/**
 * Get daily outfit suggestions based on weather and event
 */
export async function getDailyOutfit(
    userId: string,
    options?: {
        event?: string | null;
        location?: { lat: number; lon: number };
    }
): Promise<DailyOutfitResult> {
    const callable = httpsCallable<
        {
            userId: string;
            event?: string | null;
            location?: { lat: number; lon: number };
        },
        DailyOutfitResult
    >(functions, 'dailyOutfit');

    const result = await callable({
        userId,
        event: options?.event,
        location: options?.location,
    });
    return result.data;
}

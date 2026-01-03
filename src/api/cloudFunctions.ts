// Cloud Functions API Layer
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase/config';
import {
    WeatherData,
    ClassificationResult,
    GeneratedOutfit,
    GenerateOutfitResponse,
} from './types';

// Weather response type from Cloud Function
interface WeatherResponse {
    success: boolean;
    data?: WeatherData;
    error?: string;
    weatherUnavailable?: boolean;
}

// Extended WeatherData with availability flag
export interface WeatherResult extends WeatherData {
    weatherUnavailable?: boolean;
}

// Weather API - calls Firebase Cloud Function (server-side API key)
export const fetchWeather = async (
    latitude: number,
    longitude: number
): Promise<WeatherResult> => {
    try {
        const getWeatherFn = httpsCallable<
            { latitude: number; longitude: number },
            WeatherResponse
        >(functions, 'getWeather');

        // 10 second timeout for the overall call
        const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Weather request timeout')), 10000);
        });

        const resultPromise = getWeatherFn({ latitude, longitude });
        const result = await Promise.race([resultPromise, timeoutPromise]);

        if (result.data.success && result.data.data) {
            return result.data.data;
        }

        // Return fallback with unavailable flag
        console.warn('Weather service unavailable:', result.data.error);
        return {
            temperature: 70,
            condition: 'Clear',
            humidity: 50,
            windSpeed: 5,
            icon: '01d',
            description: 'Weather unavailable',
            weatherUnavailable: true,
        };
    } catch (error) {
        console.error('Weather fetch error:', error);
        // Return fallback weather with unavailable flag
        return {
            temperature: 70,
            condition: 'Clear',
            humidity: 50,
            windSpeed: 5,
            icon: '01d',
            description: 'Weather unavailable',
            weatherUnavailable: true,
        };
    }
};

// Generate Outfit Suggestions
export const generateOutfitAPI = async (
    userId: string,
    weather?: string,
    event?: string
): Promise<GenerateOutfitResponse> => {
    // For MVP, we'll use a client-side approach
    // In production, this would call a Firebase Cloud Function
    try {
        // This is a placeholder - in production, call your Cloud Function
        // const response = await fetch('YOUR_CLOUD_FUNCTION_URL/generateOutfit', {...});

        // For now, return mock data
        return {
            outfits: [
                {
                    id: `outfit_${Date.now()}_1`,
                    items: [],
                    title: weather ? `${weather} Day Look` : 'Classic Combo',
                    reasoning: event
                        ? `Perfect for ${event}. Balanced style with comfort.`
                        : 'A versatile outfit that works for multiple occasions.',
                    score: 0.92,
                },
                {
                    id: `outfit_${Date.now()}_2`,
                    items: [],
                    title: 'Alternative Style',
                    reasoning: 'A different approach with similar vibes.',
                    score: 0.85,
                },
            ],
        };
    } catch (error) {
        console.error('Generate outfit error:', error);
        throw error;
    }
};

// Re-export types
export type { GeneratedOutfit, WeatherData, ClassificationResult };

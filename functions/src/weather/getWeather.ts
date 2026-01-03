// Weather Cloud Function - Server-side weather fetching
// Protects API key from client exposure

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialize admin if not already
if (!admin.apps.length) {
    admin.initializeApp();
}

interface WeatherData {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    icon: string;
    description: string;
}

interface WeatherResponse {
    success: boolean;
    data?: WeatherData;
    error?: string;
    weatherUnavailable?: boolean;
}

// Retry fetch with timeout
const fetchWithRetry = async (
    url: string,
    options: { timeout: number; retries: number }
): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeout);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= options.retries; attempt++) {
        try {
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            lastError = error as Error;
            if (attempt < options.retries) {
                // Wait 500ms before retry
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
    }

    clearTimeout(timeoutId);
    throw lastError || new Error('Failed to fetch after retries');
};

export const getWeather = functions.https.onCall(
    async (request): Promise<WeatherResponse> => {
        const { latitude, longitude } = request.data as { latitude: number; longitude: number };

        // Validate input
        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
            functions.logger.warn('Invalid coordinates received', { latitude, longitude });
            return {
                success: false,
                error: 'Invalid coordinates',
                weatherUnavailable: true,
            };
        }

        // Get API key from Firebase config or environment
        const apiKey = process.env.OPENWEATHER_API_KEY ||
            functions.config().openweather?.apikey || '';

        if (!apiKey) {
            functions.logger.error('OpenWeather API key not configured');
            return {
                success: false,
                error: 'Weather service not configured',
                weatherUnavailable: true,
            };
        }

        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=imperial`;

            const response = await fetchWithRetry(url, {
                timeout: 5000,  // 5 second timeout
                retries: 2,     // Max 2 retries
            });

            if (!response.ok) {
                functions.logger.warn('OpenWeather API error', {
                    status: response.status,
                    lat: latitude,
                    lon: longitude,
                });
                return {
                    success: false,
                    error: 'Weather service temporarily unavailable',
                    weatherUnavailable: true,
                };
            }

            const data = await response.json();

            const weatherData: WeatherData = {
                temperature: Math.round(data.main.temp),
                condition: data.weather[0].main,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                icon: data.weather[0].icon,
                description: data.weather[0].description,
            };

            functions.logger.info('Weather fetched successfully', {
                lat: latitude,
                lon: longitude,
                temp: weatherData.temperature,
            });

            return {
                success: true,
                data: weatherData,
            };
        } catch (error) {
            functions.logger.error('Weather fetch failed', {
                error: (error as Error).message,
                lat: latitude,
                lon: longitude,
            });

            return {
                success: false,
                error: 'Failed to fetch weather data',
                weatherUnavailable: true,
            };
        }
    }
);

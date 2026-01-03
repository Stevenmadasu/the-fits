"use strict";
// Weather Cloud Function - Server-side weather fetching
// Protects API key from client exposure
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWeather = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// Initialize admin if not already
if (!admin.apps.length) {
    admin.initializeApp();
}
// Retry fetch with timeout
const fetchWithRetry = async (url, options) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeout);
    let lastError = null;
    for (let attempt = 0; attempt <= options.retries; attempt++) {
        try {
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);
            return response;
        }
        catch (error) {
            lastError = error;
            if (attempt < options.retries) {
                // Wait 500ms before retry
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
    }
    clearTimeout(timeoutId);
    throw lastError || new Error('Failed to fetch after retries');
};
exports.getWeather = functions.https.onCall(async (request) => {
    const { latitude, longitude } = request.data;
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
            timeout: 5000, // 5 second timeout
            retries: 2, // Max 2 retries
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
        const weatherData = {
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
    }
    catch (error) {
        functions.logger.error('Weather fetch failed', {
            error: error.message,
            lat: latitude,
            lon: longitude,
        });
        return {
            success: false,
            error: 'Failed to fetch weather data',
            weatherUnavailable: true,
        };
    }
});
//# sourceMappingURL=getWeather.js.map
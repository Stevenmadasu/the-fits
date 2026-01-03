"use strict";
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
exports.dailyOutfit = void 0;
// dailyOutfit - Weather-aware outfit suggestions
const functions = __importStar(require("firebase-functions"));
const openaiClient_1 = require("../utils/openaiClient");
const firestoreHelpers_1 = require("../utils/firestoreHelpers");
// Get Weather API key from config
function getWeatherKey() {
    const config = functions.config();
    return config.weather?.key || process.env.WEATHER_API_KEY || '';
}
async function fetchWeather(lat, lon) {
    try {
        const apiKey = getWeatherKey();
        if (!apiKey)
            return null;
        const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${lon}`);
        if (!response.ok)
            return null;
        const data = await response.json();
        return {
            temp_f: data.current.temp_f,
            temp_c: data.current.temp_c,
            description: data.current.condition.text,
            condition: data.current.condition.text,
        };
    }
    catch (error) {
        console.error('Weather fetch error:', error);
        return null;
    }
}
function getSeasonFromTemp(tempF) {
    if (tempF >= 80)
        return ['summer'];
    if (tempF >= 65)
        return ['spring', 'summer'];
    if (tempF >= 50)
        return ['spring', 'fall'];
    if (tempF >= 35)
        return ['fall', 'winter'];
    return ['winter'];
}
const DAILY_OUTFIT_PROMPT = `You are a fashion stylist creating daily outfit suggestions.
Consider the weather, event, and available closet items.
Focus on comfort, practicality, and style.

Return JSON:
{
  "options": [
    {
      "label": "Short name like 'Comfy & Warm' or 'Put-Together Casual'",
      "item_ids": ["list of item IDs"],
      "reasoning": "Why this outfit works for the weather/event"
    }
  ]
}

Generate 2-3 options. Each should have a distinct vibe (comfort vs style).`;
exports.dailyOutfit = functions.https.onCall(async (data) => {
    try {
        const { userId, event, location } = data;
        if (!userId) {
            throw new functions.https.HttpsError('invalid-argument', 'userId is required');
        }
        // Fetch weather if location provided
        let weather = null;
        if (location?.lat && location?.lon) {
            weather = await fetchWeather(location.lat, location.lon);
        }
        // Get user's closet items
        const closetItems = await (0, firestoreHelpers_1.getUserClosetItems)(userId);
        if (closetItems.length === 0) {
            return {
                weather: weather || undefined,
                options: [],
            };
        }
        // Filter items by season if we have weather
        let relevantItems = closetItems;
        if (weather) {
            const appropriateSeasons = getSeasonFromTemp(weather.temp_f);
            relevantItems = closetItems.filter(item => {
                if (!item.season || item.season.length === 0)
                    return true;
                if (item.season.includes('all-season'))
                    return true;
                return item.season.some(s => appropriateSeasons.includes(s.toLowerCase()));
            });
            // Ensure we have enough items
            if (relevantItems.length < 5) {
                relevantItems = closetItems;
            }
        }
        // Build prompt
        let prompt = '';
        if (weather) {
            prompt += `CURRENT WEATHER:\n`;
            prompt += `Temperature: ${weather.temp_f}°F (${weather.temp_c}°C)\n`;
            prompt += `Conditions: ${weather.description}\n\n`;
        }
        if (event) {
            prompt += `TODAY'S MAIN EVENT: ${event}\n\n`;
        }
        prompt += `AVAILABLE CLOSET ITEMS:\n`;
        relevantItems.slice(0, 20).forEach(item => {
            prompt += `- ID: "${item.id}" | ${item.colors.join('/')} ${item.category}`;
            prompt += ` | ${item.style_tags?.join(', ') || 'general'}`;
            prompt += ` | ${item.fit || 'regular'} fit\n`;
        });
        prompt += `\nCreate 2-3 outfit options for today.`;
        const completion = await openaiClient_1.openai.chat.completions.create({
            model: openaiClient_1.CHAT_MODEL,
            messages: [
                { role: 'system', content: DAILY_OUTFIT_PROMPT },
                { role: 'user', content: prompt },
            ],
            max_tokens: 800,
            temperature: 0.7,
        });
        const content = completion.choices[0]?.message?.content || '{"options":[]}';
        const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
        const result = JSON.parse(cleanContent);
        // Validate item IDs
        const validIds = new Set(closetItems.map(i => i.id));
        const validOptions = result.options.filter((opt) => opt.item_ids.every(id => validIds.has(id)));
        const response = {
            weather: weather || undefined,
            options: validOptions,
        };
        return response;
    }
    catch (error) {
        console.error('dailyOutfit error:', error);
        throw new functions.https.HttpsError('internal', 'Failed to generate daily outfit. Please try again.', error.message);
    }
});
//# sourceMappingURL=dailyOutfit.js.map
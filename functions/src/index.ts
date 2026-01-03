// Firebase Cloud Functions - Main Entry Point
// The Fits - AI Fashion Assistant

import { classifyItem } from './ai/classifyItem';
import { embedItem } from './ai/embedItem';
import { generateOutfits } from './ai/generateOutfits';
import { inStoreAssistant } from './ai/inStoreAssistant';
import { dailyOutfit } from './ai/dailyOutfit';
import { getWeather } from './weather/getWeather';

// Export all Cloud Functions
export {
    classifyItem,
    embedItem,
    generateOutfits,
    inStoreAssistant,
    dailyOutfit,
    getWeather,
};


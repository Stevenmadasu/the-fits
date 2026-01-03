// API Types and Interfaces

// Weather API types
export interface WeatherData {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    icon: string;
    description: string;
}

// AI Classification types
export interface ClassificationResult {
    category: string;
    color: string[];
    pattern: string;
    season: string[];
    material: string;
    fit: string;
    occasion_tags: string[];
    style_tags: string[];
    confidence: number;
}

// Generated Outfit types
export interface GeneratedOutfit {
    id: string;
    items: string[];
    title: string;
    reasoning: string;
    score: number;
}

export interface GenerateOutfitResponse {
    outfits: GeneratedOutfit[];
    weather?: WeatherData;
}

// API Error
export interface APIError {
    code: string;
    message: string;
}

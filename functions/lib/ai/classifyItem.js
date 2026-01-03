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
exports.classifyItem = void 0;
// classifyItem - Analyze clothing image and extract attributes + embedding
const functions = __importStar(require("firebase-functions"));
const openaiClient_1 = require("../utils/openaiClient");
const firestoreHelpers_1 = require("../utils/firestoreHelpers");
const CLASSIFY_SYSTEM_PROMPT = `You are a fashion expert analyzing clothing items. Given an image of a clothing item, classify it and return a JSON object with these exact fields:

{
  "category": "t-shirt" | "hoodie" | "sweater" | "jacket" | "coat" | "jeans" | "pants" | "shorts" | "dress" | "skirt" | "shoes" | "sneakers" | "boots" | "accessory",
  "colors": ["primary color", "secondary colors if any"],
  "pattern": "solid" | "striped" | "plaid" | "graphic" | "floral" | "checkered" | "other",
  "style_tags": ["streetwear", "casual", "formal", "athleisure", "business casual", "minimalist", "preppy", "vintage"],
  "season": ["spring", "summer", "fall", "winter", "all-season"],
  "fit": "oversized" | "slim" | "regular" | "cropped" | "relaxed",
  "occasion_tags": ["work", "school", "date", "party", "gym", "casual", "formal"],
  "material": "cotton" | "denim" | "polyester" | "wool" | "leather" | "silk" | "linen" | "synthetic" | "unknown"
}

Return ONLY the JSON object, no markdown, no explanation.`;
exports.classifyItem = functions.https.onCall(async (data) => {
    try {
        const { userId, imageUrl } = data;
        if (!userId || !imageUrl) {
            throw new functions.https.HttpsError('invalid-argument', 'userId and imageUrl are required');
        }
        // Call OpenAI Vision to classify the item
        const visionResponse = await openaiClient_1.openai.chat.completions.create({
            model: openaiClient_1.VISION_MODEL,
            messages: [
                {
                    role: 'system',
                    content: CLASSIFY_SYSTEM_PROMPT,
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'image_url',
                            image_url: { url: imageUrl },
                        },
                        {
                            type: 'text',
                            text: 'Analyze this clothing item and classify it. Return only JSON.',
                        },
                    ],
                },
            ],
            max_tokens: 500,
        });
        const content = visionResponse.choices[0]?.message?.content || '{}';
        // Clean up the response (remove markdown if present)
        const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
        const attributes = JSON.parse(cleanContent);
        // Generate embedding for the item
        const description = (0, firestoreHelpers_1.buildItemDescription)(attributes);
        const embedding = await (0, openaiClient_1.generateEmbedding)(description);
        const response = {
            category: attributes.category || 'unknown',
            colors: Array.isArray(attributes.colors) ? attributes.colors : ['unknown'],
            pattern: attributes.pattern || 'solid',
            style_tags: Array.isArray(attributes.style_tags) ? attributes.style_tags : [],
            season: Array.isArray(attributes.season) ? attributes.season : ['all-season'],
            fit: attributes.fit || 'regular',
            occasion_tags: Array.isArray(attributes.occasion_tags) ? attributes.occasion_tags : ['casual'],
            material: attributes.material || 'unknown',
            embedding,
        };
        return response;
    }
    catch (error) {
        console.error('classifyItem error:', error);
        throw new functions.https.HttpsError('internal', 'Failed to classify item. Please try again.', error.message);
    }
});
//# sourceMappingURL=classifyItem.js.map
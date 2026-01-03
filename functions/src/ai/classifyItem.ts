// classifyItem - Analyze clothing image and extract attributes + embedding
import * as functions from 'firebase-functions';
import { openai, VISION_MODEL, generateEmbedding } from '../utils/openaiClient';
import { buildItemDescription } from '../utils/firestoreHelpers';

interface ClassifyItemRequest {
    userId: string;
    imageUrl: string;
}

interface ClassifyItemResponse {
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

export const classifyItem = functions.https.onCall(async (data: ClassifyItemRequest) => {
    try {
        const { userId, imageUrl } = data;

        if (!userId || !imageUrl) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'userId and imageUrl are required'
            );
        }

        // Call OpenAI Vision to classify the item
        const visionResponse = await openai.chat.completions.create({
            model: VISION_MODEL,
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
        const description = buildItemDescription(attributes);
        const embedding = await generateEmbedding(description);

        const response: ClassifyItemResponse = {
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
    } catch (error: any) {
        console.error('classifyItem error:', error);
        throw new functions.https.HttpsError(
            'internal',
            'Failed to classify item. Please try again.',
            error.message
        );
    }
});

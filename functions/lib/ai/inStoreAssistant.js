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
exports.inStoreAssistant = void 0;
// inStoreAssistant - Evaluate new item and provide buy/skip recommendation
const functions = __importStar(require("firebase-functions"));
const openaiClient_1 = require("../utils/openaiClient");
const firestoreHelpers_1 = require("../utils/firestoreHelpers");
const CLASSIFY_PROMPT = `You are a fashion expert. Analyze this clothing item and return JSON:
{
  "category": "string",
  "colors": ["string"],
  "pattern": "solid"|"striped"|"plaid"|"graphic"|"other",
  "style_tags": ["string"],
  "season": ["string"],
  "fit": "oversized"|"slim"|"regular"|"cropped",
  "occasion_tags": ["string"],
  "material": "string"
}
Return ONLY valid JSON.`;
const BUY_DECISION_PROMPT = `You are a fashion stylist helping decide whether to buy a new clothing item.

Given:
1. The new item being considered
2. The user's existing closet items
3. Potential outfits using the new item + closet items

Evaluate:
- Does this item fill a gap in the wardrobe?
- How many existing items does it pair with?
- Is the style consistent with their existing wardrobe?
- Is it versatile enough to justify the purchase?

Return JSON:
{
  "outfits": [
    {
      "title": "string",
      "description": "string", 
      "reasoning": "string",
      "closet_item_ids": ["existing item IDs to pair with"],
      "uses_new_item": true
    }
  ],
  "buy_decision": "buy" | "skip",
  "buy_reasoning": "Clear explanation of the recommendation"
}`;
exports.inStoreAssistant = functions.https.onCall(async (data) => {
    try {
        const { userId, imageUrl } = data;
        if (!userId || !imageUrl) {
            throw new functions.https.HttpsError('invalid-argument', 'userId and imageUrl are required');
        }
        // Step 1: Classify the new item using Vision
        const visionResponse = await openaiClient_1.openai.chat.completions.create({
            model: openaiClient_1.VISION_MODEL,
            messages: [
                { role: 'system', content: CLASSIFY_PROMPT },
                {
                    role: 'user',
                    content: [
                        { type: 'image_url', image_url: { url: imageUrl } },
                        { type: 'text', text: 'Classify this item.' },
                    ],
                },
            ],
            max_tokens: 400,
        });
        const classifyContent = visionResponse.choices[0]?.message?.content || '{}';
        const cleanClassify = classifyContent.replace(/```json\n?|\n?```/g, '').trim();
        const newItemAttributes = JSON.parse(cleanClassify);
        // Step 2: Get user's closet and compute similarities
        const closetItems = await (0, firestoreHelpers_1.getUserClosetItems)(userId);
        if (closetItems.length === 0) {
            return {
                new_item: newItemAttributes,
                outfits: [],
                buy_decision: 'buy',
                buy_reasoning: 'Your closet is empty - this would be a great first piece!',
            };
        }
        // Generate embedding for new item
        const newItemDescription = (0, firestoreHelpers_1.buildItemDescription)(newItemAttributes);
        const newItemEmbedding = await (0, openaiClient_1.generateEmbedding)(newItemDescription);
        // Find compatible items based on category logic and embedding similarity
        const compatibleItems = [];
        const newCategory = newItemAttributes.category.toLowerCase();
        // Category compatibility rules
        const isTop = ['t-shirt', 'hoodie', 'sweater', 'shirt', 'blouse'].some(c => newCategory.includes(c));
        const isBottom = ['jeans', 'pants', 'shorts', 'skirt'].some(c => newCategory.includes(c));
        const isOuterwear = ['jacket', 'coat'].some(c => newCategory.includes(c));
        const isShoes = ['shoes', 'sneakers', 'boots'].some(c => newCategory.includes(c));
        for (const item of closetItems) {
            const itemCategory = item.category.toLowerCase();
            let isCompatible = false;
            // Cross-category pairing
            if (isTop) {
                isCompatible = ['jeans', 'pants', 'shorts', 'skirt', 'shoes', 'sneakers'].some(c => itemCategory.includes(c));
            }
            else if (isBottom) {
                isCompatible = ['t-shirt', 'hoodie', 'sweater', 'shirt', 'shoes', 'sneakers'].some(c => itemCategory.includes(c));
            }
            else if (isOuterwear) {
                isCompatible = true; // Outerwear pairs with most things
            }
            else if (isShoes) {
                isCompatible = ['jeans', 'pants', 'shorts', 't-shirt', 'hoodie'].some(c => itemCategory.includes(c));
            }
            // Also check embedding similarity
            if (item.embedding && item.embedding.length > 0) {
                const similarity = (0, openaiClient_1.cosineSimilarity)(newItemEmbedding, item.embedding);
                if (similarity > 0.6)
                    isCompatible = true;
            }
            if (isCompatible) {
                compatibleItems.push(item);
            }
        }
        // Step 3: Build prompt for buy decision
        let prompt = `NEW ITEM BEING CONSIDERED:\n`;
        prompt += `${newItemAttributes.colors.join('/')} ${newItemAttributes.fit} ${newItemAttributes.category}\n`;
        prompt += `Style: ${newItemAttributes.style_tags.join(', ')}\n`;
        prompt += `Occasion: ${newItemAttributes.occasion_tags.join(', ')}\n\n`;
        prompt += `USER'S CLOSET (compatible items):\n`;
        compatibleItems.slice(0, 15).forEach(item => {
            prompt += `- ID: "${item.id}" | ${item.colors.join('/')} ${item.category} | ${item.style_tags?.join(', ') || 'general'}\n`;
        });
        prompt += `\nTotal closet items: ${closetItems.length}\n`;
        prompt += `Compatible pairing options: ${compatibleItems.length}\n`;
        prompt += `\nCreate 1-3 outfit suggestions and provide a buy/skip recommendation.`;
        const decisionResponse = await openaiClient_1.openai.chat.completions.create({
            model: openaiClient_1.CHAT_MODEL,
            messages: [
                { role: 'system', content: BUY_DECISION_PROMPT },
                { role: 'user', content: prompt },
            ],
            max_tokens: 1000,
            temperature: 0.7,
        });
        const decisionContent = decisionResponse.choices[0]?.message?.content || '{}';
        const cleanDecision = decisionContent.replace(/```json\n?|\n?```/g, '').trim();
        const decision = JSON.parse(cleanDecision);
        const response = {
            new_item: newItemAttributes,
            outfits: decision.outfits || [],
            buy_decision: decision.buy_decision || 'skip',
            buy_reasoning: decision.buy_reasoning || 'Unable to analyze.',
        };
        return response;
    }
    catch (error) {
        console.error('inStoreAssistant error:', error);
        throw new functions.https.HttpsError('internal', 'Failed to analyze item. Please try again.', error.message);
    }
});
//# sourceMappingURL=inStoreAssistant.js.map
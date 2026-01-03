// generateOutfits - Generate outfit suggestions from closet items
import * as functions from 'firebase-functions';
import { openai, CHAT_MODEL } from '../utils/openaiClient';
import { getUserClosetItems, getClosetItem, saveOutfit, ClosetItem } from '../utils/firestoreHelpers';

interface GenerateOutfitsRequest {
    userId: string;
    anchorItemId?: string | null;
    event?: string | null;
    vibe?: string | null; // "chill", "clean", "dressy"
}

interface GeneratedOutfit {
    title: string;
    description: string;
    reasoning: string;
    item_ids: string[];
}

interface GenerateOutfitsResponse {
    outfits: GeneratedOutfit[];
}

const OUTFIT_SYSTEM_PROMPT = `You are a fashion stylist helping a user choose outfits only from their existing closet. 
You are given a list of items and some context (event, vibe). 
You must create outfits using ONLY the provided item IDs. 
Don't invent clothing the user doesn't own. 
Focus on style coherence, color harmony, and practicality.

Return valid JSON only, using this exact schema:
{
  "outfits": [
    {
      "title": "Short catchy name for the outfit",
      "description": "1-2 sentence description of the overall look",
      "reasoning": "Why these pieces work together, color/style harmony explained",
      "item_ids": ["id1", "id2", "id3"]
    }
  ]
}

Generate 2-3 outfit options. Each outfit should have 2-4 items (top, bottom, optional layer/shoes).`;

function buildClosetSummary(items: ClosetItem[], anchorItem?: ClosetItem | null): string {
    let summary = 'Available closet items:\n';

    items.forEach(item => {
        const isAnchor = anchorItem && item.id === anchorItem.id;
        summary += `- ID: "${item.id}" | ${item.colors.join('/')} ${item.fit || ''} ${item.category}`;
        summary += ` | Style: ${item.style_tags?.join(', ') || 'general'}`;
        summary += ` | Season: ${item.season?.join('/') || 'all-season'}`;
        if (isAnchor) summary += ' [MUST INCLUDE THIS ITEM]';
        summary += '\n';
    });

    return summary;
}

export const generateOutfits = functions.https.onCall(async (data: GenerateOutfitsRequest) => {
    try {
        const { userId, anchorItemId, event, vibe } = data;

        if (!userId) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'userId is required'
            );
        }

        // Get user's closet items
        const closetItems = await getUserClosetItems(userId);

        if (closetItems.length === 0) {
            throw new functions.https.HttpsError(
                'failed-precondition',
                'No items in closet. Add some items first!'
            );
        }

        // Get anchor item if specified
        let anchorItem: ClosetItem | null = null;
        if (anchorItemId) {
            anchorItem = await getClosetItem(anchorItemId);
        }

        // Build prompt
        const closetSummary = buildClosetSummary(closetItems, anchorItem);

        let userPrompt = closetSummary + '\n';
        if (event) userPrompt += `Event/Occasion: ${event}\n`;
        if (vibe) userPrompt += `Vibe: ${vibe}\n`;
        if (anchorItem) {
            userPrompt += `\nIMPORTANT: Every outfit MUST include item ID "${anchorItem.id}" (${anchorItem.colors.join('/')} ${anchorItem.category}).\n`;
        }
        userPrompt += '\nGenerate 2-3 outfit combinations from these items.';

        // Call OpenAI
        const completion = await openai.chat.completions.create({
            model: CHAT_MODEL,
            messages: [
                { role: 'system', content: OUTFIT_SYSTEM_PROMPT },
                { role: 'user', content: userPrompt },
            ],
            max_tokens: 1000,
            temperature: 0.7,
        });

        const content = completion.choices[0]?.message?.content || '{"outfits":[]}';
        const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
        const result = JSON.parse(cleanContent);

        // Validate that item_ids are real
        const validItemIds = new Set(closetItems.map(i => i.id));
        const validOutfits = result.outfits.filter((outfit: GeneratedOutfit) => {
            return outfit.item_ids.every(id => validItemIds.has(id));
        });

        // Save outfits to Firestore
        for (const outfit of validOutfits) {
            await saveOutfit({
                user_id: userId,
                item_ids: outfit.item_ids,
                anchor_item_id: anchorItemId || undefined,
                title: outfit.title,
                description: outfit.description,
                reasoning: outfit.reasoning,
                context: {
                    event: event || undefined,
                },
            });
        }

        const response: GenerateOutfitsResponse = {
            outfits: validOutfits,
        };

        return response;
    } catch (error: any) {
        console.error('generateOutfits error:', error);
        throw new functions.https.HttpsError(
            'internal',
            'Failed to generate outfits. Please try again.',
            error.message
        );
    }
});

// embedItem - Generate embeddings for item text
import * as functions from 'firebase-functions';
import { generateEmbedding } from '../utils/openaiClient';

interface EmbedItemRequest {
    description: string;
}

interface EmbedItemResponse {
    embedding: number[];
}

export const embedItem = functions.https.onCall(async (data: EmbedItemRequest) => {
    try {
        const { description } = data;

        if (!description) {
            throw new functions.https.HttpsError(
                'invalid-argument',
                'description is required'
            );
        }

        const embedding = await generateEmbedding(description);

        const response: EmbedItemResponse = {
            embedding,
        };

        return response;
    } catch (error: any) {
        console.error('embedItem error:', error);
        throw new functions.https.HttpsError(
            'internal',
            'Failed to generate embedding.',
            error.message
        );
    }
});

// OpenAI Client Configuration
import OpenAI from 'openai';
import * as functions from 'firebase-functions';

// Get API key from Firebase Functions config
const getOpenAIKey = (): string => {
    const config = functions.config();
    if (config.openai?.key) {
        return config.openai.key;
    }
    // Fallback for local development
    return process.env.OPENAI_API_KEY || '';
};

// Create OpenAI client
export const openai = new OpenAI({
    apiKey: getOpenAIKey(),
});

// Vision model for image analysis
export const VISION_MODEL = 'gpt-4o-mini';

// Chat model for reasoning
export const CHAT_MODEL = 'gpt-4o-mini';

// Embedding model
export const EMBEDDING_MODEL = 'text-embedding-3-large';

// Helper: Generate embeddings for text
export async function generateEmbedding(text: string): Promise<number[]> {
    const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text,
    });
    return response.data[0].embedding;
}

// Helper: Compute cosine similarity between two vectors
export function cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

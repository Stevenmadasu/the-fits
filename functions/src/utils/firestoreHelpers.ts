// Firestore Helper Functions
import * as admin from 'firebase-admin';

// Initialize Firebase Admin (only once)
if (!admin.apps.length) {
    admin.initializeApp();
}

export const db = admin.firestore();
export const storage = admin.storage();

// Types matching Firestore schema
export interface ClosetItem {
    id: string;
    user_id: string;
    image_url: string;
    category: string;
    colors: string[];
    pattern?: string;
    style_tags?: string[];
    season?: string[];
    fit?: string;
    occasion_tags?: string[];
    material?: string;
    notes?: string;
    embedding?: number[];
    created_at: admin.firestore.Timestamp;
}

export interface Outfit {
    id: string;
    user_id: string;
    item_ids: string[];
    anchor_item_id?: string;
    title: string;
    description: string;
    reasoning: string;
    context?: {
        event?: string;
        weather?: {
            temp_c?: number;
            temp_f?: number;
            description?: string;
        };
    };
    created_at: admin.firestore.Timestamp;
}

export interface Look {
    id: string;
    user_id: string;
    outfit_id?: string;
    image_url?: string;
    item_ids: string[];
    caption?: string;
    created_at: admin.firestore.Timestamp;
}

// Get all closet items for a user
export async function getUserClosetItems(userId: string): Promise<ClosetItem[]> {
    const snapshot = await db
        .collection('closet_items')
        .where('user_id', '==', userId)
        .orderBy('created_at', 'desc')
        .get();

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as ClosetItem));
}

// Get a single closet item
export async function getClosetItem(itemId: string): Promise<ClosetItem | null> {
    const doc = await db.collection('closet_items').doc(itemId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as ClosetItem;
}

// Save a closet item
export async function saveClosetItem(item: Omit<ClosetItem, 'id' | 'created_at'>): Promise<string> {
    const docRef = await db.collection('closet_items').add({
        ...item,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    return docRef.id;
}

// Save an outfit
export async function saveOutfit(outfit: Omit<Outfit, 'id' | 'created_at'>): Promise<string> {
    const docRef = await db.collection('outfits').add({
        ...outfit,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    return docRef.id;
}

// Build item description for embeddings
export function buildItemDescription(item: Partial<ClosetItem>): string {
    const parts: string[] = [];

    if (item.colors?.length) parts.push(item.colors.join(' '));
    if (item.fit) parts.push(item.fit);
    if (item.material) parts.push(item.material);
    if (item.category) parts.push(item.category);
    if (item.pattern) parts.push(item.pattern);
    if (item.style_tags?.length) parts.push(item.style_tags.join(', '));
    if (item.season?.length) parts.push(item.season.join('/'));
    if (item.occasion_tags?.length) parts.push(`for ${item.occasion_tags.join(', ')}`);

    return parts.join(' ');
}

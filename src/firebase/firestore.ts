// Firestore Database Operations - Updated for spec compliance
import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    DocumentData,
} from 'firebase/firestore';
import { db } from './config';

// ============ Types (matching spec schema) ============

export interface ClosetItem {
    id?: string;
    user_id: string;
    image_url: string;
    category: string;
    colors: string[];           // Changed from color
    pattern?: string;
    style_tags?: string[];
    season?: string[];
    fit?: string;
    occasion_tags?: string[];
    material?: string;
    notes?: string;
    embedding?: number[];       // Added for vector search
    created_at?: any;
}

export interface Outfit {
    id?: string;
    user_id: string;
    item_ids: string[];         // Changed from items
    items?: any[];              // Populated items for UI
    anchor_item_id?: string;    // Added for item-specific generation
    title: string;
    description?: string;
    reasoning_text: string;
    weather_context?: string;   // Added for UI display
    context?: {
        event?: string;
        weather?: {
            temp_c?: number;
            temp_f?: number;
            description?: string;
        };
    };
    created_at?: any;
}

export interface Look {
    id?: string;
    user_id: string;
    outfit_id?: string;
    image_url?: string;
    item_ids: string[];
    caption?: string;
    created_at?: any;
}

export interface UserPreferences {
    style_keywords?: string[];
    dislike_keywords?: string[];
    favored_colors?: string[];
}

export interface User {
    id: string;
    email: string;
    username?: string;
    created_at?: any;
    last_login?: any;
    preferences?: UserPreferences;
}

// ============ Closet Items ============

export const getClosetItems = async (userId: string): Promise<ClosetItem[]> => {
    const q = query(
        collection(db, 'closet_items'),
        where('user_id', '==', userId),
        orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as ClosetItem));
};

export const getClosetItem = async (itemId: string): Promise<ClosetItem | null> => {
    const docSnap = await getDoc(doc(db, 'closet_items', itemId));
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() } as ClosetItem;
};

export const addClosetItem = async (item: Omit<ClosetItem, 'id' | 'created_at'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'closet_items'), {
        ...item,
        created_at: serverTimestamp(),
    });
    return docRef.id;
};

export const updateClosetItem = async (itemId: string, updates: Partial<ClosetItem>): Promise<void> => {
    await updateDoc(doc(db, 'closet_items', itemId), updates as DocumentData);
};

export const deleteClosetItem = async (itemId: string): Promise<void> => {
    await deleteDoc(doc(db, 'closet_items', itemId));
};

// ============ Outfits ============

export const getOutfits = async (userId: string): Promise<Outfit[]> => {
    const q = query(
        collection(db, 'outfits'),
        where('user_id', '==', userId),
        orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Outfit));
};

export const saveOutfit = async (outfit: Omit<Outfit, 'id' | 'created_at'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'outfits'), {
        ...outfit,
        created_at: serverTimestamp(),
    });
    return docRef.id;
};

export const deleteOutfit = async (outfitId: string): Promise<void> => {
    await deleteDoc(doc(db, 'outfits', outfitId));
};

// ============ Looks ============

export const getLooks = async (userId: string): Promise<Look[]> => {
    const q = query(
        collection(db, 'looks'),
        where('user_id', '==', userId),
        orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Look));
};

export const saveLook = async (look: Omit<Look, 'id' | 'created_at'>): Promise<string> => {
    const docRef = await addDoc(collection(db, 'looks'), {
        ...look,
        created_at: serverTimestamp(),
    });
    return docRef.id;
};

export const deleteLook = async (lookId: string): Promise<void> => {
    await deleteDoc(doc(db, 'looks', lookId));
};

// ============ User Preferences ============

export const getUserPreferences = async (userId: string): Promise<UserPreferences | null> => {
    const docSnap = await getDoc(doc(db, 'users', userId));
    if (docSnap.exists()) {
        return docSnap.data().preferences || null;
    }
    return null;
};

export const updateUserPreferences = async (userId: string, preferences: UserPreferences): Promise<void> => {
    await updateDoc(doc(db, 'users', userId), { preferences });
};

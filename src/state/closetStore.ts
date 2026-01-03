// Closet Items State Store - Updated for spec compliance
import { create } from 'zustand';
import {
    ClosetItem,
    getClosetItems,
    addClosetItem,
    updateClosetItem,
    deleteClosetItem
} from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';

interface ClosetState {
    items: ClosetItem[];
    isLoading: boolean;
    error: string | null;
    selectedItem: ClosetItem | null;

    // Actions
    loadItems: (userId: string) => Promise<void>;
    addItem: (userId: string, imageUri: string, item: Omit<ClosetItem, 'id' | 'user_id' | 'image_url' | 'created_at'>) => Promise<void>;
    updateItem: (itemId: string, updates: Partial<ClosetItem>) => Promise<void>;
    removeItem: (itemId: string, imageUrl: string) => Promise<void>;
    selectItem: (item: ClosetItem | null) => void;
    clearError: () => void;
}

export const useClosetStore = create<ClosetState>((set, get) => ({
    items: [],
    isLoading: false,
    error: null,
    selectedItem: null,

    loadItems: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
            const items = await getClosetItems(userId);
            set({ items, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    addItem: async (userId: string, imageUri: string, itemData: Omit<ClosetItem, 'id' | 'user_id' | 'image_url' | 'created_at'>) => {
        set({ isLoading: true, error: null });
        try {
            // Upload image first
            const imageUrl = await uploadImage(imageUri, userId, 'closet');

            // Add item to Firestore
            const newItem: Omit<ClosetItem, 'id' | 'created_at'> = {
                ...itemData,
                user_id: userId,
                image_url: imageUrl,
            };

            const itemId = await addClosetItem(newItem);

            // Update local state
            const items = [...get().items, { ...newItem, id: itemId }];
            set({ items, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    updateItem: async (itemId: string, updates: Partial<ClosetItem>) => {
        set({ isLoading: true, error: null });
        try {
            await updateClosetItem(itemId, updates);

            // Update local state
            const items = get().items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
            );
            set({ items, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    removeItem: async (itemId: string, imageUrl: string) => {
        set({ isLoading: true, error: null });
        try {
            // Delete from Firestore first
            await deleteClosetItem(itemId);

            // Delete image from storage
            await deleteImage(imageUrl);

            // Update local state
            const items = get().items.filter((item) => item.id !== itemId);
            set({ items, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    selectItem: (item: ClosetItem | null) => set({ selectedItem: item }),

    clearError: () => set({ error: null }),
}));

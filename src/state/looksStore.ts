// Looks Library State Store
import { create } from 'zustand';
import { Look, getLooks, saveLook, deleteLook } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';

interface LooksState {
    looks: Look[];
    isLoading: boolean;
    error: string | null;

    // Actions
    loadLooks: (userId: string) => Promise<void>;
    addLook: (userId: string, imageUri: string, items: string[], caption: string) => Promise<void>;
    removeLook: (lookId: string, imageUrl: string) => Promise<void>;
    clearError: () => void;
}

export const useLooksStore = create<LooksState>((set, get) => ({
    looks: [],
    isLoading: false,
    error: null,

    loadLooks: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
            const looks = await getLooks(userId);
            set({ looks, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    addLook: async (userId: string, imageUri: string, items: string[], caption: string) => {
        set({ isLoading: true, error: null });
        try {
            // Upload image
            const imageUrl = await uploadImage(imageUri, userId, 'looks');

            // Save to Firestore
            const lookData: Omit<Look, 'id' | 'created_at'> = {
                user_id: userId,
                image_url: imageUrl,
                items,
                caption,
            };

            const lookId = await saveLook(lookData);

            // Update local state
            const newLook: Look = { ...lookData, id: lookId };
            const looks = [newLook, ...get().looks];
            set({ looks, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    removeLook: async (lookId: string, imageUrl: string) => {
        set({ isLoading: true, error: null });
        try {
            await deleteLook(lookId);
            await deleteImage(imageUrl);

            const looks = get().looks.filter((look) => look.id !== lookId);
            set({ looks, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    clearError: () => set({ error: null }),
}));

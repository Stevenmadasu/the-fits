// Outfit State Store - Updated for spec compliance
import { create } from 'zustand';
import { Outfit, getOutfits, saveOutfit, deleteOutfit } from '../firebase/firestore';
import { generateOutfits as generateOutfitsAPI, GeneratedOutfit, GenerateOutfitsResult } from '../services/apiClient';

interface OutfitState {
    outfits: Outfit[];
    generatedOutfits: GeneratedOutfit[];
    isLoading: boolean;
    isGenerating: boolean;
    error: string | null;

    // Actions
    loadOutfits: (userId: string) => Promise<void>;
    generateOutfits: (userId: string, options?: { anchorItemId?: string; event?: string; vibe?: string }) => Promise<void>;
    saveGeneratedOutfit: (userId: string, outfit: GeneratedOutfit, context?: { event?: string }) => Promise<void>;
    removeOutfit: (outfitId: string) => Promise<void>;
    clearGenerated: () => void;
    clearError: () => void;
}

export const useOutfitStore = create<OutfitState>((set, get) => ({
    outfits: [],
    generatedOutfits: [],
    isLoading: false,
    isGenerating: false,
    error: null,

    loadOutfits: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
            const outfits = await getOutfits(userId);
            set({ outfits, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    generateOutfits: async (userId: string, options) => {
        set({ isGenerating: true, error: null, generatedOutfits: [] });
        try {
            const result = await generateOutfitsAPI(userId, options);
            set({ generatedOutfits: result.outfits, isGenerating: false });
        } catch (error: any) {
            set({ error: error.message, isGenerating: false });
            throw error;
        }
    },

    saveGeneratedOutfit: async (userId: string, outfit: GeneratedOutfit, context) => {
        set({ isLoading: true, error: null });
        try {
            const outfitData: Omit<Outfit, 'id' | 'created_at'> = {
                user_id: userId,
                item_ids: outfit.item_ids,
                title: outfit.title,
                description: outfit.description,
                reasoning_text: outfit.reasoning,
                context: context,
            };

            const outfitId = await saveOutfit(outfitData);

            // Update local state
            const newOutfit: Outfit = { ...outfitData, id: outfitId };
            const outfits = [newOutfit, ...get().outfits];
            set({ outfits, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    removeOutfit: async (outfitId: string) => {
        set({ isLoading: true, error: null });
        try {
            await deleteOutfit(outfitId);

            const outfits = get().outfits.filter((outfit) => outfit.id !== outfitId);
            set({ outfits, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    clearGenerated: () => set({ generatedOutfits: [] }),

    clearError: () => set({ error: null }),
}));

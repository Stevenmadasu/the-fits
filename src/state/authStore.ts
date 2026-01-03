// Authentication State Store
import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';
import { signIn, signUp, signOut, subscribeToAuthChanges, AuthUser } from '../firebase/auth';
import { getUserPreferences, UserPreferences } from '../firebase/firestore';

interface AuthState {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    preferences: UserPreferences | null;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, username: string) => Promise<void>;
    logout: () => Promise<void>;
    setUser: (user: AuthUser | null) => void;
    clearError: () => void;
    loadPreferences: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
    preferences: null,

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const user = await signIn(email, password);
            set({ user, isAuthenticated: true, isLoading: false });
            get().loadPreferences();
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    register: async (email: string, password: string, username: string) => {
        set({ isLoading: true, error: null });
        try {
            const user = await signUp(email, password, username);
            set({ user, isAuthenticated: true, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    logout: async () => {
        set({ isLoading: true });
        try {
            await signOut();
            set({ user: null, isAuthenticated: false, isLoading: false, preferences: null });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    setUser: (user: AuthUser | null) => {
        set({
            user,
            isAuthenticated: !!user,
            isLoading: false
        });
        if (user) {
            get().loadPreferences();
        }
    },

    clearError: () => set({ error: null }),

    loadPreferences: async () => {
        const { user } = get();
        if (user) {
            const preferences = await getUserPreferences(user.uid);
            set({ preferences });
        }
    },
}));

// Initialize auth state listener
export const initAuthListener = () => {
    return subscribeToAuthChanges((firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
            useAuthStore.getState().setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
            });
        } else {
            useAuthStore.getState().setUser(null);
        }
    });
};

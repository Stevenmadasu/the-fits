// Navigation Types - Updated for full spec
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
    Onboarding: undefined;
    Login: undefined;
    Register: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
    Feed: undefined; // Was Home
    Closet: undefined;
    Generate: undefined;
    Looks: undefined;
    Profile: undefined;
};

// Closet Stack (nested in tab)
export type ClosetStackParamList = {
    ClosetList: undefined;
    AddItem: undefined;
    ItemDetail: { itemId: string };
};

// Root Navigator
export type RootStackParamList = {
    Auth: NavigatorScreenParams<AuthStackParamList>;
    Main: NavigatorScreenParams<MainTabParamList>;
    AddItem: undefined;
    ItemDetail: { itemId: string };
    InStoreAssistant: undefined;
    GenerateOutfit: { anchorItemId?: string };
};

// Screen Props Types
export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
    AuthStackParamList,
    T
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
>;

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
    RootStackParamList,
    T
>;

// Declaration for useNavigation hook
declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList { }
    }
}
